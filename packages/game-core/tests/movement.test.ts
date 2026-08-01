import { describe, expect, it } from 'vitest';

import {
  interpolateTransform,
  shortestAngleDelta,
  stepParticipant,
  type MovementConfig,
  type ParticipantMotionState,
} from '../src/index.js';

const config: MovementConfig = {
  tickRate: 60,
  moveSpeed: 6,
  acceleration: 30,
  deceleration: 36,
  turnSpeed: (300 * Math.PI) / 180,
  angularAcceleration: (1_440 * Math.PI) / 180,
  angularDeceleration: (1_800 * Math.PI) / 180,
  arenaHalfWidth: 8,
  arenaHalfDepth: 5,
};

const initial: ParticipantMotionState = {
  position: { x: 0, z: 0 },
  velocity: { x: 0, z: 0 },
  facing: { x: 0, z: 1 },
  angularVelocity: 0,
};

describe('fixed-step movement', () => {
  it('accelerates toward normalized movement and decelerates on release', () => {
    const accelerating = stepParticipant(
      initial,
      { move: { x: 1, z: 1 }, facing: { x: 0, z: 1 } },
      config,
    );

    expect(Math.hypot(accelerating.velocity.x, accelerating.velocity.z)).toBeCloseTo(0.5, 6);
    expect(accelerating.position.x).toBeCloseTo((Math.SQRT1_2 * 0.5) / 60, 6);
    expect(accelerating.position.z).toBeCloseTo((Math.SQRT1_2 * 0.5) / 60, 6);

    const released = stepParticipant(
      { ...accelerating, velocity: { x: 1, z: 0 } },
      { move: { x: 0, z: 0 }, facing: { x: 0, z: 1 } },
      config,
    );
    expect(released.velocity.x).toBeCloseTo(0.4, 6);
  });

  it('keeps sustained backward displacement stable without changing facing', () => {
    let state = initial;
    const signs = new Set<number>();
    for (let tick = 0; tick < 600; tick += 1) {
      const before = state.position.z;
      state = stepParticipant(
        state,
        { move: { x: 0, z: -1 }, facing: { x: 0, z: 1 } },
        { ...config, arenaHalfDepth: 100 },
      );
      const delta = state.position.z - before;
      if (Math.abs(delta) > 1e-8) signs.add(Math.sign(delta));
    }

    expect(signs).toEqual(new Set([-1]));
    expect(state.position.z).toBeLessThan(-50);
    expect(state.facing.x).toBeCloseTo(0, 8);
    expect(state.facing.z).toBeCloseTo(1, 8);
  });

  it('accelerates and brakes a shortest-arc turn without overshoot', () => {
    let state = initial;
    let previousAngle = 0;
    let maximumStep = 0;
    for (let tick = 0; tick < 120; tick += 1) {
      state = stepParticipant(state, { move: { x: 0, z: 0 }, facing: { x: 1, z: 0 } }, config);
      const angle = Math.atan2(state.facing.x, state.facing.z);
      maximumStep = Math.max(maximumStep, Math.abs(shortestAngleDelta(previousAngle, angle)));
      previousAngle = angle;
    }

    expect(previousAngle).toBeCloseTo(Math.PI / 2, 6);
    expect(state.angularVelocity).toBeCloseTo(0, 6);
    expect(maximumStep).toBeLessThanOrEqual(config.turnSpeed / config.tickRate + 1e-9);
  });

  it('clamps bounds and clears only velocity pressing into the boundary', () => {
    const next = stepParticipant(
      {
        position: { x: 7.99, z: -4.99 },
        velocity: { x: 5, z: -5 },
        facing: { x: 0, z: 1 },
        angularVelocity: 0,
      },
      { move: { x: 1, z: -1 }, facing: { x: 0, z: 1 } },
      config,
    );

    expect(next.position).toEqual({ x: 8, z: -5 });
    expect(next.velocity).toEqual({ x: 0, z: 0 });
  });

  it('interpolates facing over the shortest arc across ±180 degrees', () => {
    const degrees = (value: number) => (value * Math.PI) / 180;
    const facing = (angle: number) => ({ x: Math.sin(angle), z: Math.cos(angle) });
    const halfway = interpolateTransform(
      { position: { x: 0, z: 0 }, facing: facing(degrees(170)) },
      { position: { x: 2, z: 0 }, facing: facing(degrees(-170)) },
      0.5,
    );

    expect(halfway.position.x).toBe(1);
    expect(Math.abs(Math.atan2(halfway.facing.x, halfway.facing.z))).toBeCloseTo(Math.PI, 6);
  });

  it('does not mutate its input state', () => {
    const snapshot = structuredClone(initial);
    stepParticipant(initial, { move: { x: -1, z: 0 }, facing: { x: -1, z: 0 } }, config);
    expect(initial).toEqual(snapshot);
  });
});
