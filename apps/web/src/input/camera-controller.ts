import { clamp, type Vec2 } from '@mk/game-core';
import type { GameConfig } from '@mk/game-config';

export type CameraConfig = GameConfig['camera'];

export interface CameraAngles {
  readonly yaw: number;
  readonly pitch: number;
}

export interface CameraControllerState extends CameraAngles {
  readonly yawVelocity: number;
  readonly pitchVelocity: number;
}

export interface CameraBasis {
  readonly forward: Vec2;
  readonly right: Vec2;
}

export interface CameraObstructionInput {
  readonly desiredDistance: number;
  readonly hitDistance: number | undefined;
  readonly minimumDistance: number;
  readonly padding: number;
}

const DEGREES_TO_RADIANS = Math.PI / 180;
const AXIS_EPSILON = 1e-7;

export class SmoothedCameraController {
  private currentYaw: number;
  private currentPitch: number;
  private targetYaw: number;
  private targetPitch: number;
  private yawVelocity = 0;
  private pitchVelocity = 0;

  public constructor(
    private readonly config: CameraConfig,
    initial: CameraAngles = { yaw: 0, pitch: 0 },
  ) {
    this.currentYaw = Number.isFinite(initial.yaw) ? initial.yaw : 0;
    this.currentPitch = this.clampPitch(Number.isFinite(initial.pitch) ? initial.pitch : 0);
    this.targetYaw = this.currentYaw;
    this.targetPitch = this.currentPitch;
  }

  public get state(): CameraControllerState {
    return {
      yaw: this.currentYaw,
      pitch: this.currentPitch,
      yawVelocity: this.yawVelocity,
      pitchVelocity: this.pitchVelocity,
    };
  }

  public get target(): CameraAngles {
    return { yaw: this.targetYaw, pitch: this.targetPitch };
  }

  public get basis(): CameraBasis {
    return basisFromYaw(this.currentYaw);
  }

  public addPointerDelta(deltaX: number, deltaY: number, sensitivity: number): void {
    if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) return;
    const boundedSensitivity = clamp(
      Number.isFinite(sensitivity) ? sensitivity : this.config.sensitivity,
      this.config.minSensitivity,
      this.config.maxSensitivity,
    );
    this.targetYaw += deltaX * this.config.yawRadiansPerPixel * boundedSensitivity;
    this.targetPitch = this.clampPitch(
      this.targetPitch - deltaY * this.config.pitchRadiansPerPixel * boundedSensitivity,
    );
  }

  public step(deltaSeconds: number): CameraControllerState {
    const stepSeconds = clamp(
      Number.isFinite(deltaSeconds) ? deltaSeconds : 0,
      0,
      this.config.maxStepSeconds,
    );
    const yaw = stepAxis(
      this.currentYaw,
      this.yawVelocity,
      this.targetYaw,
      this.config.maxYawSpeedDegrees * DEGREES_TO_RADIANS,
      this.config.yawAccelerationDegrees * DEGREES_TO_RADIANS,
      this.config.yawDecelerationDegrees * DEGREES_TO_RADIANS,
      stepSeconds,
    );
    const pitch = stepAxis(
      this.currentPitch,
      this.pitchVelocity,
      this.targetPitch,
      this.config.maxPitchSpeedDegrees * DEGREES_TO_RADIANS,
      this.config.pitchAccelerationDegrees * DEGREES_TO_RADIANS,
      this.config.pitchDecelerationDegrees * DEGREES_TO_RADIANS,
      stepSeconds,
    );
    this.currentYaw = yaw.value;
    this.yawVelocity = yaw.velocity;
    this.currentPitch = this.clampPitch(pitch.value);
    this.pitchVelocity = this.currentPitch === pitch.value ? pitch.velocity : 0;
    return this.state;
  }

  public stop(): void {
    this.targetYaw = this.currentYaw;
    this.targetPitch = this.currentPitch;
    this.yawVelocity = 0;
    this.pitchVelocity = 0;
  }

  private clampPitch(pitch: number): number {
    return clamp(
      pitch,
      this.config.minPitchDegrees * DEGREES_TO_RADIANS,
      this.config.maxPitchDegrees * DEGREES_TO_RADIANS,
    );
  }
}

export function basisFromYaw(yaw: number): CameraBasis {
  const finiteYaw = Number.isFinite(yaw) ? yaw : 0;
  const forward = { x: Math.sin(finiteYaw), z: Math.cos(finiteYaw) };
  return { forward, right: { x: forward.z, z: -forward.x } };
}

export function resolveCameraObstructionDistance(input: CameraObstructionInput): number {
  const desired = Math.max(input.minimumDistance, input.desiredDistance);
  if (input.hitDistance === undefined || !Number.isFinite(input.hitDistance)) return desired;
  return clamp(input.hitDistance - input.padding, input.minimumDistance, desired);
}

function stepAxis(
  current: number,
  currentVelocity: number,
  target: number,
  maximumSpeed: number,
  acceleration: number,
  deceleration: number,
  deltaSeconds: number,
): { value: number; velocity: number } {
  const error = target - current;
  if (deltaSeconds <= 0 || Math.abs(error) <= AXIS_EPSILON) {
    return { value: Math.abs(error) <= AXIS_EPSILON ? target : current, velocity: 0 };
  }
  const direction = Math.sign(error);
  const finiteVelocity = Number.isFinite(currentVelocity) ? currentVelocity : 0;
  const movingTowardTarget = Math.sign(finiteVelocity) === direction;
  const stoppingDistance = movingTowardTarget
    ? (finiteVelocity * finiteVelocity) / (2 * deceleration)
    : 0;
  const braking = movingTowardTarget && stoppingDistance >= Math.abs(error);
  const desiredVelocity = braking ? 0 : direction * maximumSpeed;
  const velocityRate =
    braking || (finiteVelocity !== 0 && Math.sign(finiteVelocity) !== direction)
      ? deceleration
      : acceleration;
  const velocity = moveToward(finiteVelocity, desiredVelocity, velocityRate * deltaSeconds);
  const travel = velocity * deltaSeconds;
  if (Math.sign(travel) === direction && Math.abs(travel) >= Math.abs(error)) {
    return { value: target, velocity: 0 };
  }
  if (velocity === 0 && braking) {
    return Math.abs(error) <= AXIS_EPSILON
      ? { value: target, velocity: 0 }
      : { value: current, velocity: 0 };
  }
  return { value: current + travel, velocity };
}

function moveToward(current: number, target: number, maximumDelta: number): number {
  if (Math.abs(target - current) <= maximumDelta) return target;
  return current + Math.sign(target - current) * maximumDelta;
}
