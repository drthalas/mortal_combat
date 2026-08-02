import { defaultGameConfig } from '@mk/game-config';
import { describe, expect, it } from 'vitest';

import {
  decodeAudioSettings,
  defaultAudioSettings,
  parseAudioSettings,
} from '../src/audio/audio-definition.js';

describe('MK-006D presentation settings', () => {
  it('retains the accepted camera sensitivity baseline and bounded slider', () => {
    expect(defaultGameConfig.camera).toMatchObject({
      sensitivity: 0.85,
      minSensitivity: 0.25,
      maxSensitivity: 2,
      sensitivityStep: 0.05,
    });
  });

  it('clamps every audio bus and restores safe defaults for malformed storage', () => {
    expect(parseAudioSettings({ master: -5, music: 0.4, sfx: 8, muted: true })).toEqual({
      master: 0,
      music: 0.4,
      sfx: 1,
      muted: true,
    });
    expect(decodeAudioSettings('{not-json')).toEqual(defaultAudioSettings);
    expect(
      decodeAudioSettings(JSON.stringify({ master: 0.2, music: 0.3, sfx: 0.4, muted: false })),
    ).toEqual({ master: 0.2, music: 0.3, sfx: 0.4, muted: false });
  });
});
