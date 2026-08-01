import { describe, expect, it, vi } from 'vitest';

import { defaultGameConfig, type GameConfig } from '@mk/game-config';

import { RoomRegistry } from '../src/lobby/room-registry.js';
import { MatchScheduler } from '../src/match/match-scheduler.js';

function testConfig(overrides: Partial<GameConfig['round']> = {}): GameConfig {
  return {
    ...defaultGameConfig,
    round: {
      ...defaultGameConfig.round,
      countdownMs: 17,
      fightBannerMs: 17,
      durationMs: 1_000,
      suddenDeathMs: 17,
      resultMs: 17,
      ...overrides,
    },
  };
}

function fightingRoom(config = testConfig()) {
  const rooms = new RoomRegistry();
  const first = rooms.create({ sessionId: crypto.randomUUID(), displayName: 'A' }, 1_000);
  const second = rooms.join(
    first.room.roomId,
    { sessionId: crypto.randomUUID(), displayName: 'B' },
    2_000,
  );
  const publish = vi.fn();
  const scheduler = new MatchScheduler(rooms, config, publish);
  scheduler.activate(second.room.roomId);
  scheduler.step(1);
  expect(second.room.match.phase).toBe('fighting');
  second.room.participants[0]!.position = { x: -0.75, z: 0 };
  second.room.participants[0]!.facing = { x: 1, z: 0 };
  second.room.participants[1]!.position = { x: 0.75, z: 0 };
  second.room.participants[1]!.facing = { x: -1, z: 0 };
  return { rooms, room: second.room, scheduler, publish, config };
}

function advance(scheduler: MatchScheduler, ticks: number): void {
  for (let index = 0; index < ticks; index += 1) scheduler.step(index + 10);
}

describe('server-authoritative combat commands', () => {
  it('rejects wrong-phase, stale, over-rate, action-blocked, and cooldown commands', () => {
    const rooms = new RoomRegistry();
    const first = rooms.create({ sessionId: crypto.randomUUID(), displayName: 'A' });
    const second = rooms.join(first.room.roomId, {
      sessionId: crypto.randomUUID(),
      displayName: 'B',
    });
    const config: GameConfig = {
      ...testConfig(),
      combat: {
        ...defaultGameConfig.combat,
        light: { ...defaultGameConfig.combat.light, cooldownMs: 1_000 },
      },
    };
    const scheduler = new MatchScheduler(rooms, config, vi.fn());
    const attacker = second.room.participants[0]!;
    expect(() =>
      scheduler.enqueueCombat(attacker.participantId, {
        sequence: 1,
        clientTime: 1,
        action: 'light',
      }),
    ).toThrow(/not active/i);

    scheduler.activate(second.room.roomId);
    scheduler.step(1);
    scheduler.enqueueCombat(attacker.participantId, {
      sequence: 1,
      clientTime: 1,
      action: 'light',
    });
    expect(() =>
      scheduler.enqueueCombat(attacker.participantId, {
        sequence: 2,
        clientTime: 2,
        action: 'heavy',
      }),
    ).toThrow(/already pending/i);
    expect(() =>
      scheduler.enqueueCombat(attacker.participantId, {
        sequence: 1,
        clientTime: 2,
        action: 'light',
      }),
    ).toThrow(/stale/i);
    scheduler.step(2);
    expect(() =>
      scheduler.enqueueCombat(attacker.participantId, {
        sequence: 2,
        clientTime: 3,
        action: 'heavy',
      }),
    ).toThrow(/action/i);

    advance(scheduler, 26);
    expect(attacker.action.type).toBe('idle');
    expect(() =>
      scheduler.enqueueCombat(attacker.participantId, {
        sequence: 2,
        clientTime: 30,
        action: 'light',
      }),
    ).toThrow(/cooldown/i);

    const { scheduler: rateScheduler, room: rateRoom } = fightingRoom();
    const rateParticipant = rateRoom.participants[0]!;
    for (let sequence = 1; sequence <= 18; sequence += 1) {
      rateScheduler.enqueueCombat(
        rateParticipant.participantId,
        { sequence, clientTime: sequence, action: 'block_end' },
        1_000,
      );
      rateScheduler.step(100 + sequence);
    }
    expect(() =>
      rateScheduler.enqueueCombat(
        rateParticipant.participantId,
        { sequence: 19, clientTime: 19, action: 'block_end' },
        1_000,
      ),
    ).toThrow(/rate/i);
  });
});

