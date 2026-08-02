export const ARENA_MANIFEST_URL = '/assets/arena/broken-meridian/manifest.json';

export interface ArenaDefinition {
  readonly schemaVersion: 'mk006d-arena-v1';
  readonly arenaId: 'broken-meridian';
  readonly version: string;
  readonly bounds: { readonly halfWidth: number; readonly halfDepth: number };
  readonly visibleBoundary: { readonly insetMeters: 0; readonly heightMeters: number };
  readonly spawns: readonly [
    { readonly slot: 'amber'; readonly x: number; readonly z: number },
    { readonly slot: 'cyan'; readonly x: number; readonly z: number },
  ];
  readonly cameraSafeRegion: {
    readonly halfWidth: number;
    readonly halfDepth: number;
    readonly minimumHeight: number;
  };
  readonly layers: readonly {
    readonly id: string;
    readonly authority: 'gameplay-floor' | 'visible-boundary' | 'decorative';
    readonly collision: boolean;
  }[];
  readonly lighting: {
    readonly hemisphericIntensity: number;
    readonly directionalIntensity: number;
    readonly environmentIntensity: number;
  };
  readonly materials: readonly {
    readonly id: string;
    readonly role: 'floor' | 'boundary' | 'landmark' | 'background' | 'atmosphere';
  }[];
  readonly obstructionTags: readonly string[];
  readonly fallback: {
    readonly id: 'broken-meridian-minimal';
    readonly keepsFloor: true;
    readonly keepsBoundary: true;
    readonly keepsLighting: true;
  };
  readonly budgets: {
    readonly maxMeshes: number;
    readonly maxMaterials: number;
    readonly maxDrawCalls: number;
    readonly maxTriangles: number;
    readonly maxEstimatedGpuBytes: number;
    readonly newBinaryBytes: 0;
  };
  readonly provenancePath: string;
}

