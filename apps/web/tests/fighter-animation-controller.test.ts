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

function fakeClips(): FighterAssetManifest['clips'] {
  return Object.fromEntries(
    fighterSemantics.map((semantic, index) => [
      semantic,
      {
        action: `KV_${semantic}`,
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
        priority: index + 1,
        rootMotion: 'none' as const,
        rootTranslationMeters: 0,
        rootYawDegrees: 0,
        markers: {},
      },
    ]),
  ) as FighterAssetManifest['clips'];
}

describe('fighter animation cue selection', () => {
  it('prioritizes terminal outcome, reset, KO, guard break, directional hit, attack, and block', () => {
    expect(
      selectFighterCue(
        input({
          outcome: 'victory',
          action: { type: 'knocked_out', atTick: 90 },
          presentationCue: {
            semantic: 'hitLeft',
            eventSequence: 5,
            expiresAtTick: 120,
            actorParticipantId: 'actor',
            attack: 'light',
          },
        }),
      ),
    ).toBe('victory');
    expect(
      selectFighterCue(
        input({
          action: { type: 'knocked_out', atTick: 90 },
          presentationCue: { semantic: 'reset', eventSequence: 6, expiresAtTick: 120 },
        }),
      ),
    ).toBe('reset');
    expect(selectFighterCue(input({ action: { type: 'knocked_out', atTick: 90 } }))).toBe(
      'knockout',
    );
    expect(selectFighterCue(input({ action: { type: 'guard_break', endsAtTick: 120 } }))).toBe(
      'guardBreak',
    );
    expect(
      selectFighterCue(
        input({
          presentationCue: {
            semantic: 'hitRight',
            eventSequence: 7,
            expiresAtTick: 120,
            actorParticipantId: 'actor',
            attack: 'heavy',
          },
        }),
      ),
    ).toBe('hitRight');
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
        }),
      ),
    ).toBe('heavy');
    expect(selectFighterCue(input({ action: { type: 'blocking', startedAtTick: 90 } }))).toBe(
      'block',
    );
  });

  it('expires presentation cues and selects all locomotion semantics in the facing basis', () => {
    expect(
      selectFighterCue(
        input({
          action: { type: 'blocking', startedAtTick: 80 },
          presentationCue: {
            semantic: 'hitLeft',
            eventSequence: 10,
            expiresAtTick: 99,
            actorParticipantId: 'actor',
            attack: 'light',
          },
        }),
      ),
    ).toBe('block');
    expect(selectFighterCue(input({ velocity: { x: 0, z: 2 } }))).toBe('forward');
    expect(selectFighterCue(input({ velocity: { x: 0, z: -2 } }))).toBe('backward');
    expect(selectFighterCue(input({ velocity: { x: -2, z: 0 } }))).toBe('strafeLeft');
    expect(selectFighterCue(input({ velocity: { x: 2, z: 0 } }))).toBe('strafeRight');
    expect(selectFighterCue(input({ angularVelocity: 0.8 }))).toBe('turn');
    expect(selectFighterCue(input())).toBe('idle');
  });

  it('cross-fades interruptions, restarts a newer same-semantic cue, and bounds visual hold', () => {
    const clips = fakeClips();
    const weights = new Map<string, number>();
    const starts = new Map<string, number>();
    const groups = fighterSemantics.map((semantic) => {
      const name = `KV_${semantic}`;
      return {
        name,
        enableBlending: false,
        blendingSpeed: 0,
        speedRatio: 1,
        start: () => starts.set(name, (starts.get(name) ?? 0) + 1),
        stop: () => undefined,
        setWeightForAllAnimatables: (weight: number) => weights.set(name, weight),
      } as unknown as AnimationGroup;
    });
    const controller = new FighterAnimationController(groups, clips);

    controller.apply(input());
    controller.apply(input({ velocity: { x: 0, z: 2 } }));
    controller.update(0.1, 1_000);
    expect(weights.get('KV_idle')).toBeCloseTo(0.5);
    expect(weights.get('KV_forward')).toBeCloseTo(0.5);

    const hit = {
      semantic: 'hitLeft' as const,
      eventSequence: 20,
      expiresAtTick: 120,
      actorParticipantId: 'actor',
      attack: 'heavy' as const,
    };
    controller.apply(input({ presentationCue: hit }));
    controller.apply(input({ presentationCue: { ...hit, eventSequence: 21 } }));
    expect(starts.get('KV_hitLeft')).toBe(2);

    controller.holdVisuals(70, 1_000);
    controller.update(0.05, 1_030);
    expect(groups.every((group) => group.speedRatio === 0)).toBe(true);
    expect(controller.visualHoldRemainingMs(1_030)).toBe(40);
    controller.update(0.05, 1_071);
    expect(groups.every((group) => group.speedRatio === 1)).toBe(true);
    expect(controller.visualHoldRemainingMs(1_071)).toBe(0);
  });
});