describe('server-authoritative hit resolution', () => {
  it('applies an in-arc light hit once and misses outside range', () => {
    const { room, scheduler } = fightingRoom();
    const [attacker, target] = room.participants as [
      (typeof room.participants)[number],
      (typeof room.participants)[number],
    ];
    scheduler.enqueueCombat(attacker.participantId, {
      sequence: 1,
      clientTime: 1,
      action: 'light',
    });
    advance(scheduler, 8);
    expect(target.health).toBe(92);
    expect(room.match.recentEvents.filter((event) => event.type === 'hit')).toHaveLength(1);
    advance(scheduler, 3);
    expect(target.health).toBe(92);

    advance(scheduler, 20);
    target.position = { x: 4, z: 0 };
    scheduler.enqueueCombat(attacker.participantId, {
      sequence: 2,
      clientTime: 40,
      action: 'light',
    });
    advance(scheduler, 8);
    expect(target.health).toBe(92);
    expect(room.match.recentEvents.filter((event) => event.type === 'hit')).toHaveLength(1);
  });

  it('reduces blocked damage, spends Guard, and enters guard break at zero', () => {
    const { room, scheduler } = fightingRoom();
    const [attacker, defender] = room.participants as [
      (typeof room.participants)[number],
      (typeof room.participants)[number],
    ];
    defender.guard = 20;
    scheduler.enqueueCombat(defender.participantId, {
      sequence: 1,
      clientTime: 1,
      action: 'block_start',
    });
    scheduler.enqueueCombat(attacker.participantId, {
      sequence: 1,
      clientTime: 1,
      action: 'heavy',
    });
    advance(scheduler, 20);

    expect(defender.health).toBe(95);
    expect(defender.guard).toBe(0);
    expect(defender.action.type).toBe('guard_break');
    expect(room.match.recentEvents.some((event) => event.type === 'blocked')).toBe(true);
    expect(room.match.recentEvents.some((event) => event.type === 'guard_broken')).toBe(true);
  });

  it('resolves simultaneous lethal attacks as one double-KO replay result', () => {
    const { room, scheduler } = fightingRoom();
    const [first, second] = room.participants as [
      (typeof room.participants)[number],
      (typeof room.participants)[number],
    ];
    first.health = 18;
    second.health = 18;
    scheduler.enqueueCombat(first.participantId, {
      sequence: 1,
      clientTime: 1,
      action: 'heavy',
    });
    scheduler.enqueueCombat(second.participantId, {
      sequence: 1,
      clientTime: 1,
      action: 'heavy',
    });
    advance(scheduler, 19);

    expect(first.health).toBe(0);
    expect(second.health).toBe(0);
    expect(room.match.phase).toBe('round_result');
    expect(room.match.resultReason).toBe('double_ko');
    expect(room.match.recentEvents.filter((event) => event.type === 'round_ended')).toHaveLength(1);
  });
});

describe('round and match lifecycle', () => {
  it('runs one sudden-death extension and replays a remaining exact tie', () => {
    const { room, scheduler } = fightingRoom(testConfig({ durationMs: 17 }));
    scheduler.step(2);
    expect(room.match.phase).toBe('fighting');
    expect(room.match.suddenDeath).toBe(true);
    scheduler.step(3);
    expect(room.match.phase).toBe('round_result');
    expect(room.match.resultReason).toBe('tie_replay');
  });

  it('awards first-to-two, exposes match result, and starts only a mutual rematch', () => {
    const { room, scheduler } = fightingRoom();
    const [winner, target] = room.participants as [
      (typeof room.participants)[number],
      (typeof room.participants)[number],
    ];

    for (let round = 0; round < 2; round += 1) {
      target.health = 8;
      scheduler.enqueueCombat(winner.participantId, {
        sequence: round + 1,
        clientTime: round + 1,
        action: 'light',
      });
      advance(scheduler, 7);
      expect(room.match.phase).toBe('round_result');
      scheduler.step(100 + round);
      if (round === 0) {
        expect(winner.roundWins).toBe(1);
        expect(room.match.phase).toBe('countdown');
        scheduler.step(110);
        expect(room.match.phase).toBe('fighting');
        winner.position = { x: -0.75, z: 0 };
        winner.facing = { x: 1, z: 0 };
        target.position = { x: 0.75, z: 0 };
        target.facing = { x: -1, z: 0 };
      }
    }
    expect(winner.roundWins).toBe(2);
    expect(room.match.phase).toBe('match_result');
    expect(room.match.winnerParticipantId).toBe(winner.participantId);

    scheduler.requestRematch(winner.participantId);
    expect(room.match.phase).toBe('match_result');
    scheduler.requestRematch(target.participantId);
    expect(room.match.phase).toBe('countdown');
    expect(room.participants.every((participant) => participant.roundWins === 0)).toBe(true);
  });
});