function invariant(condition: boolean, label: string): asserts condition {
  if (!condition) throw new Error(`Invalid MK-006D arena manifest: ${label}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function exactKeys(value: Record<string, unknown>, keys: readonly string[], label: string): void {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  invariant(
    actual.length === expected.length && actual.every((key, index) => key === expected[index]),
    `${label}.keys`,
  );
}

function finite(value: unknown, minimum: number, maximum: number, label: string): number {
  invariant(
    typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum,
    label,
  );
  return value;
}

function safePath(value: unknown, label: string): asserts value is string {
  invariant(
    typeof value === 'string' &&
      value.length > 0 &&
      !value.startsWith('/') &&
      !value.includes('\\') &&
      !value.split('/').includes('..') &&
      !value.includes('://'),
    label,
  );
}

export function parseArenaDefinition(
  value: unknown,
  expectedBounds: { readonly halfWidth: number; readonly halfDepth: number },
): ArenaDefinition {
  invariant(isRecord(value), 'root');
  exactKeys(
    value,
    [
      'schemaVersion',
      'arenaId',
      'version',
      'bounds',
      'visibleBoundary',
      'spawns',
      'cameraSafeRegion',
      'layers',
      'lighting',
      'materials',
      'obstructionTags',
      'fallback',
      'budgets',
      'provenancePath',
    ],
    'root',
  );
  invariant(value.schemaVersion === 'mk006d-arena-v1', 'schemaVersion');
  invariant(value.arenaId === 'broken-meridian', 'arenaId');
  invariant(typeof value.version === 'string' && value.version.length >= 3, 'version');

  invariant(isRecord(value.bounds), 'bounds');
  exactKeys(value.bounds, ['halfWidth', 'halfDepth'], 'bounds');
  invariant(value.bounds.halfWidth === expectedBounds.halfWidth, 'bounds.halfWidth');
  invariant(value.bounds.halfDepth === expectedBounds.halfDepth, 'bounds.halfDepth');

  invariant(isRecord(value.visibleBoundary), 'visibleBoundary');
  exactKeys(value.visibleBoundary, ['insetMeters', 'heightMeters'], 'visibleBoundary');
  invariant(value.visibleBoundary.insetMeters === 0, 'visibleBoundary.insetMeters');
  finite(value.visibleBoundary.heightMeters, 0.05, 0.5, 'visibleBoundary.heightMeters');

  invariant(Array.isArray(value.spawns) && value.spawns.length === 2, 'spawns');
  const spawnSlots = new Set<string>();
  for (const [index, spawn] of value.spawns.entries()) {
    invariant(isRecord(spawn), `spawns.${index}`);
    exactKeys(spawn, ['slot', 'x', 'z'], `spawns.${index}`);
    invariant(spawn.slot === 'amber' || spawn.slot === 'cyan', `spawns.${index}.slot`);
    spawnSlots.add(spawn.slot);
    const x = finite(
      spawn.x,
      -expectedBounds.halfWidth,
      expectedBounds.halfWidth,
      `spawns.${index}.x`,
    );
    const z = finite(
      spawn.z,
      -expectedBounds.halfDepth,
      expectedBounds.halfDepth,
      `spawns.${index}.z`,
    );
    invariant(
      Math.abs(x) < expectedBounds.halfWidth && Math.abs(z) < expectedBounds.halfDepth,
      `spawns.${index}.inside`,
    );
  }
  invariant(spawnSlots.size === 2, 'spawns.slots');

  invariant(isRecord(value.cameraSafeRegion), 'cameraSafeRegion');
  exactKeys(
    value.cameraSafeRegion,
    ['halfWidth', 'halfDepth', 'minimumHeight'],
    'cameraSafeRegion',
  );
  finite(
    value.cameraSafeRegion.halfWidth,
    expectedBounds.halfWidth,
    expectedBounds.halfWidth + 20,
    'cameraSafeRegion.halfWidth',
  );
  finite(
    value.cameraSafeRegion.halfDepth,
    expectedBounds.halfDepth,
    expectedBounds.halfDepth + 20,
    'cameraSafeRegion.halfDepth',
  );
  finite(value.cameraSafeRegion.minimumHeight, 2, 20, 'cameraSafeRegion.minimumHeight');

  invariant(Array.isArray(value.layers) && value.layers.length >= 3, 'layers');
  const authorityKinds = new Set<string>();
  for (const [index, layer] of value.layers.entries()) {
    invariant(isRecord(layer), `layers.${index}`);
    exactKeys(layer, ['id', 'authority', 'collision'], `layers.${index}`);
    invariant(typeof layer.id === 'string' && layer.id.length > 0, `layers.${index}.id`);
    invariant(
      ['gameplay-floor', 'visible-boundary', 'decorative'].includes(String(layer.authority)),
      `layers.${index}.authority`,
    );
    invariant(typeof layer.collision === 'boolean', `layers.${index}.collision`);
    invariant(layer.collision === false, `layers.${index}.collision`);
    authorityKinds.add(String(layer.authority));
  }
  invariant(
    authorityKinds.has('gameplay-floor') && authorityKinds.has('visible-boundary'),
    'layers.required',
  );

  invariant(isRecord(value.lighting), 'lighting');
  exactKeys(
    value.lighting,
    ['hemisphericIntensity', 'directionalIntensity', 'environmentIntensity'],
    'lighting',
  );
  finite(value.lighting.hemisphericIntensity, 0.1, 2, 'lighting.hemisphericIntensity');
  finite(value.lighting.directionalIntensity, 0.1, 3, 'lighting.directionalIntensity');
  finite(value.lighting.environmentIntensity, 0, 1, 'lighting.environmentIntensity');

  invariant(Array.isArray(value.materials) && value.materials.length >= 4, 'materials');
  for (const [index, material] of value.materials.entries()) {
    invariant(isRecord(material), `materials.${index}`);
    exactKeys(material, ['id', 'role'], `materials.${index}`);
    invariant(typeof material.id === 'string' && material.id.length > 0, `materials.${index}.id`);
    invariant(
      ['floor', 'boundary', 'landmark', 'background', 'atmosphere'].includes(String(material.role)),
      `materials.${index}.role`,
    );
  }
  invariant(Array.isArray(value.obstructionTags), 'obstructionTags');
  invariant(
    value.obstructionTags.every((tag) => typeof tag === 'string'),
    'obstructionTags.values',
  );

  invariant(isRecord(value.fallback), 'fallback');
  exactKeys(value.fallback, ['id', 'keepsFloor', 'keepsBoundary', 'keepsLighting'], 'fallback');
  invariant(value.fallback.id === 'broken-meridian-minimal', 'fallback.id');
  invariant(
    value.fallback.keepsFloor === true &&
      value.fallback.keepsBoundary === true &&
      value.fallback.keepsLighting === true,
    'fallback.required',
  );

  invariant(isRecord(value.budgets), 'budgets');
  exactKeys(
    value.budgets,
    [
      'maxMeshes',
      'maxMaterials',
      'maxDrawCalls',
      'maxTriangles',
      'maxEstimatedGpuBytes',
      'newBinaryBytes',
    ],
    'budgets',
  );
  finite(value.budgets.maxMeshes, 1, 80, 'budgets.maxMeshes');
  finite(value.budgets.maxMaterials, 1, 16, 'budgets.maxMaterials');
  finite(value.budgets.maxDrawCalls, 1, 100, 'budgets.maxDrawCalls');
  finite(value.budgets.maxTriangles, 1, 150_000, 'budgets.maxTriangles');
  finite(value.budgets.maxEstimatedGpuBytes, 1, 32 * 1024 * 1024, 'budgets.maxEstimatedGpuBytes');
  invariant(value.budgets.newBinaryBytes === 0, 'budgets.newBinaryBytes');
  safePath(value.provenancePath, 'provenancePath');
  return value as unknown as ArenaDefinition;
}

export async function loadArenaDefinition(
  expectedBounds: { readonly halfWidth: number; readonly halfDepth: number },
  fetcher: typeof fetch = fetch,
): Promise<ArenaDefinition> {
  const response = await fetcher(ARENA_MANIFEST_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Arena manifest request failed: ${response.status}`);
  return parseArenaDefinition(await response.json(), expectedBounds);
}

