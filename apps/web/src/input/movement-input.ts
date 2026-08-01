import { normalizeVector, type Vec2 } from '@mk/game-core';

export interface MovementBasis {
  readonly forward: Vec2;
  readonly right: Vec2;
}

export type MovementCode =
  'KeyW' | 'KeyA' | 'KeyS' | 'KeyD' | 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';

const movementCodes = new Set<string>([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
]);

export function basisFromFacing(facing: Vec2): MovementBasis {
  const forward = normalizeVector(facing);
  const stableForward = forward.x === 0 && forward.z === 0 ? { x: 0, z: 1 } : forward;
  return {
    forward: stableForward,
    right: { x: stableForward.z, z: -stableForward.x },
  };
}

export class CameraRelativeInputSampler {
  private readonly held = new Set<MovementCode>();
  private basis: MovementBasis | undefined;

  public press(code: string, basis: MovementBasis): boolean {
    if (!movementCodes.has(code)) return false;
    const movementCode = code as MovementCode;
    if (!this.held.has(movementCode)) {
      this.held.add(movementCode);
      this.basis = basis;
    }
    return true;
  }

  public release(code: string, basis: MovementBasis): boolean {
    if (!movementCodes.has(code)) return false;
    this.held.delete(code as MovementCode);
    this.basis = this.held.size === 0 ? undefined : basis;
    return true;
  }

  public clear(): void {
    this.held.clear();
    this.basis = undefined;
  }

  public sample(currentFacing: Vec2, enabled: boolean): { move: Vec2; facing: Vec2 } {
    if (!enabled || this.basis === undefined) {
      return { move: { x: 0, z: 0 }, facing: currentFacing };
    }
    const forwardAxis =
      (this.held.has('KeyW') || this.held.has('ArrowUp') ? 1 : 0) -
      (this.held.has('KeyS') || this.held.has('ArrowDown') ? 1 : 0);
    const rightAxis =
      (this.held.has('KeyD') || this.held.has('ArrowRight') ? 1 : 0) -
      (this.held.has('KeyA') || this.held.has('ArrowLeft') ? 1 : 0);
    const move = normalizeVector({
      x: this.basis.forward.x * forwardAxis + this.basis.right.x * rightAxis,
      z: this.basis.forward.z * forwardAxis + this.basis.right.z * rightAxis,
    });
    const turnsTowardForwardDiagonal =
      forwardAxis > 0 && rightAxis !== 0 && (move.x !== 0 || move.z !== 0);
    return {
      move,
      facing: turnsTowardForwardDiagonal ? move : currentFacing,
    };
  }
}
