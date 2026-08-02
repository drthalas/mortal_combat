import {
  interpolateTransform,
  normalizeVector,
  stepParticipant,
  type MovementIntent,
  type ParticipantMotionState,
  type ParticipantTransform,
  type Vec2,
} from '@mk/game-core';
import type {
  CombatCommandMessage,
  CombatEvent,
  InputMessage,
  MatchSnapshot,
  ParticipantSnapshot,
  SliceConfig,
  WorldSnapshot,
} from '@mk/protocol';

import type {
  FighterPresentationCue,
  FighterTerminalOutcome,
} from '../../game/fighter-animation-controller.js';

export type ReplicaConfig = SliceConfig;

interface PendingInput {
  readonly sequence: number;
  readonly clientTime: number;
  readonly intent: MovementIntent;
}

interface RemoteFrame {
  readonly serverTime: number;
  readonly participant: ParticipantSnapshot;
}

export interface RenderParticipant extends ParticipantMotionState {
  readonly participantId: string;
  readonly displayName: string;
  readonly avatar: 'amber' | 'cyan';
  readonly fighterId: ParticipantSnapshot['fighterId'];
  readonly paletteId: ParticipantSnapshot['paletteId'];
  readonly profileId: string;
  readonly moveSpeed: number;
  readonly connection: 'connected' | 'reconnecting';
  readonly health: number;
  readonly guard: number;
  readonly action: ParticipantSnapshot['action'];
  readonly roundWins: number;
  readonly rematchRequested: boolean;
  readonly serverTick: number;
  readonly presentationCue?: FighterPresentationCue;
  readonly outcome?: FighterTerminalOutcome;
}

export function directionalHitSemantic(
  event: CombatEvent,
  snapshot: WorldSnapshot,
): 'hitLeft' | 'hitRight' {
  const actor = snapshot.participants.find(
    (participant) => participant.participantId === event.actorParticipantId,
  );
  const target = snapshot.participants.find(
    (participant) => participant.participantId === event.targetParticipantId,
  );
  if (actor === undefined || target === undefined) {
    return event.eventSequence % 2 === 0 ? 'hitLeft' : 'hitRight';
  }
  const toActorX = actor.position.x - target.position.x;
  const toActorZ = actor.position.z - target.position.z;
  const signedRight = toActorX * target.facing.z - toActorZ * target.facing.x;
  if (Math.abs(signedRight) <= 0.0001) {
    return event.eventSequence % 2 === 0 ? 'hitLeft' : 'hitRight';
  }
  return signedRight < 0 ? 'hitLeft' : 'hitRight';
}

export class ClientReplica {
  private sequence = 0;
  private combatSequence = 0;
  private pending: PendingInput[] = [];
  private readonly remoteFrames = new Map<string, RemoteFrame[]>();
  private readonly metadata = new Map<string, ParticipantSnapshot>();
  private readonly presentationCues = new Map<string, FighterPresentationCue>();
  private readonly presentationEventQueue: CombatEvent[] = [];
  private currentRoomId: string;
  private local: ParticipantMotionState;
  private authoritativeLocal: ParticipantMotionState | undefined;
  private currentMatch: MatchSnapshot;
  private currentServerTick: number;
  private presentedEventSequence: number;
  private corrections = 0;
  private readonly correctionSamples: number[] = [];
  private clockOffsetMs = 0;

