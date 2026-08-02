import { describe, expect, it, vi } from 'vitest';

import { defaultGameConfig, fighterProfileFor } from '@mk/game-config';
import { stepParticipant } from '@mk/game-core';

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

describe('MatchScheduler locomotion', () => {
  it('processes full locomotion state and emits a snapshot every three ticks', () => {
    const { rooms, room } = activeRoom();
    const snapshots = vi.fn();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, snapshots);
    const participant = room.participants[0]!;
    const profile = fighterProfileFor(defaultGameConfig, participant.fighterId);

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
    expect(participant.velocity.x).toBeCloseTo((profile.movement.acceleration / 60) * 3, 6);
    expect(participant.position.x).toBeGreaterThan(-2);
    expect(snapshots).toHaveBeenCalledTimes(1);
    expect(snapshots.mock.calls[0]?.[0].participants[0].velocity.x).toBeCloseTo(
      (profile.movement.acceleration / 60) * 3,
      6,
    );
  });

  it('advances an activated room through authoritative countdown into fighting', () => {
    const { rooms, room } = activeRoom();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    scheduler.activate(room.roomId);

    expect(room.match.phase).toBe('countdown');
    expect(room.match.countdownEndsAtTick).toBe(180);
    for (let tick = 0; tick < 179; tick += 1) scheduler.step(tick);
    expect(room.match.phase).toBe('countdown');
    scheduler.step(180);
    expect(room.match.phase).toBe('fighting');
    expect(room.match.roundEndsAtTick).toBe(180 + 5_400);
    expect(room.match.fightBannerEndsAtTick).toBe(180 + 42);
  });

  it('accepts movement while the host is alone in the waiting arena', () => {
    const rooms = new RoomRegistry();
    const { room, participant } = rooms.create(
      { sessionId: crypto.randomUUID(), displayName: 'Host' },
      1_000,
    );
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());

    scheduler.enqueue(participant.participantId, {
      sequence: 1,
      clientTime: 1,
      move: { x: 0, z: 1 },
      facing: { x: 1, z: 0 },
    });
    scheduler.step(10);

    expect(room.status).toBe('waiting');
    expect(participant.position.z).toBeGreaterThan(0);
  });

  it('matches the shared prediction transition exactly', () => {
    const { rooms, room } = activeRoom();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    const participant = room.participants[0]!;
    const profile = fighterProfileFor(defaultGameConfig, participant.fighterId);
    const input = {
      sequence: 1,
      clientTime: 1,
      move: { x: 0, z: -1 },
      facing: { ...participant.facing },
    };
    const expected = stepParticipant(
      {
        position: participant.position,
        velocity: participant.velocity,
        facing: participant.facing,
        angularVelocity: participant.angularVelocity,
      },
      { move: input.move, facing: input.facing },
      {
        tickRate: defaultGameConfig.network.tickRate,
        moveSpeed: profile.movement.speed,
        acceleration: profile.movement.acceleration,
        deceleration: profile.movement.deceleration,
        turnSpeed: (profile.movement.turnSpeedDegrees * Math.PI) / 180,
        angularAcceleration: (profile.movement.angularAccelerationDegrees * Math.PI) / 180,
        angularDeceleration: (profile.movement.angularDecelerationDegrees * Math.PI) / 180,
        arenaHalfWidth: defaultGameConfig.arena.halfWidth,
        arenaHalfDepth: defaultGameConfig.arena.halfDepth,
      },
    );

    scheduler.enqueue(participant.participantId, input);
    scheduler.step(10);
    expect({
      position: participant.position,
      velocity: participant.velocity,
      facing: participant.facing,
      angularVelocity: participant.angularVelocity,
    }).toEqual(expected);
  });

  it('rejects stale sequence numbers and coalesces to the latest legal input', () => {
    const { rooms, room } = activeRoom();
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    const participant = room.participants[0]!;
    const profile = fighterProfileFor(defaultGameConfig, participant.fighterId);
    for (const sequence of [1, 2, 3]) {
      scheduler.enqueue(participant.participantId, {
        sequence,
        clientTime: sequence,
        move: { x: 1, z: 0 },
        facing: { x: 1, z: 0 },
      });
    }
    expect(() =>
      scheduler.enqueue(participant.participantId, {
        sequence: 3,
        clientTime: 4,
        move: { x: 0, z: 0 },
        facing: { x: 1, z: 0 },
      }),
    ).toThrow(/stale/i);

    scheduler.step(10);
    expect(participant.lastProcessedInput).toBe(3);
    expect(participant.inputQueue).toHaveLength(0);
    expect(participant.velocity.x).toBeCloseTo(profile.movement.acceleration / 60, 6);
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

  it('uses each participant authoritative movement profile in the same room', () => {
    const rooms = new RoomRegistry(defaultGameConfig);
    const first = rooms.create(
      { sessionId: crypto.randomUUID(), displayName: 'Aster' },
      { fighterId: 'aster-rime', paletteId: 'primary' },
    );
    const joined = rooms.join(
      first.room.roomId,
      { sessionId: crypto.randomUUID(), displayName: 'Sena' },
      { fighterId: 'sena-gale', paletteId: 'alternate' },
    );
    const scheduler = new MatchScheduler(rooms, defaultGameConfig, vi.fn());
    for (const participant of joined.room.participants) {
      scheduler.enqueue(participant.participantId, {
        sequence: 1,
        clientTime: 1,
        move: { x: 0, z: 1 },
        facing: { ...participant.facing },
      });
    }
    scheduler.step(1);
    const [aster, sena] = joined.room.participants;
    expect(aster!.velocity.z).toBeCloseTo(26 / 60, 6);
    expect(sena!.velocity.z).toBeCloseTo(38 / 60, 6);
    expect(sena!.velocity.z).toBeGreaterThan(aster!.velocity.z);
  });
});
