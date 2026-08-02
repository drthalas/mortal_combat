import { describe, expect, it } from 'vitest';

import {
  characterSelectReducer,
  decodeCharacterSelection,
  encodeCharacterSelection,
  initialCharacterSelectState,
  LatestCharacterPreviewRequest,
  resolveMirrorPresentation,
} from '../src/game/character-select.js';

describe('character select state machine', () => {
  it('browses without mutating confirmation, confirms, submits, and recovers from error', () => {
    let state = initialCharacterSelectState();
    state = characterSelectReducer(state, { type: 'browse_fighter', fighterId: 'aster-rime' });
    state = characterSelectReducer(state, { type: 'browse_palette', paletteId: 'alternate' });
    expect(state.phase).toBe('browsing');
    expect(state.confirmed).toBeUndefined();
    state = characterSelectReducer(state, { type: 'confirm' });
    expect(state.confirmed).toEqual({ fighterId: 'aster-rime', paletteId: 'alternate' });
    state = characterSelectReducer(state, { type: 'submit' });
    expect(state.phase).toBe('submitting');
    state = characterSelectReducer(state, { type: 'submit_error', message: 'Room closed' });
    expect(state.phase).toBe('confirmed');
    expect(state.error).toBe('Room closed');
  });

  it('accepts authoritative sync and retains selection on return', () => {
    let state = initialCharacterSelectState();
    state = characterSelectReducer(state, {
      type: 'server_sync',
      selection: { fighterId: 'sena-gale', paletteId: 'primary' },
    });
    state = characterSelectReducer(state, { type: 'return_to_select' });
    expect(state).toMatchObject({
      phase: 'browsing',
      browsing: { fighterId: 'sena-gale', paletteId: 'primary' },
      confirmed: { fighterId: 'sena-gale', paletteId: 'primary' },
    });
  });

  it('persists only strict stable IDs', () => {
    const selection = { fighterId: 'orun-coil', paletteId: 'alternate' } as const;
    expect(decodeCharacterSelection(encodeCharacterSelection(selection))).toEqual(selection);
    expect(
      decodeCharacterSelection('{"fighterId":"unknown","paletteId":"primary"}'),
    ).toBeUndefined();
    expect(decodeCharacterSelection('not-json')).toBeUndefined();
  });

  it('supports identical mirror choices without silently changing the palette', () => {
    const selection = { fighterId: 'kestrel-vale', paletteId: 'primary' } as const;
    expect(resolveMirrorPresentation(selection, selection, 'amber')).toEqual({
      mirror: true,
      seatMarker: 'solid-chevron',
      requestedPaletteId: 'primary',
    });
    expect(resolveMirrorPresentation(selection, selection, 'cyan')).toEqual({
      mirror: true,
      seatMarker: 'double-bars',
      requestedPaletteId: 'primary',
    });
  });

  it('accepts only the newest asynchronous preview result during rapid browsing', () => {
    const requests = new LatestCharacterPreviewRequest();
    const first = requests.begin();
    const second = requests.begin();
    expect(requests.isCurrent(first)).toBe(false);
    expect(requests.isCurrent(second)).toBe(true);
    requests.invalidate();
    expect(requests.isCurrent(second)).toBe(false);
  });
});
