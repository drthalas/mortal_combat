import { describe, expect, it } from 'vitest';

import { defaultGameConfig } from '@mk/game-config';

import { RoomError, RoomRegistry } from '../src/lobby/room-registry.js';
import { MatchScheduler } from '../src/match/match-scheduler.js';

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

  it('keeps the host playable and public while waiting, then resets both fighters for countdown', () => {
    const rooms = new RoomRegistry();
    const created = rooms.create({ sessionId: crypto.randomUUID(), displayName: 'Host' }, 1_000);
    created.participant.position = { x: 7, z: 4 };
    created.participant.velocity = { x: 4, z: -2 };
    created.participant.health = 25;

    expect(created.room.match.phase).toBe('waiting');
    expect(rooms.playableRooms()).toContain(created.room);
    expect(rooms.list()[0]).toMatchObject({ status: 'waiting', joinable: true });

    const joined = rooms.join(
      created.room.roomId,
      { sessionId: crypto.randomUUID(), displayName: 'Guest' },
      2_000,
    );
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, () => undefined);
    scheduler.activate(joined.room.roomId);

    expect(joined.room.match.phase).toBe('countdown');
    expect(joined.room.match.countdownEndsAtTick).toBe(180);
    expect(joined.room.participants.map((participant) => participant.position)).toEqual([
      { x: -2, z: 0 },
      { x: 2, z: 0 },
    ]);
    expect(joined.room.participants.every((participant) => participant.health === 100)).toBe(true);
    expect(joined.room.participants.every((participant) => participant.guard === 100)).toBe(true);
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

  it('stores immutable selections atomically and exposes them in summaries and snapshots', () => {
    const rooms = new RoomRegistry();
    const host = rooms.create(
      { sessionId: crypto.randomUUID(), displayName: 'Host' },
      { fighterId: 'orun-coil', paletteId: 'alternate' },
      1_000,
    );
    expect(rooms.list()[0]).toMatchObject({
      fighterId: 'orun-coil',
      paletteId: 'alternate',
      occupancy: 1,
    });
    const guest = rooms.join(
      host.room.roomId,
      { sessionId: crypto.randomUUID(), displayName: 'Guest' },
      { fighterId: 'sena-gale', paletteId: 'primary' },
      2_000,
    );
    expect(guest.room.participants.map((participant) => participant.fighterId)).toEqual([
      'orun-coil',
      'sena-gale',
    ]);
    expect(rooms.detail(guest.room).participants).toMatchObject([
      { fighterId: 'orun-coil', paletteId: 'alternate' },
      { fighterId: 'sena-gale', paletteId: 'primary' },
    ]);

    const before = rooms.count();
    expect(() =>
      rooms.create({ sessionId: crypto.randomUUID(), displayName: 'Invalid' }, {
        fighterId: 'unknown',
        paletteId: 'primary',
      } as never),
    ).toThrow(/selection/i);
    expect(rooms.count()).toBe(before);
  });
});