  public constructor(
    public readonly localParticipantId: string,
    initial: WorldSnapshot,
    public readonly config: ReplicaConfig,
  ) {
    const local = initial.participants.find(
      (participant) => participant.participantId === localParticipantId,
    );
    if (local === undefined) throw new Error('Initial snapshot does not contain local participant');
    const localProfile = config.fighterProfiles.find(
      (profile) => profile.fighterId === local.fighterId,
    );
    const localMovement = localProfile?.movement;
    if (
      localProfile?.profileId !== config.profileId ||
      localMovement === undefined ||
      localMovement.speed !== config.moveSpeed ||
      localMovement.acceleration !== config.acceleration ||
      localMovement.deceleration !== config.deceleration ||
      Math.abs((localMovement.turnSpeedDegrees * Math.PI) / 180 - config.turnSpeed) > 1e-9 ||
      Math.abs(
        (localMovement.angularAccelerationDegrees * Math.PI) / 180 - config.angularAcceleration,
      ) > 1e-9 ||
      Math.abs(
        (localMovement.angularDecelerationDegrees * Math.PI) / 180 - config.angularDeceleration,
      ) > 1e-9 ||
      Math.abs(
        (localProfile.attackStartupTurnDegrees * Math.PI) / 180 - config.attackStartupTurnRadians,
      ) > 1e-9
    ) {
      throw new Error('ROSTER_CONFIG_MISMATCH');
    }
    this.sequence = local.lastProcessedInput;
    this.combatSequence = local.lastProcessedCombatCommand;
    this.local = {
      position: { ...local.position },
      velocity: { ...local.velocity },
      facing: { ...local.facing },
      angularVelocity: local.angularVelocity,
    };
    this.authoritativeLocal = {
      position: { ...this.local.position },
      velocity: { ...this.local.velocity },
      facing: { ...this.local.facing },
      angularVelocity: this.local.angularVelocity,
    };
    this.currentMatch = initial.match;
    this.currentRoomId = initial.roomId;
    this.currentServerTick = initial.serverTick;
    this.presentedEventSequence = initial.match.latestEventSequence;
    this.remember(initial);
    if (initial.match.phase === 'countdown') this.recordRoundReset(initial);
  }

  public get localTransform(): ParticipantTransform {
    return { position: this.local.position, facing: this.local.facing };
  }

  public get localMotion(): ParticipantMotionState {
    return this.local;
  }

  public get authoritativeMotion(): ParticipantMotionState {
    // Existing dev-session replicas can survive Vite HMR across this telemetry-only field addition.
    return this.authoritativeLocal ?? this.local;
  }

  public get match(): MatchSnapshot {
    return this.currentMatch;
  }

  public get serverTick(): number {
    return this.currentServerTick;
  }

  public get roomId(): string {
    return this.currentRoomId;
  }

  public drainPresentationEvents(): CombatEvent[] {
    return this.presentationEventQueue.splice(0);
  }

  public authoritativeParticipants(): ReadonlyMap<string, ParticipantSnapshot> {
    return new Map(this.metadata);
  }

  public get pendingCount(): number {
    return this.pending.length;
  }

  public get correctionCount(): number {
    return this.corrections;
  }

  public get correctionP95(): number {
    if (this.correctionSamples.length === 0) return 0;
    const ordered = [...this.correctionSamples].sort((left, right) => left - right);
    return ordered[Math.ceil(ordered.length * 0.95) - 1] ?? 0;
  }

  public get maxCorrection(): number {
    return Math.max(0, ...this.correctionSamples);
  }

  public setClockOffset(offsetMs: number): void {
    if (Number.isFinite(offsetMs)) this.clockOffsetMs = offsetMs;
  }

  public predict(intent: MovementIntent, clientTime = performance.now()): InputMessage['payload'] {
    this.sequence += 1;
    const command: PendingInput = { sequence: this.sequence, clientTime, intent };
    this.pending.push(command);
    this.local = this.step(this.local, intent);
    return {
      sequence: command.sequence,
      clientTime: command.clientTime,
      move: { ...intent.move },
      facing: { ...intent.facing },
    };
  }

  public createCombatCommand(
    action: 'light' | 'heavy',
    facing: Vec2,
    clientTime?: number,
  ): Extract<CombatCommandMessage['payload'], { action: 'light' | 'heavy' }>;
  public createCombatCommand(
    action: 'block_start' | 'block_end',
    clientTime?: number,
  ): Extract<CombatCommandMessage['payload'], { action: 'block_start' | 'block_end' }>;
  public createCombatCommand(
    action: CombatCommandMessage['payload']['action'],
    facingOrClientTime: Vec2 | number = performance.now(),
    requestedClientTime = performance.now(),
  ): CombatCommandMessage['payload'] {
    this.combatSequence += 1;
    if (action === 'light' || action === 'heavy') {
      const requestedFacing =
        typeof facingOrClientTime === 'number' ? this.local.facing : facingOrClientTime;
      const normalized = normalizeVector(requestedFacing);
      const facing =
        normalized.x === 0 && normalized.z === 0 ? { ...this.local.facing } : normalized;
      return {
        sequence: this.combatSequence,
        clientTime:
          typeof facingOrClientTime === 'number' ? facingOrClientTime : requestedClientTime,
        action,
        facing,
      };
    }
    return {
      sequence: this.combatSequence,
      clientTime: typeof facingOrClientTime === 'number' ? facingOrClientTime : requestedClientTime,
      action,
    };
  }

