import { describe, expect, it } from 'vitest';

import {
  BoundedCameraShake,
  PresentationCueLedger,
  presentationInstruction,
} from '../src/game/fighter-presentation.js';
import type { FighterAssetManifest } from '../src/game/fighter-definition.js';

const presentation = {
  maxHitStopMs: 70,
  maxCameraShakeMeters: 0.08,
  maxCameraShakeMs: 90,
  effectLifetimeMs: 180,
  audioHooks: {
    light: 'impact.light',
    heavy: 'impact.heavy',
    blocked: 'impact.blocked',
  },
} satisfies FighterAssetManifest['presentation'];

describe('fighter presentation bounds', () => {
  it('deduplicates each authoritative event sequence while allowing lifecycle reset', () => {
    const ledger = new PresentationCueLedger();
    expect(ledger.accept('target', { semantic: 'hitLeft', eventSequence: 4 })).toBe(true);
    expect(ledger.accept('target', { semantic: 'hitLeft', eventSequence: 4 })).toBe(false);
    expect(ledger.accept('target', { semantic: 'blockedHit', eventSequence: 3 })).toBe(false);
    expect(ledger.accept('target', { semantic: 'hitRight', eventSequence: 5 })).toBe(true);
    expect(ledger.accept('target', { semantic: 'reset', eventSequence: 5 })).toBe(true);
    expect(ledger.accept('target', { semantic: 'hitRight', eventSequence: 5 })).toBe(false);
    expect(ledger.duplicateCount).toBe(3);
  });

  it('maps light/heavy/block cues to compact visual and future-audio hooks only', () => {
    expect(presentationInstruction({ semantic: 'hitLeft', attack: 'light' }, presentation)).toEqual(
      {
        effect: 'hit-spark',
        hitStopMs: 45,
        shakeMeters: 0.04,
        shakeMs: 60,
        audioCueId: 'impact.light',
      },
    );
    expect(
      presentationInstruction({ semantic: 'hitRight', attack: 'heavy' }, presentation),
    ).toEqual({
      effect: 'hit-spark',
      hitStopMs: 70,
      shakeMeters: 0.08,
      shakeMs: 90,
      audioCueId: 'impact.heavy',
    });
    expect(
      presentationInstruction({ semantic: 'blockedHit', attack: 'heavy' }, presentation),
    ).toEqual({
      effect: 'block-ring',
      hitStopMs: 45,
      shakeMeters: 0.04,
      shakeMs: 60,
      audioCueId: 'impact.blocked',
    });
    expect(presentationInstruction({ semantic: 'reset' }, presentation)).toBeUndefined();
  });

  it('caps, decays, does not stack, and fully disables camera shake', () => {
    const shake = new BoundedCameraShake(0.08, 90, true);
    shake.trigger(0.06, 80, 1_000, 4);
    shake.trigger(0.08, 90, 1_010, 5);
    expect(shake.maximumTriggeredMeters).toBe(0.08);
    expect(Math.hypot(...Object.values(shake.sample(1_020)))).toBeLessThanOrEqual(0.08);
    expect(shake.sample(1_101)).toEqual({ x: 0, y: 0, z: 0 });

    shake.setEnabled(false);
    shake.trigger(0.08, 90, 2_000, 6);
    expect(shake.sample(2_010)).toEqual({ x: 0, y: 0, z: 0 });
    expect(shake.maximumDisabledOffsetMeters).toBe(0);
  });
});
