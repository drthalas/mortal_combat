import { describe, expect, it, vi } from 'vitest';

import {
  FighterAssetCache,
  paletteColorForMaterial,
  type FighterAssetAdapter,
} from '../src/game/fighter-asset-loader.js';
import type { FighterPaletteVariant } from '../src/game/fighter-definition.js';

interface FakeContainer {
  disposed: boolean;
}

interface FakeInstance {
  id: string;
  disposed: boolean;
}

function adapter(overrides: Partial<FighterAssetAdapter<FakeContainer, FakeInstance>> = {}) {
  let nextId = 0;
  const implementation: FighterAssetAdapter<FakeContainer, FakeInstance> = {
    load: vi.fn(async () => ({ disposed: false })),
    validate: vi.fn(() => undefined),
    instantiate: vi.fn(() => ({ id: String(++nextId), disposed: false })),
    disposeInstance: vi.fn((instance) => {
      instance.disposed = true;
    }),
    disposeContainer: vi.fn((container) => {
      container.disposed = true;
    }),
    ...overrides,
  };
  return implementation;
}

describe('FighterAssetCache', () => {
  it('deduplicates one full load while creating independent instances', async () => {
    const fakeAdapter = adapter();
    const cache = new FighterAssetCache(fakeAdapter);

    const [first, second] = await Promise.all([
      cache.instantiate('/fighter.glb', 'amber'),
      cache.instantiate('/fighter.glb', 'cyan'),
    ]);

    expect(fakeAdapter.load).toHaveBeenCalledTimes(1);
    expect(fakeAdapter.validate).toHaveBeenCalledTimes(1);
    expect(fakeAdapter.instantiate).toHaveBeenCalledTimes(2);
    expect(first.status).toBe('ready');
    expect(second.status).toBe('ready');
    expect(first.instance).not.toBe(second.instance);
    expect(cache.loadCount).toBe(1);
  });

  it('returns a safe fallback result when loading fails without leaking the source error', async () => {
    const fakeAdapter = adapter({
      load: vi.fn(async () => {
        throw new Error('/Users/private/path should not leak');
      }),
    });
    const cache = new FighterAssetCache(fakeAdapter);

    await expect(cache.instantiate('/missing.glb', 'amber')).resolves.toEqual({
      status: 'fallback',
      error: { kind: 'load', message: 'Fighter asset could not be loaded.' },
    });
  });

  it('rejects a missing runtime inventory and disposes the invalid container once', async () => {
    const fakeAdapter = adapter({
      validate: vi.fn(() => {
        throw new Error('KV_hit_left is missing');
      }),
    });
    const cache = new FighterAssetCache(fakeAdapter);

    await expect(cache.instantiate('/fighter.glb', 'amber')).resolves.toEqual({
      status: 'fallback',
      error: { kind: 'inventory', message: 'Fighter asset inventory is invalid.' },
    });
    expect(fakeAdapter.instantiate).not.toHaveBeenCalled();
    expect(fakeAdapter.disposeContainer).toHaveBeenCalledTimes(1);
  });

  it('disposes a late instance and container exactly once after scene teardown', async () => {
    let resolveLoad: ((container: FakeContainer) => void) | undefined;
    const fakeAdapter = adapter({
      load: vi.fn(
        () =>
          new Promise<FakeContainer>((resolve) => {
            resolveLoad = resolve;
          }),
      ),
    });
    const cache = new FighterAssetCache(fakeAdapter);
    const pending = cache.instantiate('/fighter.glb', 'amber');
    cache.dispose();
    resolveLoad?.({ disposed: false });

    await expect(pending).resolves.toEqual({
      status: 'fallback',
      error: { kind: 'disposed', message: 'Fighter asset request was cancelled.' },
    });
    expect(fakeAdapter.instantiate).not.toHaveBeenCalled();
    expect(fakeAdapter.disposeContainer).toHaveBeenCalledTimes(1);
  });

  it('maps every editable surface to an instance-local palette channel', () => {
    const variant = {
      base: [0.1, 0.2, 0.3],
      secondary: [0.4, 0.5, 0.6],
      accent: [0.7, 0.8, 0.9],
      metal: [0.2, 0.3, 0.4],
      marker: 'solid-chevron',
      valueClass: 'light-mantle',
    } as const satisfies FighterPaletteVariant;

    expect(paletteColorForMaterial('KV_MAT_Skin-amber', variant)).toEqual(variant.base);
    expect(paletteColorForMaterial('KV_MAT_Cloth-amber', variant)).toEqual(variant.secondary);
    expect(paletteColorForMaterial('KV_MAT_Metal-amber', variant)).toEqual(variant.metal);
    expect(paletteColorForMaterial('KV_MAT_Accent-amber', variant)).toEqual(variant.accent);
    expect(paletteColorForMaterial('unrelated', variant)).toBeUndefined();
  });
});
