export type PointerLockPhase = 'free' | 'requesting' | 'captured';

export interface PointerLockState {
  readonly phase: PointerLockPhase;
  readonly message?: string;
}

export type PointerLockEvent =
  | { readonly type: 'primary_down' }
  | { readonly type: 'capture_changed'; readonly captured: boolean }
  | { readonly type: 'capture_error' }
  | { readonly type: 'blur' };

export interface PointerLockEffects {
  readonly requestCapture?: boolean;
  readonly allowPrimaryCombat?: boolean;
  readonly clearHeldInput?: boolean;
}

export interface PointerLockTransition {
  readonly state: PointerLockState;
  readonly effects: PointerLockEffects;
}

export const initialPointerLockState: PointerLockState = { phase: 'free' };

export function transitionPointerLock(
  state: PointerLockState,
  event: PointerLockEvent,
): PointerLockTransition {
  switch (event.type) {
    case 'primary_down':
      if (state.phase === 'free') {
        return {
          state: { phase: 'requesting' },
          effects: { requestCapture: true, allowPrimaryCombat: false },
        };
      }
      return {
        state,
        effects: {
          requestCapture: false,
          allowPrimaryCombat: state.phase === 'captured',
        },
      };
    case 'capture_changed':
      if (event.captured) return { state: { phase: 'captured' }, effects: {} };
      return {
        state: { phase: 'free' },
        effects: state.phase === 'free' ? {} : { clearHeldInput: true },
      };
    case 'capture_error':
      return {
        state: { phase: 'free', message: 'Pointer Lock could not be enabled.' },
        effects: { clearHeldInput: true },
      };
    case 'blur':
      return {
        state,
        effects: state.phase === 'free' ? {} : { clearHeldInput: true },
      };
  }
}
