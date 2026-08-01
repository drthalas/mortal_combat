import { describe, expect, it } from 'vitest';

import { RoomError, RoomRegistry } from '../src/lobby/room-registry.js';

describe('RoomRegistry', () => {
  it('creates, lists, and activates a two-seat room', () => {
    const rooms = new RoomRegistry();
    const created = rooms.create(
      { sessionId: crypto.randomUUID(), displayName: 'Scorpion' },
      1_000,
    );
    expect(rooms.list()).toMatchObject([
      { creatorName: 'Scorpion', occupancy: 1, status: 'waiting', joinable: true },
    ]);

    const joined = rooms.join(
      created.room.roomId,
      { sessionId: crypto.randomUUID(), displayName: 'Sub-Zero' },
      2_000,
    );
    expect(joined.room.status).toBe('active');
    expect(joined.room.participants).toHaveLength(2);
    expect(rooms.list()[0]).toMatchObject({ occupancy: 2, status: 'active', joinable: false });
  });

  it('rejects a third participant and closes an active room on leave', () => {
    const rooms = new RoomRegistry();
    const created = rooms.create({ sessionId: crypto.randomUUID(), displayName: 'A' }, 1_000);
    rooms.join(created.room.roomId, { sessionId: crypto.randomUUID(), displayName: 'B' }, 2_000);

    expect(() =>
      rooms.join(created.room.roomId, { sessionId: crypto.randomUUID(), displayName: 'C' }, 3_000),
    ).toThrow(RoomError);

    const closed = rooms.close(created.room.roomId, 'participant_left');
    expect(closed?.status).toBe('closed');
    expect(rooms.get(created.room.roomId)).toBeUndefined();
  });
});
