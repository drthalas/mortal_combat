import type { CombatEvent, FighterId, MatchSnapshot } from '@mk/protocol';
import { describe, expect, it } from 'vitest';

import {
  mapCombatEvent,
  mapMatchPhase,
  PresentationIdentityLedger,
} from '../src/game/presentation-event-map.js';

const fighters = new Map<string, FighterId>([
  ['p1', 'aster-rime'],
  ['p2', 'kestrel-vale'],
]);

function event(overrides: Partial<CombatEvent>): CombatEvent {
  return {
    eventId: 'event-1',
    eventSequence: 7,
    serverTick: 120,
    type: 'hit',
    actorParticipantId: 'p1',
    targetParticipantId: 'p2',
    attack: 'light',
    healthDelta: -7,
    ...overrides,
  };
}

function match(overrides: Partial<MatchSnapshot>): MatchSnapshot {
  return {
    bestOf: 3,
    roundNumber: 1,
    phase: 'countdown',
    phaseStartedAtTick: 60,
    countdownEndsAtTick: 240,
    suddenDeath: false,
    latestEventSequence: 0,
    recentEvents: [],
    ...overrides,
  };
}

describe('authoritative presentation mapping', () => {
  it('maps distinct event semantics and fighter accents from server facts', () => {
    expect(mapCombatEvent('m1', event({}), fighters)).toMatchObject({
      key: 'm1:event:7:impact-light',
      role: 'impact-light',
      accent: 'frost',
    });
    expect(mapCombatEvent('m1', event({ attack: 'heavy' }), fighters)?.role).toBe('impact-heavy');
    expect(mapCombatEvent('m1', event({ type: 'blocked' }), fighters)?.role).toBe('block');
    expect(mapCombatEvent('m1', event({ type: 'guard_broken' }), fighters)?.role).toBe(
      'guard-break',
    );
    expect(mapCombatEvent('m1', event({ type: 'knockout' }), fighters)?.role).toBe('ko');
    expect(mapCombatEvent('m1', event({ type: 'attack_started' }), fighters)).toBeUndefined();
  });

  it('derives countdown, FIGHT, and victory only from authoritative ticks/state', () => {
    expect(mapMatchPhase('m1', match({}), 120, 60)).toEqual([
      { key: 'm1:phase:countdown:1:2', role: 'countdown', source: 'phase' },
    ]);
    expect(
      mapMatchPhase(
        'm1',
        match({ phase: 'fighting', countdownEndsAtTick: undefined, fightBannerEndsAtTick: 260 }),
        250,
        60,
      ),
    ).toEqual([{ key: 'm1:phase:fight:1:60', role: 'fight', source: 'phase' }]);
    expect(
      mapMatchPhase(
        'm1',
        match({
          phase: 'match_result',
          countdownEndsAtTick: undefined,
          winnerParticipantId: 'p1',
        }),
        300,
        60,
      ),
    ).toEqual([
      {
        key: 'm1:phase:victory:1:p1',
        role: 'victory',
        source: 'phase',
        subjectParticipantId: 'p1',
      },
    ]);
  });

  it('suppresses the same identity across repeated and out-of-order observations', () => {
    const ledger = new PresentationIdentityLedger();
    const identity = mapCombatEvent('m1', event({}), fighters)!;
    expect(ledger.accept(identity)).toBe(true);
    expect(ledger.accept(identity)).toBe(false);
    expect(ledger.accept({ ...identity, key: 'm1:event:8:impact-light' })).toBe(true);
    expect(ledger.accept(identity)).toBe(false);
    expect(ledger.suppressedCount).toBe(2);
  });
});
