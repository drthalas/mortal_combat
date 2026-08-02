import { describe, expect, it } from 'vitest';

import { attackPhaseAtTick, boundedFacingTarget, isInsideFrontalArc } from '../src/index.js';

describe('combat geometry and phases', () => {
  it('accepts a target inside range and frontal arc and rejects each boundary violation', () => {
    const attacker = { position: { x: 0, z: 0 }, facing: { x: 0, z: 1 } };
    expect(isInsideFrontalArc(attacker, { x: 0.5, z: 1.5 }, 2, Math.PI / 2)).toBe(true);
    expect(isInsideFrontalArc(attacker, { x: 0, z: 2.01 }, 2, Math.PI / 2)).toBe(false);
    expect(isInsideFrontalArc(attacker, { x: 1.5, z: 0 }, 2, Math.PI / 2)).toBe(false);
    expect(isInsideFrontalArc(attacker, { x: 0, z: 0 }, 2, Math.PI / 2)).toBe(false);
  });

  it('derives windup, active, recovery, and completion from ticks', () => {
    const timing = { windupTicks: 6, activeTicks: 4, recoveryTicks: 15 };
    expect(attackPhaseAtTick(100, 100, timing)).toBe('windup');
    expect(attackPhaseAtTick(100, 105, timing)).toBe('windup');
    expect(attackPhaseAtTick(100, 106, timing)).toBe('active');
    expect(attackPhaseAtTick(100, 109, timing)).toBe('active');
    expect(attackPhaseAtTick(100, 110, timing)).toBe('recovery');
    expect(attackPhaseAtTick(100, 124, timing)).toBe('recovery');
    expect(attackPhaseAtTick(100, 125, timing)).toBe('complete');
  });

  it('uses the defender facing for a frontal block check', () => {
    const defender = { position: { x: 0, z: 0 }, facing: { x: 1, z: 0 } };
    expect(isInsideFrontalArc(defender, { x: 1, z: 0 }, 3, (120 * Math.PI) / 180)).toBe(true);
    expect(isInsideFrontalArc(defender, { x: -1, z: 0 }, 3, (120 * Math.PI) / 180)).toBe(false);
  });

  it('bounds attack-facing intent through the shortest turn and preserves valid misses', () => {
    const cap = (12 * Math.PI) / 180;
    const bounded = boundedFacingTarget({ x: 0, z: 1 }, { x: 1, z: 0 }, cap);
    expect(Math.atan2(bounded.x, bounded.z)).toBeCloseTo(cap, 10);

    const seam = boundedFacingTarget(
      { x: Math.sin((179 * Math.PI) / 180), z: Math.cos((179 * Math.PI) / 180) },
      { x: Math.sin((-179 * Math.PI) / 180), z: Math.cos((-179 * Math.PI) / 180) },
      cap,
    );
    expect(Math.abs(Math.atan2(seam.x, seam.z))).toBeCloseTo((179 * Math.PI) / 180, 1);
    expect(boundedFacingTarget({ x: 0, z: 1 }, { x: 0, z: 0 }, cap)).toEqual({ x: 0, z: 1 });
    expect(
      isInsideFrontalArc(
        { position: { x: 0, z: 0 }, facing: bounded },
        { x: Math.sin((60 * Math.PI) / 180), z: Math.cos((60 * Math.PI) / 180) },
        2,
        Math.PI / 2,
      ),
    ).toBe(false);
  });
});
