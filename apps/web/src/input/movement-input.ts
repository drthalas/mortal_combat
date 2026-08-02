import { normalizeVector, type Vec2 } from '@mk/game-core';

export interface MovementBasis {
  readonly forward: Vec2;
  readonly right: Vec2;
}

export type MovementCode = 'KeyW' | 'KeyA' | 'KeyS' | 'KeyD';

const movementCodes = new Set<string>(['KeyW', 'KeyA', 'KeyS', 'KeyD']);

export class CameraRelativeInputSampler {
  private readonly held = new Set<MovementCode>();

  public get axes(): { readonly forward: number; readonly right: number } {
    return {
      forward: (this.held.has('KeyW') ? 1 : 0) - (this.held.has('KeyS') ? 1 : 0),
      right: (this.held.has('KeyD') ? 1 : 0) - (this.held.has('KeyA') ? 1 : 0),
    };
  }

  public press(code: string): boolean {
    if (!movementCodes.has(code)) return false;
    this.held.add(code as MovementCode);
    return true;
  }

  public release(code: string): boolean {
    if (!movementCodes.has(code)) return false;
    this.held.delete(code as MovementCode);
    return true;
  }

  public clear(): void {
    this.held.clear();
  }

  public sample(
    basis: MovementBasis,
    currentFacing: Vec2,
    enabled: boolean,
  ): { move: Vec2; facing: Vec2 } {
    if (!enabled) {
      return { move: { x: 0, z: 0 }, facing: currentFacing };
    }
    const { forward: forwardAxis, right: rightAxis } = this.axes;
    const move = normalizeVector({
      x: basis.forward.x * forwardAxis + basis.right.x * rightAxis,
      z: basis.forward.z * forwardAxis + basis.right.z * rightAxis,
    });
    return { move, facing: { ...basis.forward } };
  }
}
