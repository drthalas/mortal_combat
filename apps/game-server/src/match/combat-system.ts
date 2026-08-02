import { randomUUID } from 'node:crypto';

import {
  fighterProfileFor,
  type AttackConfig,
  type FighterGameplayProfile,
  type GameConfig,
} from '@mk/game-config';
import {
  attackPhaseAtTick,
  boundedFacingTarget,
  isInsideFrontalArc,
  millisecondsToTicks,
  type AttackTiming,
} from '@mk/game-core';
import type { CombatCommandMessage, CombatEvent } from '@mk/protocol';

import type { MutableParticipant, MutableRoom, RoomRegistry } from '../lobby/room-registry.js';

export class CombatCommandError extends Error {
  public constructor(
    message: string,
    public readonly code:
      | 'COMBAT_NOT_ACTIVE'
      | 'STALE_COMBAT_COMMAND'
      | 'COMBAT_RATE_LIMITED'
      | 'COMBAT_ACTION_BLOCKED'
      | 'REMATCH_NOT_AVAILABLE',
  ) {
    super(message);
    this.name = 'CombatCommandError';
  }
}

interface HitEffect {
  readonly attacker: MutableParticipant;
  readonly target: MutableParticipant;
  readonly attack: 'light' | 'heavy';
  readonly definition: AttackConfig;
  readonly blocked: boolean;
}

type EventInput = Omit<CombatEvent, 'eventId' | 'eventSequence' | 'serverTick'>;

export class CombatSystem {
  public constructor(
    private readonly rooms: RoomRegistry,
    private readonly config: GameConfig,
  ) {}

  public startMatch(room: MutableRoom): void {
    room.match.roundNumber = 1;
    this.startCountdown(room, true);
  }

  public enqueue(
    participantId: string,
    command: CombatCommandMessage['payload'],
    now = Date.now(),
  ): void {
    const found = this.rooms.findParticipant(participantId);
    if (found === undefined || found.room.match.phase !== 'fighting') {
      throw new CombatCommandError('Combat is not active', 'COMBAT_NOT_ACTIVE');
    }
    const participant = found.participant;
    if (command.sequence <= participant.lastEnqueuedCombatCommand) {
      throw new CombatCommandError(
        'Combat command sequence is stale or duplicated',
        'STALE_COMBAT_COMMAND',
      );
    }
    if (participant.combatQueue.length > 0) {
      participant.rejectedCombatCommands += 1;
      throw new CombatCommandError(
        'A combat command is already pending for the next server tick',
        'COMBAT_ACTION_BLOCKED',
      );
    }
    this.enforceRate(participant, now);
    if (participant.combatQueue.length >= this.config.network.combatQueueLimit) {
      participant.rejectedCombatCommands += 1;
      throw new CombatCommandError('Combat command queue limit exceeded', 'COMBAT_RATE_LIMITED');
    }
    this.validateAction(participant, command.action, found.room.serverTick);
    participant.lastEnqueuedCombatCommand = command.sequence;
    participant.acceptedCombatCommands += 1;
    participant.combatQueue.push(command);
  }

  public requestRematch(participantId: string): void {
    const found = this.rooms.findParticipant(participantId);
    if (found === undefined || found.room.match.phase !== 'match_result') {
      throw new CombatCommandError('Rematch is not available', 'REMATCH_NOT_AVAILABLE');
    }
    found.participant.rematchRequested = true;
    if (
      found.room.participants.length === 2 &&
      found.room.participants.every((participant) => participant.rematchRequested)
    ) {
      this.emit(found.room, { type: 'rematch_started' });
      found.room.match.roundNumber = 1;
      this.startCountdown(found.room, true);
    }
  }