export function fallbackArenaDefinition(bounds: {
  readonly halfWidth: number;
  readonly halfDepth: number;
}): ArenaDefinition {
  return {
    schemaVersion: 'mk006d-arena-v1',
    arenaId: 'broken-meridian',
    version: 'broken-meridian-fallback-1',
    bounds,
    visibleBoundary: { insetMeters: 0, heightMeters: 0.16 },
    spawns: [
      { slot: 'amber', x: -Math.min(3.2, bounds.halfWidth / 2), z: 0 },
      { slot: 'cyan', x: Math.min(3.2, bounds.halfWidth / 2), z: 0 },
    ],
    cameraSafeRegion: {
      halfWidth: bounds.halfWidth + 7,
      halfDepth: bounds.halfDepth + 8,
      minimumHeight: 8,
    },
    layers: [
      { id: 'combat-floor', authority: 'gameplay-floor', collision: false },
      { id: 'meridian-boundary', authority: 'visible-boundary', collision: false },
      { id: 'neutral-background', authority: 'decorative', collision: false },
    ],
    lighting: {
      hemisphericIntensity: 0.72,
      directionalIntensity: 0.82,
      environmentIntensity: 0.18,
    },
    materials: [
      { id: 'basalt-floor', role: 'floor' },
      { id: 'meridian-inlay', role: 'boundary' },
      { id: 'neutral-landmark', role: 'landmark' },
      { id: 'storm-slate', role: 'background' },
    ],
    obstructionTags: [],
    fallback: {
      id: 'broken-meridian-minimal',
      keepsFloor: true,
      keepsBoundary: true,
      keepsLighting: true,
    },
    budgets: {
      maxMeshes: 80,
      maxMaterials: 16,
      maxDrawCalls: 100,
      maxTriangles: 150_000,
      maxEstimatedGpuBytes: 32 * 1024 * 1024,
      newBinaryBytes: 0,
    },
    provenancePath: 'assets/arena/broken-meridian/provenance.json',
  };
}

export function arenaBoundarySamples(definition: ArenaDefinition): readonly {
  readonly x: number;
  readonly z: number;
}[] {
  const { halfWidth: x, halfDepth: z } = definition.bounds;
  return [
    { x: -x, z: -z },
    { x: 0, z: -z },
    { x, z: -z },
    { x, z: 0 },
    { x, z },
    { x: 0, z },
    { x: -x, z },
    { x: -x, z: 0 },
    ...definition.spawns.map((spawn) => ({ x: spawn.x, z: spawn.z })),
  ];
}
