import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  arenaBoundarySamples,
  fallbackArenaDefinition,
  parseArenaDefinition,
} from '../src/game/arena-definition.js';

const manifest = JSON.parse(
  readFileSync('apps/web/public/assets/arena/broken-meridian/manifest.json', 'utf8'),
) as unknown;

describe('Broken Meridian arena definition', () => {
  it('strictly matches authoritative bounds, spawns, budgets, and safe decoration', () => {
    const arena = parseArenaDefinition(manifest, { halfWidth: 8, halfDepth: 5 });
    expect(arena.arenaId).toBe('broken-meridian');
    expect(arena.bounds).toEqual({ halfWidth: 8, halfDepth: 5 });
    expect(arena.layers.filter((layer) => layer.collision)).toEqual([]);
    expect(arena.budgets.newBinaryBytes).toBe(0);
    expect(arenaBoundarySamples(arena)).toHaveLength(10);
    expect(
      arenaBoundarySamples(arena).every(
        ({ x, z }) =>
          Math.abs(x) <= arena.bounds.halfWidth && Math.abs(z) <= arena.bounds.halfDepth,
      ),
    ).toBe(true);
  });

  it('rejects unknown keys, mismatched authority bounds, and decorative collision', () => {
    expect(() =>
      parseArenaDefinition(
        { ...(manifest as object), unknown: true },
        { halfWidth: 8, halfDepth: 5 },
      ),
    ).toThrow(/root\.keys/u);
    expect(() => parseArenaDefinition(manifest, { halfWidth: 9, halfDepth: 5 })).toThrow(
      /bounds\.halfWidth/u,
    );
    const unsafe = structuredClone(manifest) as { layers: { collision: boolean }[] };
    unsafe.layers[2]!.collision = true;
    expect(() => parseArenaDefinition(unsafe, { halfWidth: 8, halfDepth: 5 })).toThrow(
      /layers\.2\.collision/u,
    );
  });

  it('keeps the full authoritative floor and boundary in fallback', () => {
    const fallback = fallbackArenaDefinition({ halfWidth: 8, halfDepth: 5 });
    expect(fallback.fallback).toEqual({
      id: 'broken-meridian-minimal',
      keepsFloor: true,
      keepsBoundary: true,
      keepsLighting: true,
    });
    expect(fallback.layers.some((layer) => layer.authority === 'gameplay-floor')).toBe(true);
    expect(fallback.layers.some((layer) => layer.authority === 'visible-boundary')).toBe(true);
  });
});
