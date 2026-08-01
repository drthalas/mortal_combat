export const PROTOTYPE_FIGHTER_MANIFEST_URL = '/assets/fighters/prototype-vanguard/manifest.json';

export const fighterSemantics = [
  'idle',
  'forward',
  'backward',
  'strafeLeft',
  'strafeRight',
  'turn',
  'light',
  'heavy',
  'block',
  'blockedHit',
  'hit',
  'knockout',
  'reset',
] as const;

export type FighterSemantic = (typeof fighterSemantics)[number];
export type FighterVariant = 'amber' | 'cyan';

export interface FighterClipDefinition {
  readonly action: string;
  readonly blendInSeconds: number;
  readonly durationSeconds: number;
  readonly loop: boolean;
  readonly rootMotion: 'none';
}

export interface FighterAssetManifest {
  readonly schemaVersion: 1;
  readonly assetId: 'prototype-vanguard';
  readonly assetVersion: string;
  readonly pipelineVersion: 'mk006a-blender-1';
  readonly glb: {
    readonly url: string;
    readonly bytes: number;
    readonly sha256: string;
  };
  readonly coordinateSystem: {
    readonly unit: 'meter';
    readonly up: '+Y';
    readonly forward: '+Z';
    readonly rootMotion: 'none';
    readonly pivot: 'ground-between-feet';
    readonly heightMeters: number;
  };
  readonly geometry: {
    readonly meshes: number;
    readonly primitives: number;
    readonly materialSlots: number;
    readonly vertices: number;
    readonly triangles: number;
  };
  readonly skeleton: {
    readonly armatureName: string;
    readonly skinName: string;
    readonly rootBone: string;
    readonly bones: readonly string[];
    readonly deformBones: number;
    readonly maxInfluences: number;
  };
  readonly clips: Readonly<Record<FighterSemantic, FighterClipDefinition>>;
  readonly variants: Readonly<Record<FighterVariant, { readonly accent: readonly number[] }>>;
  readonly fallback: {
    readonly type: 'capsule';
    readonly heightMeters: number;
    readonly radiusMeters: number;
  };
}

