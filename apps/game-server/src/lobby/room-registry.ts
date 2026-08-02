import { randomUUID } from 'node:crypto';

import { defaultGameConfig, fighterProfileFor, type GameConfig } from '@mk/game-config';

import type {
  CombatCommandMessage,
  CombatEvent,
  MatchSnapshot,
  ParticipantAction,
  ParticipantSnapshot,
  FighterSelection,
  RoomDetail,
  RoomSummary,
} from '@mk/protocol';

export interface SessionIdentity {
  readonly sessionId: string;
  readonly displayName: string;
}

export interface QueuedInput {
  readonly sequence: number;
  readonly clientTime: number;
  readonly move: { readonly x: number; readonly z: number };
  readonly facing: { readonly x: number; readonly z: number };
}

export type QueuedCombatCommand = CombatCommandMessage['payload'];

export interface MutableParticipant {
  readonly participantId: string;
  readonly sessionId: string;
  readonly displayName: string;
  readonly avatar: 'amber' | 'cyan';
  readonly fighterId: FighterSelection['fighterId'];
  readonly paletteId: FighterSelection['paletteId'];
  position: { x: number; z: number };
  velocity: { x: number; z: number };
  facing: { x: number; z: number };
  angularVelocity: number;
  connection: 'connected' | 'reconnecting';
  lastProcessedInput: number;
  lastEnqueuedInput: number;
  movementIntent: Pick<QueuedInput, 'move' | 'facing'>;
  readonly inputQueue: QueuedInput[];
  inputRateTokens: number;
  inputRateUpdatedAt: number;
  acceptedInputs: number;
  rejectedInputs: number;
  lastProcessedCombatCommand: number;
  lastEnqueuedCombatCommand: number;
  readonly combatQueue: QueuedCombatCommand[];
  combatRateTokens: number;
  combatRateUpdatedAt: number;
  acceptedCombatCommands: number;
  rejectedCombatCommands: number;
  health: number;
  guard: number;
  action: ParticipantAction;
  attackFacingTarget?: { x: number; z: number };
  cooldownUntilTick: number;
  roundWins: number;
  rematchRequested: boolean;
}

export interface MutableMatchState {
  bestOf: 3;
  roundNumber: number;
  phase: MatchSnapshot['phase'];
  phaseStartedAtTick: number;
  countdownEndsAtTick?: number;
  fightBannerEndsAtTick?: number;
  roundEndsAtTick?: number;
  suddenDeath: boolean;
  winnerParticipantId?: string;
  resultReason?: MatchSnapshot['resultReason'];
  latestEventSequence: number;
  readonly recentEvents: CombatEvent[];
}

export interface MutableRoom {
  readonly roomId: string;
  readonly creatorParticipantId: string;
  readonly mode: 'primitive-1v1';
  readonly capacity: 2;
  status: 'waiting' | 'active' | 'closed';
  readonly participants: MutableParticipant[];
  readonly createdAt: number;
  updatedAt: number;
  serverTick: number;
  readonly match: MutableMatchState;
}

export class RoomError extends Error {
  public constructor(
    message: string,
    public readonly code:
      | 'ROOM_NOT_FOUND'
      | 'ROOM_NOT_JOINABLE'
      | 'ROOM_FULL'
      | 'ALREADY_IN_ROOM'
      | 'INVALID_SELECTION',
  ) {
    super(message);
    this.name = 'RoomError';
  }
}

export class RoomRegistry {
  private readonly rooms = new Map<string, MutableRoom>();

  public constructor(private readonly config: GameConfig = defaultGameConfig) {}

  public create(
    identity: SessionIdentity,
    selectionOrNow: FighterSelection | number = Date.now(),
    requestedNow = Date.now(),
  ): {
    room: MutableRoom;
    participant: MutableParticipant;
  } {
    if (this.findBySession(identity.sessionId) !== undefined) {
      throw new RoomError('Session is already in a room', 'ALREADY_IN_ROOM');
    }
    const selection =
      typeof selectionOrNow === 'number'
        ? ({ fighterId: 'kestrel-vale', paletteId: 'primary' } as const)
        : this.validateSelection(selectionOrNow);
    const now = typeof selectionOrNow === 'number' ? selectionOrNow : requestedNow;
    const participant = this.createParticipant(identity, 0, selection);
    const room: MutableRoom = {
      roomId: randomUUID(),
      creatorParticipantId: participant.participantId,
      mode: 'primitive-1v1',
      capacity: 2,
      status: 'waiting',
      participants: [participant],
      createdAt: now,
      updatedAt: now,
      serverTick: 0,
      match: {
        bestOf: 3,
        roundNumber: 1,
        phase: 'waiting',
        phaseStartedAtTick: 0,
        suddenDeath: false,
        latestEventSequence: 0,
        recentEvents: [],
      },
    };
    this.rooms.set(room.roomId, room);
    return { room, participant };
  }