  public applySnapshot(snapshot: WorldSnapshot): CombatEvent[] {
    const lifecycleReset =
      snapshot.match.phase === 'countdown' && this.currentMatch.phase !== 'countdown';
    const newEvents = snapshot.match.recentEvents
      .filter((event) => event.eventSequence > this.presentedEventSequence)
      .sort((left, right) => left.eventSequence - right.eventSequence);
    if (newEvents.length > 0) {
      this.presentedEventSequence = newEvents.at(-1)!.eventSequence;
      this.presentationEventQueue.push(...newEvents);
    }
    for (const event of newEvents) this.recordPresentationEvent(event, snapshot);
    if (lifecycleReset) this.recordRoundReset(snapshot);
    this.remember(snapshot);
    this.currentMatch = snapshot.match;
    this.currentRoomId = snapshot.roomId;
    this.currentServerTick = snapshot.serverTick;
    const authoritative = snapshot.participants.find(
      (participant) => participant.participantId === this.localParticipantId,
    );
    if (authoritative === undefined) return newEvents;

    const before = this.local;
    this.pending = lifecycleReset
      ? []
      : this.pending.filter((input) => input.sequence > authoritative.lastProcessedInput);
    this.authoritativeLocal = {
      position: { ...authoritative.position },
      velocity: { ...authoritative.velocity },
      facing: { ...authoritative.facing },
      angularVelocity: authoritative.angularVelocity,
    };
    this.local = {
      position: { ...authoritative.position },
      velocity: { ...authoritative.velocity },
      facing: { ...authoritative.facing },
      angularVelocity: authoritative.angularVelocity,
    };
    for (const pending of this.pending) {
      this.local = this.step(this.local, pending.intent);
    }
    const correction = Math.hypot(
      before.position.x - this.local.position.x,
      before.position.z - this.local.position.z,
    );
    if (!lifecycleReset) {
      this.correctionSamples.push(correction);
      if (this.correctionSamples.length > 512) this.correctionSamples.shift();
      if (correction > 0.05) this.corrections += 1;
    }
    return newEvents;
  }

  public renderParticipants(clientTime = Date.now()): Map<string, RenderParticipant> {
    const rendered = new Map<string, RenderParticipant>();
    const localMetadata = this.metadata.get(this.localParticipantId);
    if (localMetadata !== undefined) {
      rendered.set(this.localParticipantId, this.renderParticipant(localMetadata, this.local));
    }

    const targetServerTime = clientTime + this.clockOffsetMs - this.config.interpolationMs;
    for (const [participantId, frames] of this.remoteFrames) {
      if (participantId === this.localParticipantId || frames.length === 0) continue;
      const metadata = this.metadata.get(participantId);
      if (metadata === undefined) continue;
      const afterIndex = frames.findIndex((frame) => frame.serverTime >= targetServerTime);
      let transform: ParticipantTransform;
      let motionMetadata: ParticipantSnapshot;
      if (afterIndex <= 0) {
        const frame = frames[Math.max(0, afterIndex)] ?? frames[0]!;
        transform = {
          position: { ...frame.participant.position },
          facing: { ...frame.participant.facing },
        };
        motionMetadata = frame.participant;
      } else {
        const before = frames[afterIndex - 1]!;
        const after = frames[afterIndex]!;
        const duration = Math.max(1, after.serverTime - before.serverTime);
        transform = interpolateTransform(
          { position: before.participant.position, facing: before.participant.facing },
          { position: after.participant.position, facing: after.participant.facing },
          (targetServerTime - before.serverTime) / duration,
        );
        motionMetadata = after.participant;
      }
      rendered.set(
        participantId,
        this.renderParticipant(metadata, {
          position: transform.position,
          facing: transform.facing,
          velocity: motionMetadata.velocity,
          angularVelocity: motionMetadata.angularVelocity,
        }),
      );
    }
    return rendered;
  }

