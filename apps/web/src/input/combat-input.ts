export type CombatInputAction = 'light' | 'heavy' | 'block_start' | 'block_end';

export interface CombatInputContext {
  readonly captured: boolean;
  readonly fighting: boolean;
  readonly editable: boolean;
}

export class CombatInputMapper {
  private primaryHeld = false;
  private blockHeld = false;
  private heavyHeld = false;

  public pointerDown(button: number, context: CombatInputContext): CombatInputAction[] {
    if (button === 0) {
      if (this.primaryHeld) return [];
      this.primaryHeld = true;
      return isCombatContext(context) ? ['light'] : [];
    }
    if (button === 2) {
      if (this.blockHeld) return [];
      this.blockHeld = true;
      return isCombatContext(context) ? ['block_start'] : [];
    }
    return [];
  }

  public pointerUp(button: number, context: CombatInputContext): CombatInputAction[] {
    if (button === 0) {
      this.primaryHeld = false;
      return [];
    }
    if (button === 2 && this.blockHeld) {
      this.blockHeld = false;
      return isCombatContext(context) ? ['block_end'] : [];
    }
    return [];
  }

  public keyDown(code: string, repeat: boolean, context: CombatInputContext): CombatInputAction[] {
    if (code !== 'KeyE' || repeat || this.heavyHeld) return [];
    this.heavyHeld = true;
    return isCombatContext(context) ? ['heavy'] : [];
  }

  public keyUp(code: string): void {
    if (code === 'KeyE') this.heavyHeld = false;
  }

  public clear(): CombatInputAction[] {
    const releaseBlock = this.blockHeld;
    this.primaryHeld = false;
    this.blockHeld = false;
    this.heavyHeld = false;
    return releaseBlock ? ['block_end'] : [];
  }
}

function isCombatContext(context: CombatInputContext): boolean {
  return context.captured && context.fighting && !context.editable;
}
