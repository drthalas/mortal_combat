import { useEffect, useRef, useState, type Dispatch } from 'react';

import type { PaletteId } from '@mk/protocol';
import type { AudioCueId } from '../audio/audio-definition.js';

import type {
  CharacterPreviewScene,
  CharacterPreviewStatus,
} from '../game/character-preview-scene.js';
import {
  LatestCharacterPreviewRequest,
  type CharacterSelectAction,
  type CharacterSelectState,
} from '../game/character-select.js';
import type { RosterManifest } from '../game/roster-definition.js';

interface CharacterSelectViewProps {
  readonly roster: RosterManifest;
  readonly state: CharacterSelectState;
  readonly dispatch: Dispatch<CharacterSelectAction>;
  readonly onContinue: () => void;
  readonly onAudioCue: (cueId: AudioCueId) => void;
}

export function CharacterSelectView({
  roster,
  state,
  dispatch,
  onContinue,
  onAudioCue,
}: CharacterSelectViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<CharacterPreviewScene | undefined>(undefined);
  const previewRequestRef = useRef(new LatestCharacterPreviewRequest());
  const browsingRef = useRef(state.browsing);
  const [previewStatus, setPreviewStatus] = useState<CharacterPreviewStatus>('loading');
  const selected = roster.fighters.find(
    (fighter) => fighter.fighterId === state.browsing.fighterId,
  )!;
  browsingRef.current = state.browsing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    let disposed = false;
    void import('../game/character-preview-scene.js')
      .then(({ CharacterPreviewScene }) => CharacterPreviewScene.create(canvas))
      .then((preview) => {
        if (disposed) {
          preview.dispose();
          return;
        }
        previewRef.current = preview;
        const request = previewRequestRef.current.begin();
        setPreviewStatus('loading');
        return preview.show(browsingRef.current).then((status) => {
          if (!disposed && previewRequestRef.current.isCurrent(request)) {
            setPreviewStatus(status);
          }
        });
      })
      .catch(() => setPreviewStatus('fallback'));
    const resize = (): void => previewRef.current?.resize();
    window.addEventListener('resize', resize);
    return () => {
      disposed = true;
      previewRequestRef.current.invalidate();
      window.removeEventListener('resize', resize);
      previewRef.current?.dispose();
      previewRef.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (previewRef.current === undefined) return;
    const request = previewRequestRef.current.begin();
    setPreviewStatus('loading');
    void previewRef.current.show(state.browsing).then((status) => {
      if (previewRequestRef.current.isCurrent(request)) setPreviewStatus(status);
    });
  }, [state.browsing.fighterId, state.browsing.paletteId]);

  const choosePalette = (paletteId: PaletteId): void => {
    onAudioCue('ui.navigate');
    dispatch({ type: 'browse_palette', paletteId });
  };
  const currentConfirmed =
    state.confirmed?.fighterId === state.browsing.fighterId &&
    state.confirmed.paletteId === state.browsing.paletteId;

  return (
    <section className="character-select" aria-label="Выбор бойца">
      <header className="select-heading">
        <div>
          <span className="eyebrow">MK-006D · LOCAL MVP ROSTER</span>
          <h2>Выберите бойца</h2>
        </div>
        <span className={`selection-state selection-${state.phase}`}>
          {currentConfirmed ? 'LOCKED IN' : 'BROWSING'}
        </span>
      </header>

      <div className="fighter-grid" role="list">
        {roster.fighters.map((fighter, index) => (
          <button
            type="button"
            role="listitem"
            key={fighter.fighterId}
            className={`fighter-card ${fighter.fighterId === selected.fighterId ? 'selected' : ''}`}
            aria-pressed={fighter.fighterId === selected.fighterId}
            onClick={() => {
              onAudioCue('ui.navigate');
              dispatch({ type: 'browse_fighter', fighterId: fighter.fighterId });
            }}
          >
            <span className="fighter-index">0{index + 1}</span>
            <strong>{fighter.displayName}</strong>
            <small>{fighter.archetypeLabel}</small>
            <i className={`fighter-glyph glyph-${fighter.archetype}`} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="select-detail">
        <div className="preview-frame">
          <canvas ref={canvasRef} aria-label={`3D preview: ${selected.displayName}`} />
          <span className={`preview-status preview-${previewStatus}`}>{previewStatus}</span>
        </div>
        <article className="fighter-copy">
          <span className="eyebrow">{selected.archetypeLabel}</span>
          <h3>{selected.displayName}</h3>
          <p>{selected.biography}</p>
          <dl>
            <div>
              <dt>Profile</dt>
              <dd>{selected.profileId}</dd>
            </div>
            <div>
              <dt>Silhouette</dt>
              <dd>{selected.silhouetteModule}</dd>
            </div>
          </dl>
          <div className="palette-selector" aria-label="Palette variant">
            {(['primary', 'alternate'] as const).map((paletteId) => {
              const palette = selected.palettes[paletteId];
              return (
                <button
                  type="button"
                  key={paletteId}
                  className={state.browsing.paletteId === paletteId ? 'selected' : ''}
                  aria-pressed={state.browsing.paletteId === paletteId}
                  onClick={() => choosePalette(paletteId)}
                >
                  <i
                    style={{
                      background: `linear-gradient(135deg, rgb(${palette.secondary.map((value) => Math.round(value * 255)).join(' ')}), rgb(${palette.accent.map((value) => Math.round(value * 255)).join(' ')}))`,
                    }}
                  />
                  <span>
                    <strong>{palette.label}</strong>
                    <small>{paletteId}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </div>

      <footer className="select-actions">
        <span>4 original fighters · 2 variants each · shared original rig</span>
        <div>
          <button
            type="button"
            onClick={() => {
              onAudioCue('ui.confirm');
              dispatch({ type: 'confirm' });
            }}
          >
            {currentConfirmed ? 'Выбор подтверждён' : 'Подтвердить бойца'}
          </button>
          <button
            type="button"
            className="secondary"
            disabled={!currentConfirmed}
            onClick={() => {
              onAudioCue('ui.confirm');
              onContinue();
            }}
          >
            К комнатам
          </button>
        </div>
      </footer>
      {state.error !== undefined && <aside className="error-banner">{state.error}</aside>}
    </section>
  );
}
