import { fighterProfileFor, type GameConfig } from '@mk/game-config';
import { stepParticipant } from '@mk/game-core';
import type { CombatCommandMessage, InputMessage, WorldSnapshot } from '@mk/protocol';

import type { RoomRegistry } from '../lobby/room-registry.js';
import { CombatSystem } from './combat-system.js';

export class MatchInputError extends Error {
  public constructor(
    message: string,
    public readonly code: 'NOT_IN_ACTIVE_ROOM' | 'STALE_INPUT' | 'INPUT_RATE_LIMITED',
  ) {
    super(message);
    this.name = 'MatchInputError';
  }
}

export interface MatchMetrics {
  readonly startedAt: number;
  ticks: number;
  snapshots: number;
  lastTickDurationMs: number;
  maxTickDurationMs: number;
}

export class MatchScheduler {
  private timer: ReturnType<typeof setInterval> | undefined;
  private readonly combat: CombatSystem;
  public readonly metrics: MatchMetrics = {
    startedAt: Date.now(),
    ticks: 0,
    snapshots: 0,
    lastTickDurationMs: 0,
    maxTickDurationMs: 0,
  };

  public constructor(
    private readonly rooms: RoomRegistry,
    private readonly config: GameConfig,
    private readonly publish: (snapshot: WorldSnapshot) => void,
  ) {
    this.combat = new CombatSystem(rooms, config);
  }

  public start(): void {
    if (this.timer !== undefined) return;
    this.timer = setInterval(() => this.step(Date.now()), 1_000 / this.config.network.tickRate);
  }

  public stop(): void {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
  }

  public activate(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (room === undefined || room.status !== 'active' || room.participants.length !== 2) {
      throw new Error(`Active two-participant room ${roomId} not found`);
    }
    this.combat.startMatch(room);
  }

  public enqueueCombat(
    participantId: string,
    command: CombatCommandMessage['payload'],
    now = Date.now(),
  ): void {
    this.combat.enqueue(participantId, command, now);
  }

  public requestRematch(participantId: string): void {
    this.combat.requestRematch(participantId);
  }

  public enqueue(participantId: string, input: InputMessage['payload'], now = Date.now()): void {
    const found = this.rooms.findParticipant(participantId);
    if (found === undefined || found.room.status === 'closed') {
      throw new MatchInputError('Participant is not in a playable room', 'NOT_IN_ACTIVE_ROOM');
    }
    const participant = found.participant;
    if (input.sequence <= participant.lastEnqueuedInput) {
      throw new MatchInputError('Input sequence is stale or duplicated', 'STALE_INPUT');
    }
    const capacity = this.config.network.inputRatePerSecond + this.config.network.inputBurst;
    if (participant.inputRateUpdatedAt === 0) {
      participant.inputRateTokens = capacity;
      participant.inputRateUpdatedAt = now;
    } else {
      const elapsedMs = Math.max(0, now - participant.inputRateUpdatedAt);
      participant.inputRateTokens = Math.min(
        capacity,
        participant.inputRateTokens + (elapsedMs / 1_000) * this.config.network.inputRatePerSecond,
      );
      participant.inputRateUpdatedAt = now;
    }
    if (participant.inputRateTokens < 1) {
      participant.rejectedInputs += 1;
      throw new MatchInputError('Input rate limit exceeded', 'INPUT_RATE_LIMITED');
    }
    if (participant.inputQueue.length >= this.config.network.inputQueueLimit) {
      participant.rejectedInputs += 1;
      throw new MatchInputError('Input queue limit exceeded', 'INPUT_RATE_LIMITED');
    }
    participant.inputRateTokens -= 1;
    participant.acceptedInputs += 1;
    participant.lastEnqueuedInput = input.sequence;
    participant.inputQueue.push(input);
  }

  public step(now = Date.now()): void {
    const started = performance.now();
    const snapshotEvery = this.config.network.tickRate / this.config.network.snapshotRate;
    for (const room of this.rooms.playableRooms()) {
      room.serverTick += 1;
      for (const participant of room.participants) {
        const input = participant.inputQueue.at(-1);
        participant.inputQueue.length = 0;
        if (input !== undefined) {
          participant.movementIntent = { move: input.move, facing: input.facing };
          participant.lastProcessedInput = input.sequence;
        }
        if (participant.connection !== 'connected') continue;
        const profile = fighterProfileFor(this.config, participant.fighterId);
        const facingIntent =
          participant.action.type === 'attacking' &&
          participant.action.phase === 'windup' &&
          participant.attackFacingTarget !== undefined
            ? participant.attackFacingTarget
            : participant.movementIntent.facing;
        const next = stepParticipant(
          {
            position: participant.position,
            velocity: participant.velocity,
            facing: participant.facing,
            angularVelocity: participant.angularVelocity,
          },
          room.match.phase === 'waiting' || room.match.phase === 'fighting'
            ? { move: participant.movementIntent.move, facing: facingIntent }
            : { move: { x: 0, z: 0 }, facing: participant.facing },
          {
            tickRate: this.config.network.tickRate,
            moveSpeed: profile.movement.speed,
            acceleration: profile.movement.acceleration,
            deceleration: profile.movement.deceleration,
            turnSpeed: (profile.movement.turnSpeedDegrees * Math.PI) / 180,
            angularAcceleration: (profile.movement.angularAccelerationDegrees * Math.PI) / 180,
            angularDeceleration: (profile.movement.angularDecelerationDegrees * Math.PI) / 180,
            arenaHalfWidth: this.config.arena.halfWidth,
            arenaHalfDepth: this.config.arena.halfDepth,
          },
        );
        participant.position = next.position;
        participant.velocity = next.velocity;
        participant.facing = next.facing;
        participant.angularVelocity = next.angularVelocity;
      }
      this.combat.step(room);
      if (room.serverTick % snapshotEvery === 0) {
        this.metrics.snapshots += 1;
        this.publish(this.snapshot(room.roomId, now));
      }
    }
    this.metrics.ticks += 1;
    this.metrics.lastTickDurationMs = performance.now() - started;
    this.metrics.maxTickDurationMs = Math.max(
      this.metrics.maxTickDurationMs,
      this.metrics.lastTickDurationMs,
    );
  }

  public snapshot(roomId: string, now = Date.now()): WorldSnapshot {
    const room = this.rooms.get(roomId);
    if (room === undefined || room.status === 'closed') {
      throw new Error(`Playable room ${roomId} not found`);
    }
    return {
      roomId,
      serverTick: room.serverTick,
      serverTime: now,
      participants: room.participants.map((participant) =>
        this.rooms.snapshotParticipant(participant),
      ),
      match: this.rooms.snapshotMatch(room),
    };
  }
}
