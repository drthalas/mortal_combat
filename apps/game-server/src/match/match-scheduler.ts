import type { GameConfig } from '@mk/game-config';
import { stepParticipant } from '@mk/game-core';
import type { InputMessage, WorldSnapshot } from '@mk/protocol';

import type { RoomRegistry } from '../lobby/room-registry.js';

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
  ) {}

  public start(): void {
    if (this.timer !== undefined) return;
    this.timer = setInterval(() => this.step(Date.now()), 1_000 / this.config.network.tickRate);
  }

  public stop(): void {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
  }

  public enqueue(participantId: string, input: InputMessage['payload'], now = Date.now()): void {
    const found = this.rooms.findParticipant(participantId);
    if (found === undefined || found.room.status !== 'active') {
      throw new MatchInputError('Participant is not in an active room', 'NOT_IN_ACTIVE_ROOM');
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
    for (const room of this.rooms.activeRooms()) {
      room.serverTick += 1;
      for (const participant of room.participants) {
        const input = participant.inputQueue.at(-1);
        participant.inputQueue.length = 0;
        if (input === undefined || participant.connection !== 'connected') continue;
        const next = stepParticipant(
          { position: participant.position, facing: participant.facing },
          { move: input.move, facing: input.facing },
          {
            tickRate: this.config.network.tickRate,
            moveSpeed: this.config.movement.speed,
            arenaHalfWidth: this.config.arena.halfWidth,
            arenaHalfDepth: this.config.arena.halfDepth,
          },
        );
        participant.position = next.position;
        participant.facing = next.facing;
        participant.lastProcessedInput = input.sequence;
      }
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
    if (room === undefined || room.status !== 'active') {
      throw new Error(`Active room ${roomId} not found`);
    }
    return {
      roomId,
      serverTick: room.serverTick,
      serverTime: now,
      participants: room.participants.map((participant) =>
        this.rooms.snapshotParticipant(participant),
      ),
    };
  }
}
