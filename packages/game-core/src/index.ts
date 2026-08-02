export interface Vec2 {
  readonly x: number;
  readonly z: number;
}

export interface ParticipantTransform {
  readonly position: Vec2;
  readonly facing: Vec2;
}

export interface ParticipantMotionState extends ParticipantTransform {
  readonly velocity: Vec2;
  readonly angularVelocity: number;
}

export interface MovementIntent {
  readonly move: Vec2;
  readonly facing: Vec2;
}

export interface MovementConfig {
  readonly tickRate: number;
  readonly moveSpeed: number;
  readonly acceleration: number;
  readonly deceleration: number;
  readonly turnSpeed: number;
  readonly angularAcceleration: number;
  readonly angularDeceleration: number;
  readonly arenaHalfWidth: number;
  readonly arenaHalfDepth: number;
}

export interface AttackTiming {
  readonly windupTicks: number;
  readonly activeTicks: number;
  readonly recoveryTicks: number;
}

export type AttackPhase = 'windup' | 'active' | 'recovery' | 'complete';

const EPSILON = 1e-8;
const TAU = Math.PI * 2;

export function normalizeVector(vector: Vec2): Vec2 {
  const length = Math.hypot(vector.x, vector.z);
  if (!Number.isFinite(length) || length <= EPSILON) {
    return { x: 0, z: 0 };
  }
  if (length <= 1) {
    return { x: vector.x, z: vector.z };
  }
  return { x: vector.x / length, z: vector.z / length };
}

export function shortestAngleDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

export function boundedFacingTarget(current: Vec2, requested: Vec2, maximumTurn: number): Vec2 {
  const currentFacing = normalizeFacing(current);
  const requestedFacing = normalizeVector(requested);
  if (
    (requestedFacing.x === 0 && requestedFacing.z === 0) ||
    !Number.isFinite(maximumTurn) ||
    maximumTurn <= 0
  ) {
    return currentFacing;
  }
  const currentAngle = Math.atan2(currentFacing.x, currentFacing.z);
  const requestedAngle = Math.atan2(requestedFacing.x, requestedFacing.z);
  const turn = clamp(shortestAngleDelta(currentAngle, requestedAngle), -maximumTurn, maximumTurn);
  const targetAngle = currentAngle + turn;
  return { x: Math.sin(targetAngle), z: Math.cos(targetAngle) };
}

export function stepParticipant(
  current: ParticipantMotionState,
  intent: MovementIntent,
  config: MovementConfig,
): ParticipantMotionState {
  const deltaSeconds = 1 / config.tickRate;
  const move = normalizeVector(intent.move);
  const desiredVelocity = {
    x: move.x * config.moveSpeed,
    z: move.z * config.moveSpeed,
  };
  const velocity = moveVectorToward(
    current.velocity,
    desiredVelocity,
    (Math.hypot(move.x, move.z) > EPSILON ? config.acceleration : config.deceleration) *
      deltaSeconds,
  );

  const rawPosition = {
    x: current.position.x + velocity.x * deltaSeconds,
    z: current.position.z + velocity.z * deltaSeconds,
  };
  const position = {
    x: clamp(rawPosition.x, -config.arenaHalfWidth, config.arenaHalfWidth),
    z: clamp(rawPosition.z, -config.arenaHalfDepth, config.arenaHalfDepth),
  };
  const boundedVelocity = {
    x:
      (rawPosition.x > config.arenaHalfWidth && velocity.x > 0) ||
      (rawPosition.x < -config.arenaHalfWidth && velocity.x < 0)
        ? 0
        : velocity.x,
    z:
      (rawPosition.z > config.arenaHalfDepth && velocity.z > 0) ||
      (rawPosition.z < -config.arenaHalfDepth && velocity.z < 0)
        ? 0
        : velocity.z,
  };

  const currentFacing = normalizeFacing(current.facing);
  const requestedFacing = normalizeVector(intent.facing);
  const currentAngle = Math.atan2(currentFacing.x, currentFacing.z);
  const targetAngle =
    requestedFacing.x === 0 && requestedFacing.z === 0
      ? currentAngle
      : Math.atan2(requestedFacing.x, requestedFacing.z);
  const turn = stepAngle(
    currentAngle,
    Number.isFinite(current.angularVelocity) ? current.angularVelocity : 0,
    targetAngle,
    config,
    deltaSeconds,
  );

  return {
    position,
    velocity: boundedVelocity,
    facing: { x: Math.sin(turn.angle), z: Math.cos(turn.angle) },
    angularVelocity: turn.angularVelocity,
  };
}

