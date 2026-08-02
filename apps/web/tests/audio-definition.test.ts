import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  audioRoles,
  decodeAudioSettings,
  parseAudioDefinition,
  parseAudioSettings,
} from '../src/audio/audio-definition.js';
import { canonicalPcmBytes, synthesizeCanonicalPcm } from '../src/audio/audio-synthesis.js';

const manifest = JSON.parse(
  readFileSync('apps/web/public/assets/audio/mk006d-audio.json', 'utf8'),
) as unknown;

describe('original deterministic MK-006D audio package', () => {
  it('covers every required role with valid budgets, provenance, and silence fallback', () => {
    const audio = parseAudioDefinition(manifest);
    expect(audio.cues.map((cue) => cue.id).sort()).toEqual([...audioRoles].sort());
    expect(audio.budgets.encodedGitBytes).toBe(0);
    expect(audio.cues.every((cue) => cue.fallback === 'silence')).toBe(true);
    expect(audio.cues.find((cue) => cue.id === 'arena.ambient')).toMatchObject({
      bus: 'music',
      loop: false,
      gain: 0,
      recipe: { noiseMix: 0 },
    });
    expect(audio.cues.reduce((total, cue) => total + cue.decodedBytes, 0)).toBeLessThanOrEqual(
      audio.budgets.maxDecodedBytes,
    );
  });

  it('renders byte-stable canonical mono PCM for every recipe', () => {
    const audio = parseAudioDefinition(manifest);
    for (const cue of audio.cues) {
      const pcm = synthesizeCanonicalPcm(cue);
      expect(pcm).toHaveLength(cue.frames);
      expect(canonicalPcmBytes(pcm)).toHaveLength(cue.decodedBytes);
      expect(createHash('sha256').update(canonicalPcmBytes(pcm)).digest('hex')).toBe(
        cue.canonicalPcmSha256,
      );
    }
  });

  it('clamps malformed stored volume and defaults invalid serialized settings', () => {
    expect(parseAudioSettings({ master: 2, music: -1, sfx: 0.55, muted: true })).toEqual({
      master: 1,
      music: 0,
      sfx: 0.55,
      muted: true,
    });
    expect(decodeAudioSettings('{broken')).toEqual({
      master: 0.72,
      music: 0.34,
      sfx: 0.78,
      muted: false,
    });
  });

  it('rejects unknown manifest keys and invalid runtime byte declarations', () => {
    expect(() => parseAudioDefinition({ ...(manifest as object), remoteUrl: 'https://x' })).toThrow(
      /root\.keys/u,
    );
    const invalid = structuredClone(manifest) as { cues: { decodedBytes: number }[] };
    invalid.cues[0]!.decodedBytes += 2;
    expect(() => parseAudioDefinition(invalid)).toThrow(/decodedBytes/u);
  });
});