  public step(room: MutableRoom): void {
    if (room.match.phase === 'countdown') {
      this.advanceCountdown(room);
      return;
    }
    if (room.match.phase === 'round_result') {
      this.advanceRoundResult(room);
      return;
    }
    if (room.match.phase !== 'fighting') return;

    this.processCommands(room);
    const effects = this.collectHitEffects(room);
    this.applyHitEffects(room, effects);
    if (room.match.phase === 'fighting') this.advanceTimer(room);
  }

  private processCommands(room: MutableRoom): void {
    for (const participant of room.participants) {
      for (const command of participant.combatQueue.splice(0)) {
        participant.lastProcessedCombatCommand = command.sequence;
        switch (command.action) {
          case 'light':
          case 'heavy': {
            const profile = this.profile(participant);
            participant.attackFacingTarget = boundedFacingTarget(
              participant.facing,
              command.facing,
              (profile.attackStartupTurnDegrees * Math.PI) / 180,
            );
            participant.action = {
              type: 'attacking',
              attack: command.action,
              startedAtTick: room.serverTick,
              phase: 'windup',
              resolved: false,
            };
            participant.cooldownUntilTick =
              room.serverTick +
              millisecondsToTicks(profile[command.action].cooldownMs, this.config.network.tickRate);
            this.emit(room, {
              type: 'attack_started',
              actorParticipantId: participant.participantId,
              attack: command.action,
            });
            break;
          }
          case 'block_start':
            if (participant.action.type === 'idle') {
              participant.action = { type: 'blocking', startedAtTick: room.serverTick };
            }
            break;
          case 'block_end':
            if (participant.action.type === 'blocking') participant.action = { type: 'idle' };
            break;
        }
      }
    }
  }

  private collectHitEffects(room: MutableRoom): HitEffect[] {
    const effects: HitEffect[] = [];
    for (const attacker of room.participants) {
      if (attacker.action.type === 'guard_break' && room.serverTick >= attacker.action.endsAtTick) {
        attacker.action = { type: 'idle' };
        continue;
      }
      if (attacker.action.type !== 'attacking') continue;
      const definition = this.profile(attacker)[attacker.action.attack];
      const phase = attackPhaseAtTick(
        attacker.action.startedAtTick,
        room.serverTick,
        this.attackTiming(definition),
      );
      if (phase === 'complete') {
        attacker.action = { type: 'idle' };
        delete attacker.attackFacingTarget;
        continue;
      }
      attacker.action = { ...attacker.action, phase };
      if (phase !== 'active' || attacker.action.resolved) continue;
      attacker.action = { ...attacker.action, resolved: true };
      const target = room.participants.find(
        (participant) => participant.participantId !== attacker.participantId,
      );
      if (
        target === undefined ||
        !isInsideFrontalArc(
          attacker,
          target.position,
          definition.range,
          (definition.arcDegrees * Math.PI) / 180,
        )
      ) {
        continue;
      }
      const blocked =
        target.guard > 0 &&
        target.action.type === 'blocking' &&
        isInsideFrontalArc(
          target,
          attacker.position,
          Number.MAX_SAFE_INTEGER,
          (this.config.combat.blockArcDegrees * Math.PI) / 180,
        );
      effects.push({ attacker, target, attack: attacker.action.attack, definition, blocked });
    }
    return effects;
  }