  public join(
    roomId: string,
    identity: SessionIdentity,
    selectionOrNow: FighterSelection | number = Date.now(),
    requestedNow = Date.now(),
  ): { room: MutableRoom; participant: MutableParticipant } {
    if (this.findBySession(identity.sessionId) !== undefined) {
      throw new RoomError('Session is already in a room', 'ALREADY_IN_ROOM');
    }
    const room = this.rooms.get(roomId);
    if (room === undefined) throw new RoomError('Room was not found', 'ROOM_NOT_FOUND');
    if (room.status !== 'waiting') {
      throw new RoomError('Room has already started', 'ROOM_NOT_JOINABLE');
    }
    if (room.participants.length >= room.capacity) {
      throw new RoomError('Room is full', 'ROOM_FULL');
    }
    const selection =
      typeof selectionOrNow === 'number'
        ? ({ fighterId: 'kestrel-vale', paletteId: 'primary' } as const)
        : this.validateSelection(selectionOrNow);
    const now = typeof selectionOrNow === 'number' ? selectionOrNow : requestedNow;
    const participant = this.createParticipant(identity, 1, selection);
    room.participants.push(participant);
    room.status = 'active';
    room.updatedAt = now;
    return { room, participant };
  }

  public list(): RoomSummary[] {
    return [...this.rooms.values()].map((room) => {
      const creator = room.participants.find(
        (participant) => participant.participantId === room.creatorParticipantId,
      );
      const joinable = room.status === 'waiting' && room.participants.length < room.capacity;
      return {
        roomId: room.roomId,
        creatorName: creator?.displayName ?? 'Guest',
        fighterId: creator?.fighterId ?? 'kestrel-vale',
        paletteId: creator?.paletteId ?? 'primary',
        mode: room.mode,
        occupancy: room.participants.length,
        capacity: room.capacity,
        status: room.status === 'waiting' ? 'waiting' : 'active',
        joinable,
        ...(joinable ? {} : { unavailableReason: 'Игра уже началась' }),
      };
    });
  }

  public get(roomId: string): MutableRoom | undefined {
    return this.rooms.get(roomId);
  }

  public activeRooms(): MutableRoom[] {
    return [...this.rooms.values()].filter((room) => room.status === 'active');
  }

  public playableRooms(): MutableRoom[] {
    return [...this.rooms.values()].filter((room) => room.status !== 'closed');
  }

  public findBySession(
    sessionId: string,
  ): { room: MutableRoom; participant: MutableParticipant } | undefined {
    for (const room of this.rooms.values()) {
      const participant = room.participants.find((entry) => entry.sessionId === sessionId);
      if (participant !== undefined) return { room, participant };
    }
    return undefined;
  }

  public findParticipant(
    participantId: string,
  ): { room: MutableRoom; participant: MutableParticipant } | undefined {
    for (const room of this.rooms.values()) {
      const participant = room.participants.find((entry) => entry.participantId === participantId);
      if (participant !== undefined) return { room, participant };
    }
    return undefined;
  }

  public close(
    roomId: string,
    reason: 'participant_left' | 'session_expired' | 'server_shutdown',
  ): MutableRoom | undefined {
    void reason;
    const room = this.rooms.get(roomId);
    if (room === undefined) return undefined;
    room.status = 'closed';
    room.updatedAt = Date.now();
    this.rooms.delete(roomId);
    return room;
  }

  public detail(room: MutableRoom): RoomDetail {
    if (room.status === 'closed') throw new Error('Closed room has no public detail');
    return {
      roomId: room.roomId,
      creatorParticipantId: room.creatorParticipantId,
      mode: room.mode,
      capacity: room.capacity,
      status: room.status,
      participants: room.participants.map((participant) => this.snapshotParticipant(participant)),
    };
  }

