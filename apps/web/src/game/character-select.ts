import {
  fighterIds,
  paletteIds,
  type FighterId,
  type FighterSelection,
  type PaletteId,
} from '@mk/protocol';

export const CHARACTER_SELECTION_STORAGE_KEY = 'mk006c.character-selection.v1';
export const DEFAULT_FIGHTER_SELECTION: FighterSelection = Object.freeze({
  fighterId: 'kestrel-vale',
  paletteId: 'primary',
});

export type CharacterSelectPhase = 'browsing' | 'confirmed' | 'submitting';

export interface CharacterSelectState {
  readonly phase: CharacterSelectPhase;
  readonly browsing: FighterSelection;
  readonly confirmed?: FighterSelection;
  readonly error?: string;
}

export type CharacterSelectAction =
  | { readonly type: 'browse_fighter'; readonly fighterId: FighterId }
  | { readonly type: 'browse_palette'; readonly paletteId: PaletteId }
  | { readonly type: 'confirm' }
  | { readonly type: 'submit' }
  | { readonly type: 'submit_error'; readonly message: string }
  | { readonly type: 'server_sync'; readonly selection: FighterSelection }
  | { readonly type: 'return_to_select' };

function validSelection(selection: FighterSelection): boolean {
  return fighterIds.includes(selection.fighterId) && paletteIds.includes(selection.paletteId);
}

export function initialCharacterSelectState(
  saved: FighterSelection = DEFAULT_FIGHTER_SELECTION,
): CharacterSelectState {
  const selection = validSelection(saved) ? saved : DEFAULT_FIGHTER_SELECTION;
  return { phase: 'browsing', browsing: { ...selection } };
}

export function characterSelectReducer(
  state: CharacterSelectState,
  action: CharacterSelectAction,
): CharacterSelectState {
  switch (action.type) {
    case 'browse_fighter':
      if (state.phase === 'submitting') return state;
      return {
        phase: 'browsing',
        browsing: { ...state.browsing, fighterId: action.fighterId },
        ...(state.confirmed === undefined ? {} : { confirmed: state.confirmed }),
      };
    case 'browse_palette':
      if (state.phase === 'submitting') return state;
      return {
        phase: 'browsing',
        browsing: { ...state.browsing, paletteId: action.paletteId },
        ...(state.confirmed === undefined ? {} : { confirmed: state.confirmed }),
      };
    case 'confirm':
      if (!validSelection(state.browsing)) return state;
      return { phase: 'confirmed', browsing: state.browsing, confirmed: state.browsing };
    case 'submit':
      if (state.confirmed === undefined || state.phase !== 'confirmed') return state;
      return { phase: 'submitting', browsing: state.browsing, confirmed: state.confirmed };
    case 'submit_error':
      if (state.confirmed === undefined)
        return { ...state, phase: 'browsing', error: action.message };
      return { ...state, phase: 'confirmed', error: action.message };
    case 'server_sync':
      if (!validSelection(action.selection)) return state;
      return {
        phase: 'confirmed',
        browsing: { ...action.selection },
        confirmed: { ...action.selection },
      };
    case 'return_to_select': {
      const retained = state.confirmed ?? state.browsing;
      return { phase: 'browsing', browsing: { ...retained }, confirmed: { ...retained } };
    }
  }
}

export function encodeCharacterSelection(selection: FighterSelection): string {
  if (!validSelection(selection)) throw new Error('Cannot persist an invalid fighter selection');
  return JSON.stringify(selection);
}

export function decodeCharacterSelection(raw: string | null): FighterSelection | undefined {
  if (raw === null) return undefined;
  try {
    const candidate = JSON.parse(raw) as Partial<FighterSelection>;
    if (
      candidate.fighterId !== undefined &&
      candidate.paletteId !== undefined &&
      validSelection(candidate as FighterSelection)
    ) {
      return { fighterId: candidate.fighterId, paletteId: candidate.paletteId };
    }
  } catch {
    // A malformed local preference is discarded without affecting room state.
  }
  return undefined;
}

export interface MirrorPresentation {
  readonly mirror: boolean;
  readonly seatMarker: 'solid-chevron' | 'double-bars';
  readonly requestedPaletteId: PaletteId;
}

export class LatestCharacterPreviewRequest {
  private version = 0;

  public begin(): number {
    this.version += 1;
    return this.version;
  }

  public isCurrent(version: number): boolean {
    return version === this.version;
  }

  public invalidate(): void {
    this.version += 1;
  }
}

export function resolveMirrorPresentation(
  own: FighterSelection,
  opponent: FighterSelection | undefined,
  seat: 'amber' | 'cyan',
): MirrorPresentation {
  return {
    mirror:
      opponent !== undefined &&
      own.fighterId === opponent.fighterId &&
      own.paletteId === opponent.paletteId,
    seatMarker: seat === 'amber' ? 'solid-chevron' : 'double-bars',
    requestedPaletteId: own.paletteId,
  };
}