  private applyHitEffects(room: MutableRoom, effects: readonly HitEffect[]): void {
    for (const effect of effects) {
      const healthDamage = effect.blocked
        ? effect.definition.blockedHealthDamage
        : effect.definition.healthDamage;
      const guardDamage = effect.blocked ? effect.definition.guardDamage : 0;
      effect.target.health = Math.max(0, effect.target.health - healthDamage);
      effect.target.guard = Math.max(0, effect.target.guard - guardDamage);
      this.emit(room, {
        type: effect.blocked ? 'blocked' : 'hit',
        actorParticipantId: effect.attacker.participantId,
        targetParticipantId: effect.target.participantId,
        attack: effect.attack,
        healthDelta: -healthDamage,
        ...(guardDamage === 0 ? {} : { guardDelta: -guardDamage }),
      });
      if (effect.blocked && effect.target.guard === 0 && effect.target.health > 0) {
        effect.target.action = {
          type: 'guard_break',
          endsAtTick:
            room.serverTick +
            millisecondsToTicks(this.config.combat.guardBreakMs, this.config.network.tickRate),
        };
        delete effect.target.attackFacingTarget;
        this.emit(room, {
          type: 'guard_broken',
          actorParticipantId: effect.attacker.participantId,
          targetParticipantId: effect.target.participantId,
        });
      }
    }

    const knockedOut = room.participants.filter((participant) => participant.health <= 0);
    for (const participant of knockedOut) {
      if (participant.action.type !== 'knocked_out') {
        participant.action = { type: 'knocked_out', atTick: room.serverTick };
        delete participant.attackFacingTarget;
        this.emit(room, {
          type: 'knockout',
          targetParticipantId: participant.participantId,
        });
      }
    }
    if (knockedOut.length === 2) {
      this.endRound(room, undefined, 'double_ko');
    } else if (knockedOut.length === 1) {
      const winner = room.participants.find(
        (participant) => participant.participantId !== knockedOut[0]!.participantId,
      );
      if (winner !== undefined) this.endRound(room, winner, 'knockout');
    }
  }

  private advanceCountdown(room: MutableRoom): void {
    if (
      room.match.countdownEndsAtTick === undefined ||
      room.serverTick < room.match.countdownEndsAtTick
    ) {
      return;
    }
    room.match.phase = 'fighting';
    room.match.phaseStartedAtTick = room.serverTick;
    delete room.match.countdownEndsAtTick;
    room.match.fightBannerEndsAtTick =
      room.serverTick +
      millisecondsToTicks(this.config.round.fightBannerMs, this.config.network.tickRate);
    room.match.roundEndsAtTick =
      room.serverTick +
      millisecondsToTicks(this.config.round.durationMs, this.config.network.tickRate);
    this.emit(room, { type: 'round_started' });
  }

  private advanceTimer(room: MutableRoom): void {
    if (room.match.roundEndsAtTick === undefined || room.serverTick < room.match.roundEndsAtTick) {
      return;
    }
    const [first, second] = room.participants;
    if (first === undefined || second === undefined) return;
    if (first.health !== second.health) {
      this.endRound(room, first.health > second.health ? first : second, 'timeout');
      return;
    }
    if (!room.match.suddenDeath) {
      room.match.suddenDeath = true;
      room.match.roundEndsAtTick =
        room.serverTick +
        millisecondsToTicks(this.config.round.suddenDeathMs, this.config.network.tickRate);
      return;
    }
    this.endRound(room, undefined, 'tie_replay');
  }

  private endRound(
    room: MutableRoom,
    winner: MutableParticipant | undefined,
    reason: 'knockout' | 'timeout' | 'double_ko' | 'tie_replay',
  ): void {
    if (room.match.phase !== 'fighting') return;
    for (const participant of room.participants) delete participant.attackFacingTarget;
    if (winner !== undefined) winner.roundWins += 1;
    room.match.phase = 'round_result';
    room.match.phaseStartedAtTick = room.serverTick;
    delete room.match.fightBannerEndsAtTick;
    delete room.match.roundEndsAtTick;
    if (winner === undefined) delete room.match.winnerParticipantId;
    else room.match.winnerParticipantId = winner.participantId;
    room.match.resultReason = reason;
    this.emit(room, {
      type: 'round_ended',
      ...(winner === undefined ? {} : { roundWinnerParticipantId: winner.participantId }),
    });
  }

