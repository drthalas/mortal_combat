import { describe, expect, it, vi } from 'vitest';

import { defaultGameConfig } from '@mk/game-config';

import { RoomRegistry } from '../src/lobby/room-registry.js';
import { MatchScheduler } from '../src/match/match-scheduler.js';

function activeRoom() {
  const rooms = new RoomRegistry();
  const first = rooms.create({ sessionId: crypto.randomUUID(), displayName: 'A' }, 1_000);
  const second = rooms.join(
    first.room.roomId,
    { sessionId: crypto.randomUUID(), displayName: 'B' },
    2_000,
  );
  return { rooms, room: second.room };
}

describe('MatchScheduler', () => {
  it('processes sequenced input and emits a snapshot every three ticks', () => {
    const { rooms, room } = activeRoom();
    const snapshots = vi.fn();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, snapshots);
    const participant = room.participants[0]!;

    scheduler.enqueue(participant.participantId, {
      sequence: 1,
      clientTime: 1,
      move: { x: 1, z: 0 },
      facing: { x: 1, z: 0 },
    });
    scheduler.step(10);
    scheduler.step(20);
    scheduler.step(30);

    expect(participant.lastProcessedInput).toBe(1);
    expect(participant.position.x).toBeGreaterThan(-2);
    expect(snapshots).toHaveBeenCalledTimes(1);
    expect(snapshots.mock.calls[0]?.[0].participants[0].lastProcessedInput).toBe(1);
  });

  it('rejects stale or duplicate sequence numbers', () => {
    const { rooms, room } = activeRoom();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    const participant = room.participants[0]!;
    const input = {
      sequence: 1,
      clientTime: 1,
      move: { x: 0, z: 1 },
      facing: { x: 0, z: 1 },
    };
    scheduler.enqueue(participant.participantId, input);
    expect(() => scheduler.enqueue(participant.participantId, input)).toThrow(/stale/i);
  });

  it('coalesces queued commands to the latest input on one authoritative tick', () => {
    const { rooms, room } = activeRoom();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    const participant = room.participants[0]!;
    for (const sequence of [1, 2, 3]) {
      scheduler.enqueue(participant.participantId, {
        sequence,
        clientTime: sequence,
        move: { x: 1, z: 0 },
        facing: { x: 1, z: 0 },
      });
    }

    scheduler.step(10);

    expect(participant.lastProcessedInput).toBe(3);
    expect(participant.inputQueue).toHaveLength(0);
    expect(participant.position.x).toBeCloseTo(-1.9);
  });

  it('rejects input beyond the configured sustained rate plus bounded burst', () => {
    const { rooms, room } = activeRoom();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    const participant = room.participants[0]!;
    for (let sequence = 1; sequence <= 90; sequence += 1) {
      scheduler.enqueue(
        participant.participantId,
        {
          sequence,
          clientTime: sequence,
          move: { x: 0, z: 0 },
          facing: { x: 1, z: 0 },
        },
        1_000,
      );
    }

    expect(() =>
      scheduler.enqueue(
        participant.participantId,
        {
          sequence: 91,
          clientTime: 91,
          move: { x: 0, z: 0 },
          facing: { x: 1, z: 0 },
        },
        1_000,
      ),
    ).toThrow(/rate limit/i);
  });
});
