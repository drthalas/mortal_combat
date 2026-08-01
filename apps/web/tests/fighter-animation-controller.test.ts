import type { AnimationGroup } from '@babylonjs/core/Animations/animationGroup';
import { describe, expect, it } from 'vitest';

import {
  FighterAnimationController,
  selectFighterCue,
  type FighterAnimationInput,
} from '../src/game/fighter-animation-controller.js';
import { fighterSemantics, type FighterAssetManifest } from '../src/game/fighter-definition.js';

function input(overrides: Partial<FighterAnimationInput> = {}): FighterAnimationInput {
  return {
    velocity: { x: 0, z: 0 },
    facing: { x: 0, z: 1 },
    angularVelocity: 0,
    action: { type: 'idle' },
    serverTick: 100,
    ...overrides,
  };
}

describe('fighter animation cue selection', () => {
  it('prioritizes KO, hit/reset overrides, attacks, block, locomotion, and idle', () => {
    expect(
      selectFighterCue(
        input({
          action: { type: 'knocked_out', atTick: 90 },
          presentationCue: { semantic: 'hit', eventSequence: 5, expiresAtTick: 120 },
          velocity: { x: 0, z: 5 },
        }),
      ),
    ).toBe('knockout');
    expect(
      selectFighterCue(
        input({
          action: {
            type: 'attacking',
            attack: 'heavy',
            phase: 'active',
            startedAtTick: 90,
            resolved: false,
          },
          presentationCue: { semantic: 'blockedHit', eventSequence: 6, expiresAtTick: 110 },
        }),
      ),
    ).toBe('blockedHit');
    expect(
      selectFighterCue(
        input({
          action: {
            type: 'attacking',
            attack: 'light',
            phase: 'windup',
            startedAtTick: 100,
            resolved: false,
          },
        }),
      ),
    ).toBe('light');
    expect(selectFighterCue(input({ action: { type: 'blocking', startedAtTick: 90 } }))).toBe(
      'block',
    );
    expect(selectFighterCue(input())).toBe('idle');
  });

  it('expires presentation-only events without mutating authoritative action', () => {
    const state = input({
      action: { type: 'blocking', startedAtTick: 80 },
      presentationCue: { semantic: 'hit', eventSequence: 10, expiresAtTick: 99 },
    });
    expect(selectFighterCue(state)).toBe('block');
    expect(state.action).toEqual({ type: 'blocking', startedAtTick: 80 });
  });

  it('selects forward, backward, both strafes, and turn in the facing basis', () => {
    expect(selectFighterCue(input({ velocity: { x: 0, z: 2 } }))).toBe('forward');
    expect(selectFighterCue(input({ velocity: { x: 0, z: -2 } }))).toBe('backward');
    expect(selectFighterCue(input({ velocity: { x: -2, z: 0 } }))).toBe('strafeLeft');
    expect(selectFighterCue(input({ velocity: { x: 2, z: 0 } }))).toBe('strafeRight');
    expect(selectFighterCue(input({ angularVelocity: 0.8 }))).toBe('turn');
    expect(selectFighterCue(input({ velocity: { x: 1, z: 1 }, angularVelocity: 0.8 }))).toBe(
      'turn',
    );
  });

  it('maps guard break to the blocked-hit reaction and reset to its bounded override', () => {
    expect(selectFighterCue(input({ action: { type: 'guard_break', endsAtTick: 120 } }))).toBe(
      'blockedHit',
    );
    expect(
      selectFighterCue(
        input({
          presentationCue: { semantic: 'reset', eventSequence: 12, expiresAtTick: 150 },
        }),
      ),
    ).toBe('reset');
  });

  it('cross-fades interrupted states from their measured weights without a transition snap', () => {
    const clips = Object.fromEntries(
      fighterSemantics.map((semantic) => [
        semantic,
        {
          action: `PV_${semantic}`,
          blendInSeconds: 0.2,
          durationSeconds: 1,
          loop: [
            'idle',
            'forward',
            'backward',
            'strafeLeft',
            'strafeRight',
            'turn',
            'block',
          ].includes(semantic),
          rootMotion: 'none' as const,
        },
      ]),
    ) as unknown as FighterAssetManifest['clips'];
    const weights = new Map<string, number>();
    const starts = new Map<string, readonly [boolean, number]>();
    const groups = fighterSemantics.map((semantic) => {
      const name = `PV_${semantic}`;
      return {
        name,
        enableBlending: false,
        blendingSpeed: 0,
        start: (loop: boolean, speed: number) => starts.set(name, [loop, speed]),
        stop: () => undefined,
        setWeightForAllAnimatables: (weight: number) => weights.set(name, weight),
      } as unknown as AnimationGroup;
    });
    const controller = new FighterAnimationController(groups, clips);

    controller.apply(input());
    controller.apply(input({ velocity: { x: 0, z: 2 } }));
    controller.update(0.1);
    expect(weights.get('PV_idle')).toBeCloseTo(0.5);
    expect(weights.get('PV_forward')).toBeCloseTo(0.5);

    controller.apply(
      input({ presentationCue: { semantic: 'hit', eventSequence: 20, expiresAtTick: 120 } }),
    );
    expect(weights.get('PV_idle')).toBeCloseTo(0.5);
    expect(weights.get('PV_forward')).toBeCloseTo(0.5);
    controller.update(0.1);
    expect(weights.get('PV_idle')).toBeCloseTo(0.25);
    expect(weights.get('PV_forward')).toBeCloseTo(0.25);
    expect(weights.get('PV_hit')).toBeCloseTo(0.5);
    expect(starts.get('PV_hit')).toEqual([false, 1]);
  });
});