  private remember(snapshot: WorldSnapshot): void {
    for (const participant of snapshot.participants) {
      this.metadata.set(participant.participantId, participant);
      if (participant.participantId === this.localParticipantId) continue;
      const frames = this.remoteFrames.get(participant.participantId) ?? [];
      frames.push({ serverTime: snapshot.serverTime, participant });
      if (frames.length > 120) frames.splice(0, frames.length - 120);
      this.remoteFrames.set(participant.participantId, frames);
    }
  }

  private step(current: ParticipantMotionState, intent: MovementIntent): ParticipantMotionState {
    return stepParticipant(current, intent, {
      tickRate: this.config.tickRate,
      moveSpeed: this.config.moveSpeed,
      acceleration: this.config.acceleration,
      deceleration: this.config.deceleration,
      turnSpeed: this.config.turnSpeed,
      angularAcceleration: this.config.angularAcceleration,
      angularDeceleration: this.config.angularDeceleration,
      arenaHalfWidth: this.config.arenaHalfWidth,
      arenaHalfDepth: this.config.arenaHalfDepth,
    });
  }

  private renderParticipant(
    metadata: ParticipantSnapshot,
    motion: ParticipantMotionState,
  ): RenderParticipant {
    const presentationCue = this.presentationCues.get(metadata.participantId);
    if (presentationCue !== undefined && presentationCue.expiresAtTick < this.currentServerTick) {
      this.presentationCues.delete(metadata.participantId);
    }
    const activeCue = this.presentationCues.get(metadata.participantId);
    const profile = this.config.fighterProfiles.find(
      (candidate) => candidate.fighterId === metadata.fighterId,
    );
    if (profile === undefined) throw new Error('ROSTER_CONFIG_MISMATCH');
    const outcome =
      this.currentMatch.phase === 'match_result' &&
      this.currentMatch.winnerParticipantId !== undefined
        ? this.currentMatch.winnerParticipantId === metadata.participantId
          ? 'victory'
          : 'defeat'
        : undefined;
    return {
      participantId: metadata.participantId,
      displayName: metadata.displayName,
      avatar: metadata.avatar,
      fighterId: metadata.fighterId,
      paletteId: metadata.paletteId,
      profileId: profile.profileId,
      moveSpeed: profile.movement.speed,
      connection: metadata.connection,
      position: { ...motion.position },
      velocity: { ...motion.velocity },
      facing: { ...motion.facing },
      angularVelocity: motion.angularVelocity,
      health: metadata.health,
      guard: metadata.guard,
      action: metadata.action,
      roundWins: metadata.roundWins,
      rematchRequested: metadata.rematchRequested,
      serverTick: this.currentServerTick,
      ...(activeCue === undefined ? {} : { presentationCue: activeCue }),
      ...(outcome === undefined ? {} : { outcome }),
    };
  }

  private recordPresentationEvent(event: CombatEvent, snapshot: WorldSnapshot): void {
    if (event.targetParticipantId === undefined) return;
    if (event.type === 'hit') {
      this.presentationCues.set(event.targetParticipantId, {
        semantic: directionalHitSemantic(event, snapshot),
        eventSequence: event.eventSequence,
        expiresAtTick: snapshot.serverTick + Math.ceil(this.config.tickRate * 0.47),
        ...(event.actorParticipantId === undefined
          ? {}
          : { actorParticipantId: event.actorParticipantId }),
        ...(event.attack === undefined ? {} : { attack: event.attack }),
      });
    } else if (event.type === 'blocked' || event.type === 'guard_broken') {
      this.presentationCues.set(event.targetParticipantId, {
        semantic: event.type === 'guard_broken' ? 'guardBreakHit' : 'blockedHit',
        eventSequence: event.eventSequence,
        expiresAtTick: snapshot.serverTick + Math.ceil(this.config.tickRate * 0.37),
        ...(event.actorParticipantId === undefined
          ? {}
          : { actorParticipantId: event.actorParticipantId }),
        ...(event.attack === undefined ? {} : { attack: event.attack }),
      });
    }
  }

  private recordRoundReset(snapshot: WorldSnapshot): void {
    const expiresAtTick = snapshot.serverTick + Math.ceil(this.config.tickRate * 0.87);
    for (const participant of snapshot.participants) {
      this.presentationCues.set(participant.participantId, {
        semantic: 'reset',
        eventSequence: snapshot.match.latestEventSequence,
        expiresAtTick,
      });
    }
  }
}
