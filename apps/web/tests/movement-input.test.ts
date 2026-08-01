import { describe, expect, it } from 'vitest';

import { basisFromFacing, CameraRelativeInputSampler } from '../src/input/movement-input.js';

describe('camera-relative movement sampling', () => {
  it('keeps a forward-diagonal world target stable while rendered facing turns toward it', () => {
    const sampler = new CameraRelativeInputSampler();
    const initialBasis = basisFromFacing({ x: 1, z: 0 });
    sampler.press('KeyW', initialBasis);
    sampler.press('KeyD', initialBasis);

    const requested = Array.from({ length: 30 }, (_, index) => {
      const changingFacing = basisFromFacing({
        x: Math.cos(index / 30),
        z: -Math.sin(index / 30),
      }).forward;
      return sampler.sample(changingFacing, true);
    });

    expect(requested.every(({ move }) => move.x === requested[0]!.move.x)).toBe(true);
    expect(requested.every(({ move }) => move.z === requested[0]!.move.z)).toBe(true);
    expect(requested.every(({ facing }) => facing.x === requested[0]!.facing.x)).toBe(true);
    expect(requested.every(({ facing }) => facing.z === requested[0]!.facing.z)).toBe(true);
    expect(Math.hypot(requested[0]!.move.x, requested[0]!.move.z)).toBeCloseTo(1, 10);
  });

  it('normalizes diagonal components after sampling a rotated basis', () => {
    const sampler = new CameraRelativeInputSampler();
    const rotated = basisFromFacing({ x: Math.SQRT1_2, z: Math.SQRT1_2 });
    sampler.press('KeyW', rotated);
    sampler.press('KeyD', rotated);
    const intent = sampler.sample(rotated.forward, true);

    expect(Math.hypot(intent.move.x, intent.move.z)).toBeCloseTo(1, 10);
    expect(Math.abs(intent.move.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(intent.move.z)).toBeLessThanOrEqual(1);
  });

  it('preserves facing for backward and pure strafe, then clears movement on release', () => {
    const sampler = new CameraRelativeInputSampler();
    const basis = basisFromFacing({ x: 1, z: 0 });
    sampler.press('KeyS', basis);
    sampler.press('KeyA', basis);
    const currentFacing = { x: 0.8, z: 0.6 };
    const intent = sampler.sample(currentFacing, true);
    expect(intent.facing).toEqual(currentFacing);
    expect(intent.move.x).toBeLessThan(0);
    expect(intent.move.z).toBeGreaterThan(0);

    sampler.release('KeyS', basis);
    sampler.release('KeyA', basis);
    expect(sampler.sample(currentFacing, true)).toEqual({
      move: { x: 0, z: 0 },
      facing: currentFacing,
    });
  });
});
