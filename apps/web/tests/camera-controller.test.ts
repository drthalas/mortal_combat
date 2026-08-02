import { describe, expect, it } from 'vitest';

import { defaultGameConfig } from '@mk/game-config';

import {
  basisFromYaw,
  SmoothedCameraController,
  resolveCameraObstructionDistance,
} from '../src/input/camera-controller.js';

describe('smoothed camera controller', () => {
  it('accelerates and decelerates yaw/pitch within configured velocity and pitch bounds', () => {
    const controller = new SmoothedCameraController(defaultGameConfig.camera);
    controller.addPointerDelta(200, -100, 1);

    for (let frame = 0; frame < 240; frame += 1) controller.step(1 / 60);

    expect(controller.state.yaw).toBeCloseTo(0.44, 3);
    expect(controller.state.pitch).toBeCloseTo(0.18, 3);
    expect(Math.abs(controller.state.yawVelocity)).toBeLessThanOrEqual(
      (defaultGameConfig.camera.maxYawSpeedDegrees * Math.PI) / 180,
    );
    expect(Math.abs(controller.state.pitchVelocity)).toBeLessThanOrEqual(
      (defaultGameConfig.camera.maxPitchSpeedDegrees * Math.PI) / 180,
    );
    expect(controller.state.yawVelocity).toBe(0);
    expect(controller.state.pitchVelocity).toBe(0);
  });

  it('clamps sensitivity, pitch, invalid deltas, and long simulation frames', () => {
    const controller = new SmoothedCameraController(defaultGameConfig.camera);
    controller.addPointerDelta(Number.NaN, Number.POSITIVE_INFINITY, 99);
    expect(controller.target).toEqual({ yaw: 0, pitch: 0 });

    controller.addPointerDelta(100_000, -100_000, 99);
    expect(controller.target.pitch).toBeCloseTo(
      (defaultGameConfig.camera.maxPitchDegrees * Math.PI) / 180,
    );
    const before = controller.state.yaw;
    controller.step(10);
    const maximumLongFrameTravel =
      ((defaultGameConfig.camera.maxYawSpeedDegrees * Math.PI) / 180) *
      defaultGameConfig.camera.maxStepSeconds;
    expect(Math.abs(controller.state.yaw - before)).toBeLessThanOrEqual(
      maximumLongFrameTravel + 1e-8,
    );
    expect(Number.isFinite(controller.state.yaw)).toBe(true);
    expect(Number.isFinite(controller.state.pitch)).toBe(true);
  });

  it('crosses the ±π seam continuously and produces a normalized current-yaw basis', () => {
    const controller = new SmoothedCameraController(defaultGameConfig.camera, {
      yaw: Math.PI - 0.01,
      pitch: 0,
    });
    controller.addPointerDelta(50, 0, 1);
    let previous = controller.state.yaw;
    for (let frame = 0; frame < 90; frame += 1) {
      controller.step(1 / 60);
      expect(Math.abs(controller.state.yaw - previous)).toBeLessThan(0.2);
      previous = controller.state.yaw;
    }
    const basis = controller.basis;
    expect(Math.hypot(basis.forward.x, basis.forward.z)).toBeCloseTo(1, 10);
    expect(basis.right).toEqual({ x: basis.forward.z, z: -basis.forward.x });
  });

  it('derives movement basis only from horizontal yaw so pitch never changes WASD', () => {
    const yaw = Math.PI / 2;
    const before = basisFromYaw(yaw);
    const controller = new SmoothedCameraController(defaultGameConfig.camera, { yaw, pitch: 0 });
    controller.addPointerDelta(0, -100_000, 1);
    for (let frame = 0; frame < 120; frame += 1) controller.step(1 / 60);

    expect(controller.state.pitch).not.toBe(0);
    expect(controller.basis.forward.x).toBeCloseTo(before.forward.x, 10);
    expect(controller.basis.forward.z).toBeCloseTo(before.forward.z, 10);
    expect(controller.basis.right.x).toBeCloseTo(before.right.x, 10);
    expect(controller.basis.right.z).toBeCloseTo(before.right.z, 10);
  });
});

describe('camera obstruction foundation', () => {
  it('uses the nearest eligible distance with padding and a hard minimum', () => {
    expect(
      resolveCameraObstructionDistance({
        desiredDistance: 6.2,
        hitDistance: undefined,
        minimumDistance: 1.25,
        padding: 0.2,
      }),
    ).toBe(6.2);
    expect(
      resolveCameraObstructionDistance({
        desiredDistance: 6.2,
        hitDistance: 3,
        minimumDistance: 1.25,
        padding: 0.2,
      }),
    ).toBe(2.8);
    expect(
      resolveCameraObstructionDistance({
        desiredDistance: 6.2,
        hitDistance: 0.4,
        minimumDistance: 1.25,
        padding: 0.2,
      }),
    ).toBe(1.25);
  });
});
