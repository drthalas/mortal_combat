import { describe, expect, it } from 'vitest';

import { basisFromYaw } from '../src/input/camera-controller.js';
import { CameraRelativeInputSampler } from '../src/input/movement-input.js';

function sampleCode(yawDegrees: number, code: 'KeyW' | 'KeyA' | 'KeyS' | 'KeyD') {
  const sampler = new CameraRelativeInputSampler();
  sampler.press(code);
  return sampler.sample(basisFromYaw((yawDegrees * Math.PI) / 180), { x: 0, z: 1 }, true);
}

describe('camera-relative movement sampling', () => {
  it('resamples a held forward-diagonal against the current camera basis every frame', () => {
    const sampler = new CameraRelativeInputSampler();
    const initialBasis = basisFromYaw(Math.PI / 2);
    sampler.press('KeyW');
    sampler.press('KeyD');
    const initial = sampler.sample(initialBasis, { x: 0, z: 1 }, true);
    const turnedBasis = basisFromYaw(Math.PI);
    const turned = sampler.sample(turnedBasis, { x: 1, z: 0 }, true);

    expect(turned.move).not.toEqual(initial.move);
    expect(turned.facing).toEqual(turnedBasis.forward);
    expect(Math.hypot(turned.move.x, turned.move.z)).toBeCloseTo(1, 10);
  });

  it('normalizes diagonal components after sampling a rotated basis', () => {
    const sampler = new CameraRelativeInputSampler();
    const rotated = basisFromYaw(Math.PI / 4);
    sampler.press('KeyW');
    sampler.press('KeyD');
    const intent = sampler.sample(rotated, { x: 0, z: 1 }, true);

    expect(Math.hypot(intent.move.x, intent.move.z)).toBeCloseTo(1, 10);
    expect(Math.abs(intent.move.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(intent.move.z)).toBeLessThanOrEqual(1);
  });

  it('maps backward and strafe camera-relatively while facing stays independent', () => {
    const sampler = new CameraRelativeInputSampler();
    const basis = basisFromYaw(Math.PI / 2);
    sampler.press('KeyS');
    sampler.press('KeyA');
    const currentFacing = { x: 0.8, z: 0.6 };
    const intent = sampler.sample(basis, currentFacing, true);
    expect(intent.facing).toEqual(basis.forward);
    expect(intent.move.x).toBeLessThan(0);
    expect(intent.move.z).toBeGreaterThan(0);

    sampler.release('KeyS');
    sampler.release('KeyA');
    expect(sampler.sample(basis, currentFacing, true)).toEqual({
      move: { x: 0, z: 0 },
      facing: basis.forward,
    });
    expect(sampler.sample(basis, currentFacing, false)).toEqual({
      move: { x: 0, z: 0 },
      facing: currentFacing,
    });
  });

  it('supports only W/S/A/D and clears every held direction on focus loss', () => {
    const sampler = new CameraRelativeInputSampler();
    expect(sampler.press('ArrowUp')).toBe(false);
    expect(sampler.press('KeyW')).toBe(true);
    expect(sampler.press('KeyS')).toBe(true);
    sampler.clear();
    expect(sampler.sample(basisFromYaw(0), { x: 1, z: 0 }, true).move).toEqual({
      x: 0,
      z: 0,
    });
  });

  it.each([
    [0, 'KeyW', { x: 0, z: 1 }],
    [0, 'KeyS', { x: 0, z: -1 }],
    [0, 'KeyA', { x: -1, z: 0 }],
    [0, 'KeyD', { x: 1, z: 0 }],
    [90, 'KeyW', { x: 1, z: 0 }],
    [90, 'KeyS', { x: -1, z: 0 }],
    [90, 'KeyA', { x: 0, z: 1 }],
    [90, 'KeyD', { x: 0, z: -1 }],
    [180, 'KeyW', { x: 0, z: -1 }],
    [180, 'KeyS', { x: 0, z: 1 }],
    [180, 'KeyA', { x: 1, z: 0 }],
    [180, 'KeyD', { x: -1, z: 0 }],
    [270, 'KeyW', { x: -1, z: 0 }],
    [270, 'KeyS', { x: 1, z: 0 }],
    [270, 'KeyA', { x: 0, z: -1 }],
    [270, 'KeyD', { x: 0, z: 1 }],
  ] as const)('maps yaw %d° and %s to the exact Babylon XZ direction', (yaw, code, expected) => {
    const intent = sampleCode(yaw, code);
    expect(intent.move.x).toBeCloseTo(expected.x, 10);
    expect(intent.move.z).toBeCloseTo(expected.z, 10);
  });

  it.each([0, 90, 180, 270])('normalizes all four diagonals at yaw %d°', (yawDegrees) => {
    for (const diagonal of [
      ['KeyW', 'KeyA'],
      ['KeyW', 'KeyD'],
      ['KeyS', 'KeyA'],
      ['KeyS', 'KeyD'],
    ] as const) {
      const sampler = new CameraRelativeInputSampler();
      sampler.press(diagonal[0]);
      sampler.press(diagonal[1]);
      const intent = sampler.sample(
        basisFromYaw((yawDegrees * Math.PI) / 180),
        { x: 0, z: 1 },
        true,
      );
      expect(Math.hypot(intent.move.x, intent.move.z)).toBeCloseTo(1, 10);
    }
  });
});