  public snapshotParticipant(participant: MutableParticipant): ParticipantSnapshot {
    return {
      participantId: participant.participantId,
      displayName: participant.displayName,
      avatar: participant.avatar,
      fighterId: participant.fighterId,
      paletteId: participant.paletteId,
      position: { ...participant.position },
      velocity: { ...participant.velocity },
      facing: { ...participant.facing },
      angularVelocity: participant.angularVelocity,
      connection: participant.connection,
      lastProcessedInput: participant.lastProcessedInput,
      lastProcessedCombatCommand: participant.lastProcessedCombatCommand,
      health: participant.health,
      guard: participant.guard,
      action: { ...participant.action },
      cooldownUntilTick: participant.cooldownUntilTick,
      roundWins: participant.roundWins,
      rematchRequested: participant.rematchRequested,
    };
  }

  public snapshotMatch(room: MutableRoom): MatchSnapshot {
    return {
      bestOf: room.match.bestOf,
      roundNumber: room.match.roundNumber,
      phase: room.match.phase,
      phaseStartedAtTick: room.match.phaseStartedAtTick,
      ...(room.match.countdownEndsAtTick === undefined
        ? {}
        : { countdownEndsAtTick: room.match.countdownEndsAtTick }),
      ...(room.match.fightBannerEndsAtTick === undefined
        ? {}
        : { fightBannerEndsAtTick: room.match.fightBannerEndsAtTick }),
      ...(room.match.roundEndsAtTick === undefined
        ? {}
        : { roundEndsAtTick: room.match.roundEndsAtTick }),
      suddenDeath: room.match.suddenDeath,
      ...(room.match.winnerParticipantId === undefined
        ? {}
        : { winnerParticipantId: room.match.winnerParticipantId }),
      ...(room.match.resultReason === undefined ? {} : { resultReason: room.match.resultReason }),
      latestEventSequence: room.match.latestEventSequence,
      recentEvents: room.match.recentEvents.map((event) => ({ ...event })),
    };
  }

  public resetForRound(room: MutableRoom, resetScore = false): void {
    room.participants.forEach((participant, index) => {
      const facing = { x: index === 0 ? 1 : -1, z: 0 };
      participant.position = { x: index === 0 ? -2 : 2, z: 0 };
      participant.velocity = { x: 0, z: 0 };
      participant.facing = facing;
      participant.angularVelocity = 0;
      participant.movementIntent = { move: { x: 0, z: 0 }, facing: { ...facing } };
      participant.inputQueue.length = 0;
      participant.combatQueue.length = 0;
      const profile = fighterProfileFor(this.config, participant.fighterId);
      participant.health = profile.resources.health;
      participant.guard = profile.resources.guard;
      participant.action = { type: 'idle' };
      delete participant.attackFacingTarget;
      participant.cooldownUntilTick = 0;
      participant.rematchRequested = false;
      if (resetScore) participant.roundWins = 0;
    });
  }

  public count(): number {
    return this.rooms.size;
  }

  private createParticipant(
    identity: SessionIdentity,
    slot: 0 | 1,
    selection: FighterSelection,
  ): MutableParticipant {
    const facing = { x: slot === 0 ? 1 : -1, z: 0 };
    const profile = fighterProfileFor(this.config, selection.fighterId);
    return {
      participantId: randomUUID(),
      sessionId: identity.sessionId,
      displayName: identity.displayName,
      avatar: slot === 0 ? 'amber' : 'cyan',
      fighterId: selection.fighterId,
      paletteId: selection.paletteId,
      position: { x: slot === 0 ? -2 : 2, z: 0 },
      velocity: { x: 0, z: 0 },
      facing,
      angularVelocity: 0,
      connection: 'connected',
      lastProcessedInput: 0,
      lastEnqueuedInput: 0,
      movementIntent: { move: { x: 0, z: 0 }, facing: { ...facing } },
      inputQueue: [],
      inputRateTokens: 0,
      inputRateUpdatedAt: 0,
      acceptedInputs: 0,
      rejectedInputs: 0,
      lastProcessedCombatCommand: 0,
      lastEnqueuedCombatCommand: 0,
      combatQueue: [],
      combatRateTokens: 0,
      combatRateUpdatedAt: 0,
      acceptedCombatCommands: 0,
      rejectedCombatCommands: 0,
      health: profile.resources.health,
      guard: profile.resources.guard,
      action: { type: 'idle' },
      cooldownUntilTick: 0,
      roundWins: 0,
      rematchRequested: false,
    };
  }

  private validateSelection(selection: FighterSelection): FighterSelection {
    try {
      fighterProfileFor(this.config, selection.fighterId);
    } catch {
      throw new RoomError('Fighter selection is not available', 'INVALID_SELECTION');
    }
    if (selection.paletteId !== 'primary' && selection.paletteId !== 'alternate') {
      throw new RoomError('Palette selection is not available', 'INVALID_SELECTION');
    }
    return selection;
  }
}
