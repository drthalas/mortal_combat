import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { parseFighterAssetManifest } from '../src/game/fighter-definition.js';

function manifest(): Record<string, unknown> {
  return JSON.parse(
    readFileSync(
      new URL('../public/assets/fighters/prototype-vanguard/manifest.json', import.meta.url),
      'utf8',
    ),
  ) as Record<string, unknown>;
}

describe('prototype fighter runtime manifest', () => {
  it('accepts the retained manifest and freezes the safe same-origin GLB path', () => {
    expect(parseFighterAssetManifest(manifest())).toMatchObject({
      schemaVersion: 1,
      assetId: 'prototype-vanguard',
      assetVersion: '1.0.0',
      pipelineVersion: 'mk006a-blender-1',
      glb: { url: '/assets/fighters/prototype-vanguard/prototype-vanguard.glb' },
      coordinateSystem: { rootMotion: 'none' },
    });
  });

  it('rejects an external URL, an unknown schema/key, and an over-budget geometry claim', () => {
    const external = manifest();
    (external.glb as Record<string, unknown>).url = 'https://example.invalid/fighter.glb';
    expect(() => parseFighterAssetManifest(external)).toThrow(/glb\.url/u);

    const schema = manifest();
    schema.schemaVersion = 2;
    expect(() => parseFighterAssetManifest(schema)).toThrow(/schemaVersion/u);

    const unknown = manifest();
    unknown.unreviewedField = true;
    expect(() => parseFighterAssetManifest(unknown)).toThrow(/root\.unreviewedField/u);

    const geometry = manifest();
    (geometry.geometry as Record<string, unknown>).triangles = 12_001;
    expect(() => parseFighterAssetManifest(geometry)).toThrow(/geometry\.triangles/u);
  });
});