export function interpolateTransform(
  from: ParticipantTransform,
  to: ParticipantTransform,
  alpha: number,
): ParticipantTransform {
  const t = clamp(alpha, 0, 1);
  const fromFacing = normalizeFacing(from.facing);
  const toFacing = normalizeFacing(to.facing);
  const fromAngle = Math.atan2(fromFacing.x, fromFacing.z);
  const toAngle = Math.atan2(toFacing.x, toFacing.z);
  const angle = fromAngle + shortestAngleDelta(fromAngle, toAngle) * t;
  return {
    position: {
      x: from.position.x + (to.position.x - from.position.x) * t,
      z: from.position.z + (to.position.z - from.position.z) * t,
    },
    facing: { x: Math.sin(angle), z: Math.cos(angle) },
  };
}

export function isInsideFrontalArc(
  source: ParticipantTransform,
  targetPosition: Vec2,
  range: number,
  fullArcRadians: number,
): boolean {
  const offset = {
    x: targetPosition.x - source.position.x,
    z: targetPosition.z - source.position.z,
  };
  const distance = Math.hypot(offset.x, offset.z);
  if (!Number.isFinite(distance) || distance <= EPSILON || distance > range) return false;
  const direction = { x: offset.x / distance, z: offset.z / distance };
  const facing = normalizeFacing(source.facing);
  const dot = clamp(facing.x * direction.x + facing.z * direction.z, -1, 1);
  return dot + EPSILON >= Math.cos(fullArcRadians / 2);
}

export function attackPhaseAtTick(
  startedAtTick: number,
  currentTick: number,
  timing: AttackTiming,
): AttackPhase {
  const elapsed = Math.max(0, currentTick - startedAtTick);
  if (elapsed < timing.windupTicks) return 'windup';
  if (elapsed < timing.windupTicks + timing.activeTicks) return 'active';
  if (elapsed < timing.windupTicks + timing.activeTicks + timing.recoveryTicks) return 'recovery';
  return 'complete';
}

export function millisecondsToTicks(milliseconds: number, tickRate: number): number {
  return Math.max(1, Math.round((milliseconds / 1_000) * tickRate));
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalizeFacing(vector: Vec2): Vec2 {
  const normalized = normalizeVector(vector);
  return normalized.x === 0 && normalized.z === 0 ? { x: 0, z: 1 } : normalized;
}

function moveVectorToward(current: Vec2, target: Vec2, maximumDelta: number): Vec2 {
  const delta = { x: target.x - current.x, z: target.z - current.z };
  const distance = Math.hypot(delta.x, delta.z);
  if (!Number.isFinite(distance) || distance <= maximumDelta || distance <= EPSILON) {
    return { ...target };
  }
  return {
    x: current.x + (delta.x / distance) * maximumDelta,
    z: current.z + (delta.z / distance) * maximumDelta,
  };
}

function moveScalarToward(current: number, target: number, maximumDelta: number): number {
  if (Math.abs(target - current) <= maximumDelta) return target;
  return current + Math.sign(target - current) * maximumDelta;
}

function stepAngle(
  currentAngle: number,
  currentVelocity: number,
  targetAngle: number,
  config: MovementConfig,
  deltaSeconds: number,
): { angle: number; angularVelocity: number } {
  const error = shortestAngleDelta(currentAngle, targetAngle);
  if (Math.abs(error) <= EPSILON) return { angle: normalizeAngle(targetAngle), angularVelocity: 0 };

  const direction = Math.sign(error);
  const movingTowardTarget = Math.sign(currentVelocity) === direction;
  const stoppingDistance = movingTowardTarget
    ? (currentVelocity * currentVelocity) / (2 * config.angularDeceleration)
    : 0;
  const shouldBrake = movingTowardTarget && stoppingDistance >= Math.abs(error);
  const targetVelocity = shouldBrake ? 0 : direction * config.turnSpeed;
  const rate =
    shouldBrake || (currentVelocity !== 0 && Math.sign(currentVelocity) !== direction)
      ? config.angularDeceleration
      : config.angularAcceleration;
  const angularVelocity = moveScalarToward(currentVelocity, targetVelocity, rate * deltaSeconds);
  const angularStep = angularVelocity * deltaSeconds;
  if (Math.sign(angularStep) === direction && Math.abs(angularStep) >= Math.abs(error)) {
    return { angle: normalizeAngle(targetAngle), angularVelocity: 0 };
  }
  return {
    angle: normalizeAngle(currentAngle + angularStep),
    angularVelocity,
  };
}

function normalizeAngle(angle: number): number {
  const wrapped = (((angle + Math.PI) % TAU) + TAU) % TAU;
  return wrapped - Math.PI;
}
