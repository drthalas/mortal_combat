import { randomUUID } from 'node:crypto';

import type { ParticipantSnapshot, RoomDetail, RoomSummary } from '@mk/protocol';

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

export interface MutableParticipant {
  readonly participantId: string;
  readonly sessionId: string;
  readonly displayName: string;
  readonly avatar: 'amber' | 'cyan';
  position: { x: number; z: number };
  facing: { x: number; z: number };
  connection: 'connected' | 'reconnecting';
  lastProcessedInput: number;
  lastEnqueuedInput: number;
  readonly inputQueue: QueuedInput[];
  inputRateTokens: number;
  inputRateUpdatedAt: number;
  acceptedInputs: number;
  rejectedInputs: number;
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
}

export class RoomError extends Error {
  public constructor(
    message: string,
    public readonly code: 'ROOM_NOT_FOUND' | 'ROOM_NOT_JOINABLE' | 'ROOM_FULL' | 'ALREADY_IN_ROOM',
  ) {
    super(message);
    this.name = 'RoomError';
  }
}

export class RoomRegistry {
  private readonly rooms = new Map<string, MutableRoom>();

  public create(
    identity: SessionIdentity,
    now = Date.now(),
  ): {
    room: MutableRoom;
    participant: MutableParticipant;
  } {
    if (this.findBySession(identity.sessionId) !== undefined) {
      throw new RoomError('Session is already in a room', 'ALREADY_IN_ROOM');
    }
    const participant = this.createParticipant(identity, 0);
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
    };
    this.rooms.set(room.roomId, room);
    return { room, participant };
  }

  public join(
    roomId: string,
    identity: SessionIdentity,
    now = Date.now(),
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
    const participant = this.createParticipant(identity, 1);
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
      position: { ...participant.position },
      facing: { ...participant.facing },
      connection: participant.connection,
      lastProcessedInput: participant.lastProcessedInput,
    };
  }

  public count(): number {
    return this.rooms.size;
  }

  private createParticipant(identity: SessionIdentity, slot: 0 | 1): MutableParticipant {
    return {
      participantId: randomUUID(),
      sessionId: identity.sessionId,
      displayName: identity.displayName,
      avatar: slot === 0 ? 'amber' : 'cyan',
      position: { x: slot === 0 ? -2 : 2, z: 0 },
      facing: { x: slot === 0 ? 1 : -1, z: 0 },
      connection: 'connected',
      lastProcessedInput: 0,
      lastEnqueuedInput: 0,
      inputQueue: [],
      inputRateTokens: 0,
      inputRateUpdatedAt: 0,
      acceptedInputs: 0,
      rejectedInputs: 0,
    };
  }
}