  private advanceRoundResult(room: MutableRoom): void {
    const resultEndsAt =
      room.match.phaseStartedAtTick +
      millisecondsToTicks(this.config.round.resultMs, this.config.network.tickRate);
    if (room.serverTick < resultEndsAt) return;
    const winner = room.match.winnerParticipantId
      ? room.participants.find(
          (participant) => participant.participantId === room.match.winnerParticipantId,
        )
      : undefined;
    if (winner !== undefined && winner.roundWins >= 2) {
      room.match.phase = 'match_result';
      room.match.phaseStartedAtTick = room.serverTick;
      this.emit(room, {
        type: 'match_ended',
        roundWinnerParticipantId: winner.participantId,
      });
      return;
    }
    if (winner !== undefined) room.match.roundNumber += 1;
    this.startCountdown(room, false);
  }

  private startCountdown(room: MutableRoom, resetScore: boolean): void {
    this.rooms.resetForRound(room, resetScore);
    room.match.phase = 'countdown';
    room.match.phaseStartedAtTick = room.serverTick;
    room.match.countdownEndsAtTick =
      room.serverTick +
      millisecondsToTicks(this.config.round.countdownMs, this.config.network.tickRate);
    delete room.match.fightBannerEndsAtTick;
    delete room.match.roundEndsAtTick;
    room.match.suddenDeath = false;
    delete room.match.winnerParticipantId;
    delete room.match.resultReason;
  }

  private validateAction(
    participant: MutableParticipant,
    action: CombatCommandMessage['payload']['action'],
    serverTick: number,
  ): void {
    if (action === 'block_end') return;
    if (action === 'block_start') {
      if (participant.action.type === 'idle' || participant.action.type === 'blocking') return;
      throw new CombatCommandError(
        'Combat action is blocked by participant state',
        'COMBAT_ACTION_BLOCKED',
      );
    }
    if (participant.action.type !== 'idle' && participant.action.type !== 'blocking') {
      throw new CombatCommandError(
        'Combat action is blocked by participant state',
        'COMBAT_ACTION_BLOCKED',
      );
    }
    if (serverTick < participant.cooldownUntilTick) {
      throw new CombatCommandError('Attack cooldown is still active', 'COMBAT_ACTION_BLOCKED');
    }
  }

  private enforceRate(participant: MutableParticipant, now: number): void {
    const capacity = this.config.network.combatRatePerSecond + this.config.network.combatBurst;
    if (participant.combatRateUpdatedAt === 0) {
      participant.combatRateTokens = capacity;
      participant.combatRateUpdatedAt = now;
    } else {
      const elapsedMs = Math.max(0, now - participant.combatRateUpdatedAt);
      participant.combatRateTokens = Math.min(
        capacity,
        participant.combatRateTokens +
          (elapsedMs / 1_000) * this.config.network.combatRatePerSecond,
      );
      participant.combatRateUpdatedAt = now;
    }
    if (participant.combatRateTokens < 1) {
      participant.rejectedCombatCommands += 1;
      throw new CombatCommandError('Combat command rate limit exceeded', 'COMBAT_RATE_LIMITED');
    }
    participant.combatRateTokens -= 1;
  }

  private attackTiming(definition: AttackConfig): AttackTiming {
    return {
      windupTicks: millisecondsToTicks(definition.windupMs, this.config.network.tickRate),
      activeTicks: millisecondsToTicks(definition.activeMs, this.config.network.tickRate),
      recoveryTicks: millisecondsToTicks(definition.recoveryMs, this.config.network.tickRate),
    };
  }

  private profile(participant: MutableParticipant): FighterGameplayProfile {
    return fighterProfileFor(this.config, participant.fighterId);
  }

  private emit(room: MutableRoom, input: EventInput): void {
    room.match.latestEventSequence += 1;
    room.match.recentEvents.push({
      eventId: randomUUID(),
      eventSequence: room.match.latestEventSequence,
      serverTick: room.serverTick,
      ...input,
    });
    if (room.match.recentEvents.length > this.config.combat.recentEventLimit) {
      room.match.recentEvents.splice(
        0,
        room.match.recentEvents.length - this.config.combat.recentEventLimit,
      );
    }
  }
}