const requiredBones = [
  'PV_root',
  'PV_hips',
  'PV_spine',
  'PV_chest',
  'PV_neck',
  'PV_head',
  'PV_clavicle.L',
  'PV_upper_arm.L',
  'PV_forearm.L',
  'PV_hand.L',
  'PV_clavicle.R',
  'PV_upper_arm.R',
  'PV_forearm.R',
  'PV_hand.R',
  'PV_thigh.L',
  'PV_shin.L',
  'PV_foot.L',
  'PV_thigh.R',
  'PV_shin.R',
  'PV_foot.R',
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function invariant(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(`Invalid fighter manifest: ${message}`);
}

function rejectUnknownKeys(
  value: Record<string, unknown>,
  allowedKeys: readonly string[],
  label: string,
): void {
  const allowed = new Set(allowedKeys);
  const unknown = Object.keys(value).find((key) => !allowed.has(key));
  invariant(unknown === undefined, `${label}.${unknown ?? 'unknown'}`);
}

function finitePositive(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function parseFighterAssetManifest(value: unknown): FighterAssetManifest {
  invariant(isRecord(value), 'root must be an object');
  rejectUnknownKeys(
    value,
    [
      'schemaVersion',
      'assetId',
      'assetVersion',
      'pipelineVersion',
      'displayName',
      'glb',
      'source',
      'coordinateSystem',
      'bounds',
      'geometry',
      'textures',
      'skeleton',
      'clips',
      'variants',
      'fallback',
      'budgets',
      'provenancePath',
      'validationReportPath',
    ],
    'root',
  );
  invariant(value.schemaVersion === 1, 'schemaVersion');
  invariant(value.assetId === 'prototype-vanguard', 'assetId');
  invariant(
    typeof value.assetVersion === 'string' && value.assetVersion.length > 0,
    'assetVersion',
  );
  invariant(value.pipelineVersion === 'mk006a-blender-1', 'pipelineVersion');

  const glb = value.glb;
  invariant(isRecord(glb), 'glb');
  rejectUnknownKeys(glb, ['url', 'repositoryPath', 'bytes', 'sha256'], 'glb');
  invariant(glb.url === '/assets/fighters/prototype-vanguard/prototype-vanguard.glb', 'glb.url');
  invariant(finitePositive(glb.bytes) && glb.bytes <= 2 * 2 ** 20, 'glb.bytes');
  invariant(typeof glb.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(glb.sha256), 'glb.sha256');

  const coordinates = value.coordinateSystem;
  invariant(isRecord(coordinates), 'coordinateSystem');
  rejectUnknownKeys(
    coordinates,
    ['unit', 'up', 'forward', 'rootMotion', 'pivot', 'heightMeters'],
    'coordinateSystem',
  );
  invariant(coordinates.unit === 'meter', 'coordinateSystem.unit');
  invariant(coordinates.up === '+Y', 'coordinateSystem.up');
  invariant(coordinates.forward === '+Z', 'coordinateSystem.forward');
  invariant(coordinates.rootMotion === 'none', 'coordinateSystem.rootMotion');
  invariant(coordinates.pivot === 'ground-between-feet', 'coordinateSystem.pivot');
  invariant(
    finitePositive(coordinates.heightMeters) && Math.abs(coordinates.heightMeters - 2) <= 0.02,
    'coordinateSystem.heightMeters',
  );

  const geometry = value.geometry;
  invariant(isRecord(geometry), 'geometry');
  rejectUnknownKeys(
    geometry,
    ['meshes', 'primitives', 'materialSlots', 'vertices', 'triangles'],
    'geometry',
  );
  invariant(geometry.meshes === 1, 'geometry.meshes');
  invariant(finitePositive(geometry.primitives) && geometry.primitives <= 4, 'geometry.primitives');
  invariant(
    finitePositive(geometry.materialSlots) && geometry.materialSlots <= 4,
    'geometry.materialSlots',
  );
  invariant(finitePositive(geometry.vertices) && geometry.vertices <= 8_000, 'geometry.vertices');
  invariant(
    finitePositive(geometry.triangles) && geometry.triangles <= 12_000,
    'geometry.triangles',
  );

  const skeleton = value.skeleton;
  invariant(isRecord(skeleton), 'skeleton');
  rejectUnknownKeys(
    skeleton,
    ['armatureName', 'skinName', 'rootBone', 'bones', 'deformBones', 'maxInfluences'],
    'skeleton',
  );
  invariant(skeleton.armatureName === 'PV_Armature', 'skeleton.armatureName');
  invariant(skeleton.skinName === 'PV_Skin', 'skeleton.skinName');
  invariant(skeleton.rootBone === 'PV_root', 'skeleton.rootBone');
  invariant(Array.isArray(skeleton.bones), 'skeleton.bones');
  for (const bone of requiredBones)
    invariant(skeleton.bones.includes(bone), `missing bone ${bone}`);
  invariant(finitePositive(skeleton.deformBones) && skeleton.deformBones <= 32, 'deformBones');
  invariant(finitePositive(skeleton.maxInfluences) && skeleton.maxInfluences <= 4, 'maxInfluences');

  const clips = value.clips;
  invariant(isRecord(clips), 'clips');
  for (const semantic of fighterSemantics) {
    const clip = clips[semantic];
    invariant(isRecord(clip), `missing clip ${semantic}`);
    rejectUnknownKeys(
      clip,
      ['action', 'blendInSeconds', 'durationSeconds', 'loop', 'rootMotion'],
      `clips.${semantic}`,
    );
    invariant(
      typeof clip.action === 'string' && clip.action.startsWith('PV_'),
      `${semantic}.action`,
    );
    invariant(finitePositive(clip.durationSeconds), `${semantic}.durationSeconds`);
    invariant(
      typeof clip.blendInSeconds === 'number' &&
        Number.isFinite(clip.blendInSeconds) &&
        clip.blendInSeconds >= 0 &&
        clip.blendInSeconds <= 0.25,
      `${semantic}.blendInSeconds`,
    );
    invariant(typeof clip.loop === 'boolean', `${semantic}.loop`);
    invariant(clip.rootMotion === 'none', `${semantic}.rootMotion`);
  }

  const variants = value.variants;
  invariant(isRecord(variants), 'variants');
  for (const variant of ['amber', 'cyan'] as const) {
    const definition = variants[variant];
    invariant(isRecord(definition) && Array.isArray(definition.accent), `variants.${variant}`);
    rejectUnknownKeys(definition, ['accent'], `variants.${variant}`);
    invariant(
      definition.accent.length === 3 &&
        definition.accent.every(
          (channel) =>
            typeof channel === 'number' && Number.isFinite(channel) && channel >= 0 && channel <= 1,
        ),
      `variants.${variant}.accent`,
    );
  }

  const fallback = value.fallback;
  invariant(isRecord(fallback) && fallback.type === 'capsule', 'fallback');
  rejectUnknownKeys(fallback, ['type', 'heightMeters', 'radiusMeters'], 'fallback');
  invariant(finitePositive(fallback.heightMeters), 'fallback.heightMeters');
  invariant(finitePositive(fallback.radiusMeters), 'fallback.radiusMeters');
  return value as unknown as FighterAssetManifest;
}

export async function loadPrototypeFighterManifest(): Promise<FighterAssetManifest> {
  const response = await fetch(PROTOTYPE_FIGHTER_MANIFEST_URL, { cache: 'force-cache' });
  if (!response.ok) throw new Error('Fighter manifest could not be loaded.');
  return parseFighterAssetManifest(await response.json());
}
