import { NullEngine } from '@babylonjs/core/Engines/nullEngine';
import { Scene } from '@babylonjs/core/scene';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { buildBrokenMeridianArena } from '../src/game/arena-builder.js';
import { fallbackArenaDefinition, parseArenaDefinition } from '../src/game/arena-definition.js';

const manifest = JSON.parse(
  readFileSync('apps/web/public/assets/arena/broken-meridian/manifest.json', 'utf8'),
) as unknown;

describe('Broken Meridian procedural builder', () => {
  it('builds and disposes a bounded non-colliding production scene', () => {
    const engine = new NullEngine();
    const scene = new Scene(engine);
    const definition = parseArenaDefinition(manifest, { halfWidth: 8, halfDepth: 5 });
    const arena = buildBrokenMeridianArena(scene, definition);
    expect(arena.telemetry.status).toBe('ready');
    expect(arena.telemetry.meshCount).toBeGreaterThan(20);
    expect(arena.telemetry.meshCount).toBeLessThanOrEqual(definition.budgets.maxMeshes);
    expect(arena.telemetry.approximateTriangles).toBeLessThanOrEqual(
      definition.budgets.maxTriangles,
    );
    expect(arena.telemetry.boundaryMismatchCount).toBe(0);
    expect(arena.telemetry.decorativeCollisionCount).toBe(0);
    expect(
      scene.meshes.every((mesh) => mesh.checkCollisions === false && mesh.isPickable === false),
    ).toBe(true);
    arena.dispose();
    expect(scene.meshes).toHaveLength(0);
    scene.dispose();
    engine.dispose();
  });

  it('provides a coherent low-cost fallback with an actionable diagnostic', () => {
    const engine = new NullEngine();
    const scene = new Scene(engine);
    const arena = buildBrokenMeridianArena(
      scene,
      fallbackArenaDefinition({ halfWidth: 8, halfDepth: 5 }),
      'fallback',
      'manifest unavailable',
    );
    expect(arena.telemetry.status).toBe('fallback');
    expect(arena.telemetry.fallbackReason).toBe('manifest unavailable');
    expect(scene.getMeshByName('broken-meridian-floor')).toBeDefined();
    expect(scene.getMeshByName('broken-meridian-boundary-north')).toBeDefined();
    expect(arena.telemetry.meshCount).toBeLessThan(12);
    arena.dispose();
    scene.dispose();
    engine.dispose();
  });
});
