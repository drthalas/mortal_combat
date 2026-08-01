import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  fighterSemantics,
  parseFighterAssetManifest,
  ROSTER_FIGHTER_MANIFEST_URL,
} from '../src/game/fighter-definition.js';

function manifest(): Record<string, unknown> {
  return JSON.parse(
    readFileSync(
      new URL('../public/assets/fighters/kestrel-vale/manifest.json', import.meta.url),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

describe('roster fighter runtime manifest', () => {
  it('accepts the exact Kestrel Vale contract and freezes its same-origin GLB', () => {
    const parsed = parseFighterAssetManifest(manifest());
    expect(ROSTER_FIGHTER_MANIFEST_URL).toBe('/assets/fighters/kestrel-vale/manifest.json');
    expect(parsed).toMatchObject({
      schemaVersion: 2,
      assetId: 'kestrel-vale',
      assetVersion: '1.0.0',
      pipelineVersion: 'mk006b-blender-1',
      displayName: 'Kestrel Vale',
      glb: { url: '/assets/fighters/kestrel-vale/kestrel-vale.glb' },
      coordinateSystem: { heightMeters: 1.9590001106262207, rootMotion: 'none' },
      skeleton: { rootBone: 'KV_root', deformBones: 38, maxInfluences: 2 },
      presentation: {
        maxHitStopMs: 70,
        maxCameraShakeMeters: 0.08,
        maxCameraShakeMs: 90,
        effectLifetimeMs: 180,
      },
    });
    expect(Object.keys(parsed.clips).sort()).toEqual([...fighterSemantics].sort());
    expect(new Set(Object.values(parsed.clips).map((clip) => clip.action)).size).toBe(17);
  });

  it('requires value-separated palettes plus distinct non-color markers on one asset', () => {
    const parsed = parseFighterAssetManifest(manifest());
    expect(parsed.variants.amber.marker).toBe('solid-chevron');
    expect(parsed.variants.cyan.marker).toBe('double-bars');
    expect(parsed.variants.amber.secondary).not.toEqual(parsed.variants.cyan.secondary);
    expect(parsed.glb.url).toBe('/assets/fighters/kestrel-vale/kestrel-vale.glb');
  });

  it('rejects remote paths, unknown keys, budget overflow, invalid markers, and unsafe presentation bounds', () => {
    const external = manifest();
    (external.glb as Record<string, unknown>).url = 'https://example.invalid/fighter.glb';
    expect(() => parseFighterAssetManifest(external)).toThrow(/glb\.url/u);

    const unknown = manifest();
    unknown.unreviewedField = true;
    expect(() => parseFighterAssetManifest(unknown)).toThrow(/root\.unreviewedField/u);

    const geometry = manifest();
    (geometry.geometry as Record<string, unknown>).triangles = 20_001;
    expect(() => parseFighterAssetManifest(geometry)).toThrow(/geometry\.triangles/u);

    const marker = manifest();
    ((marker.variants as Record<string, unknown>).cyan as Record<string, unknown>).marker =
      'solid-chevron';
    expect(() => parseFighterAssetManifest(marker)).toThrow(/variants\.cyan\.marker/u);

    const shake = manifest();
    (shake.presentation as Record<string, unknown>).maxCameraShakeMeters = 0.081;
    expect(() => parseFighterAssetManifest(shake)).toThrow(/presentation\.maxCameraShakeMeters/u);
  });

  it('rejects missing directional/terminal semantics and root drift', () => {
    const missing = manifest();
    delete (missing.clips as Record<string, unknown>).victory;
    expect(() => parseFighterAssetManifest(missing)).toThrow(/missing clip victory/u);

    const drift = manifest();
    ((drift.clips as Record<string, unknown>).heavy as Record<string, unknown>)[
      'rootTranslationMeters'
    ] = 0.006;
    expect(() => parseFighterAssetManifest(drift)).toThrow(/heavy\.rootTranslationMeters/u);
  });
});
