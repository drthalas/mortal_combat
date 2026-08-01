export interface Vec2 {
  readonly x: number;
  readonly z: number;
}

export interface ParticipantTransform {
  readonly position: Vec2;
  readonly facing: Vec2;
}

export interface MovementIntent {
  readonly move: Vec2;
  readonly facing: Vec2;
}

export interface MovementConfig {
  readonly tickRate: number;
  readonly moveSpeed: number;
  readonly arenaHalfWidth: number;
  readonly arenaHalfDepth: number;
}

const EPSILON = 1e-8;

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

export function stepParticipant(
  current: ParticipantTransform,
  intent: MovementIntent,
  config: MovementConfig,
): ParticipantTransform {
  const move = normalizeVector(intent.move);
  const requestedFacing = normalizeVector(intent.facing);
  const distance = config.moveSpeed / config.tickRate;

  return {
    position: {
      x: clamp(
        current.position.x + move.x * distance,
        -config.arenaHalfWidth,
        config.arenaHalfWidth,
      ),
      z: clamp(
        current.position.z + move.z * distance,
        -config.arenaHalfDepth,
        config.arenaHalfDepth,
      ),
    },
    facing:
      requestedFacing.x === 0 && requestedFacing.z === 0 ? { ...current.facing } : requestedFacing,
  };
}

export function interpolateTransform(
  from: ParticipantTransform,
  to: ParticipantTransform,
  alpha: number,
): ParticipantTransform {
  const t = clamp(alpha, 0, 1);
  const facing = normalizeVector({
    x: from.facing.x + (to.facing.x - from.facing.x) * t,
    z: from.facing.z + (to.facing.z - from.facing.z) * t,
  });
  return {
    position: {
      x: from.position.x + (to.position.x - from.position.x) * t,
      z: from.position.z + (to.position.z - from.position.z) * t,
    },
    facing: facing.x === 0 && facing.z === 0 ? { ...to.facing } : facing,
  };
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
