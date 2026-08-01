import { describe, expect, it } from 'vitest';

import { stepParticipant, type ParticipantTransform } from '../src/index.js';

const initial: ParticipantTransform = {
  position: { x: 0, z: 0 },
  facing: { x: 0, z: 1 },
};

describe('fixed-step movement', () => {
  it('moves using a normalized camera-relative intent', () => {
    const next = stepParticipant(
      initial,
      { move: { x: 1, z: 1 }, facing: { x: 1, z: 0 } },
      { tickRate: 60, moveSpeed: 6, arenaHalfWidth: 8, arenaHalfDepth: 5 },
    );

    expect(next.position.x).toBeCloseTo(Math.SQRT1_2 * 0.1, 6);
    expect(next.position.z).toBeCloseTo(Math.SQRT1_2 * 0.1, 6);
    expect(next.facing).toEqual({ x: 1, z: 0 });
  });

  it('clamps movement to authoritative arena bounds', () => {
    const next = stepParticipant(
      { position: { x: 7.99, z: -4.99 }, facing: { x: 0, z: 1 } },
      { move: { x: 1, z: -1 }, facing: { x: 0, z: 0 } },
      { tickRate: 60, moveSpeed: 60, arenaHalfWidth: 8, arenaHalfDepth: 5 },
    );

    expect(next.position).toEqual({ x: 8, z: -5 });
    expect(next.facing).toEqual({ x: 0, z: 1 });
  });

  it('does not mutate its input state', () => {
    const snapshot = structuredClone(initial);
    stepParticipant(
      initial,
      { move: { x: -1, z: 0 }, facing: { x: -1, z: 0 } },
      { tickRate: 60, moveSpeed: 6, arenaHalfWidth: 8, arenaHalfDepth: 5 },
    );
    expect(initial).toEqual(snapshot);
  });
});
