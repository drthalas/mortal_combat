export const ROSTER_FIGHTER_MANIFEST_URL = '/assets/fighters/kestrel-vale/manifest.json';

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
  'guardBreak',
  'hitLeft',
  'hitRight',
  'knockout',
  'reset',
  'victory',
  'defeat',
] as const;

export type FighterSemantic = (typeof fighterSemantics)[number];
export type FighterVariant = 'amber' | 'cyan';
export type FighterVariantMarker = 'solid-chevron' | 'double-bars';
export type FighterRgb = readonly [number, number, number];

export interface FighterClipDefinition {
  readonly action: string;
  readonly blendInSeconds: number;
  readonly durationSeconds: number;
  readonly loop: boolean;
  readonly priority: number;
  readonly rootMotion: 'none';
  readonly rootTranslationMeters: number;
  readonly rootYawDegrees: number;
  readonly markers: Readonly<Record<string, number>>;
}

export interface FighterPaletteVariant {
  readonly base: FighterRgb;
  readonly secondary: FighterRgb;
  readonly accent: FighterRgb;
  readonly metal: FighterRgb;
  readonly marker: FighterVariantMarker;
  readonly valueClass: string;
}

export interface FighterPresentationProfile {
  readonly maxHitStopMs: number;
  readonly maxCameraShakeMeters: number;
  readonly maxCameraShakeMs: number;
  readonly effectLifetimeMs: number;
  readonly audioHooks: {
    readonly light: 'impact.light';
    readonly heavy: 'impact.heavy';
    readonly blocked: 'impact.blocked';
  };
}

interface FighterFileFact {
  readonly repositoryPath: string;
  readonly bytes: number;
  readonly sha256: string;
}

export interface FighterAssetManifest {
  readonly schemaVersion: 2;
  readonly assetId: 'kestrel-vale';
  readonly assetVersion: string;
  readonly pipelineVersion: 'mk006b-blender-1';
  readonly displayName: 'Kestrel Vale';
  readonly biography: string;
  readonly visualRole: string;
  readonly glb: FighterFileFact & { readonly url: string };
  readonly source: FighterFileFact;
  readonly coordinateSystem: {
    readonly unit: 'meter';
    readonly up: '+Y';
    readonly forward: '+Z';
    readonly rootMotion: 'none';
    readonly pivot: 'ground-between-feet';
    readonly heightMeters: number;
  };
  readonly bounds: {
    readonly min: FighterRgb;
    readonly max: FighterRgb;
  };
  readonly geometry: {
    readonly meshes: number;
    readonly primitives: number;
    readonly materialSlots: number;
    readonly vertices: number;
    readonly triangles: number;
  };
  readonly textures: readonly (FighterFileFact & {
    readonly semantic: 'baseColor' | 'normal' | 'metallicRoughness';
    readonly width: 1024;
    readonly height: 1024;
    readonly colorSpace: 'sRGB' | 'Non-Color';
    readonly embedded: true;
  })[];
  readonly skeleton: {
    readonly armatureName: 'KV_Armature';
    readonly skinName: 'KV_Skin';
    readonly rootBone: 'KV_root';
    readonly bones: readonly string[];
    readonly deformBones: number;
    readonly maxInfluences: number;
    readonly semanticMap: Readonly<Record<string, string>>;
    readonly prototypeRetargetMap: Readonly<Record<string, string>>;
  };
  readonly clips: Readonly<Record<FighterSemantic, FighterClipDefinition>>;
  readonly variants: Readonly<Record<FighterVariant, FighterPaletteVariant>>;
  readonly presentation: FighterPresentationProfile;
  readonly fallback: {
    readonly type: 'capsule';
    readonly heightMeters: number;
    readonly radiusMeters: number;
  };
  readonly budgets: {
    readonly triangles: number;
    readonly vertices: number;
    readonly materialSlots: number;
    readonly deformBones: number;
    readonly maxInfluences: number;
    readonly decodedTextureBytes: number;
    readonly glbBytes: number;
    readonly sourceBytes: number;
    readonly binaryDiffBytes: number;
  };
  readonly provenancePath: string;
  readonly validationReportPath: string;
}

const expectedActions: Readonly<Record<FighterSemantic, string>> = Object.freeze({
  idle: 'KV_idle_combat',
  forward: 'KV_locomotion_forward',
  backward: 'KV_locomotion_backward',
  strafeLeft: 'KV_strafe_left',
  strafeRight: 'KV_strafe_right',
  turn: 'KV_turn_support',
  light: 'KV_attack_light',
  heavy: 'KV_attack_heavy',
  block: 'KV_block_idle',
  blockedHit: 'KV_hit_blocked',
  guardBreak: 'KV_guard_break',
  hitLeft: 'KV_hit_left',
  hitRight: 'KV_hit_right',
  knockout: 'KV_knockout',
  reset: 'KV_round_reset',
  victory: 'KV_victory',
  defeat: 'KV_defeat',
});

const requiredBones = [
  'KV_root',
  'KV_hips',
  'KV_spine',
  'KV_spine_02',
  'KV_chest',
  'KV_neck',
  'KV_head',
  ...(['L', 'R'] as const).flatMap((side) => [
    `KV_clavicle.${side}`,
    `KV_upper_arm.${side}`,
    `KV_upper_arm_twist.${side}`,
    `KV_forearm.${side}`,
    `KV_forearm_twist.${side}`,
    `KV_hand.${side}`,
    `KV_thumb.${side}`,
    `KV_index.${side}`,
    `KV_middle.${side}`,
    `KV_pinky.${side}`,
    `KV_thigh.${side}`,
    `KV_thigh_twist.${side}`,
    `KV_shin.${side}`,
    `KV_shin_twist.${side}`,
    `KV_foot.${side}`,
    `KV_toe.${side}`,
  ]),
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

function finiteNonNegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function validateRepositoryPath(value: unknown, label: string): void {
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

function validateFileFact(value: unknown, label: string): asserts value is FighterFileFact {
  invariant(isRecord(value), label);
  rejectUnknownKeys(value, ['repositoryPath', 'bytes', 'sha256'], label);
  validateRepositoryPath(value.repositoryPath, `${label}.repositoryPath`);
  invariant(finitePositive(value.bytes), `${label}.bytes`);
  invariant(
    typeof value.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(value.sha256),
    `${label}.sha256`,
  );
}

function validateRgb(value: unknown, label: string): asserts value is FighterRgb {
  invariant(
    Array.isArray(value) &&
      value.length === 3 &&
      value.every(
        (channel) =>
          typeof channel === 'number' && Number.isFinite(channel) && channel >= 0 && channel <= 1,
      ),
    label,
  );
}

function luminance(color: FighterRgb): number {
  return 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
}

function validateStringMap(value: unknown, label: string, minimumKeys: number): void {
  invariant(isRecord(value) && Object.keys(value).length >= minimumKeys, label);
  invariant(
    Object.entries(value).every(
      ([key, item]) => key.length > 0 && typeof item === 'string' && item.length > 0,
    ),
    label,
  );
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
      'biography',
      'visualRole',
      'glb',
      'source',
      'coordinateSystem',
      'bounds',
      'geometry',
      'textures',
      'skeleton',
      'clips',
      'variants',
      'presentation',
      'fallback',
      'budgets',
      'provenancePath',
      'validationReportPath',
    ],
    'root',
  );
  invariant(value.schemaVersion === 2, 'schemaVersion');
  invariant(value.assetId === 'kestrel-vale', 'assetId');
  invariant(
    typeof value.assetVersion === 'string' && value.assetVersion.length > 0,
    'assetVersion',
  );
  invariant(value.pipelineVersion === 'mk006b-blender-1', 'pipelineVersion');
  invariant(value.displayName === 'Kestrel Vale', 'displayName');
  invariant(typeof value.biography === 'string' && value.biography.length >= 40, 'biography');
  invariant(typeof value.visualRole === 'string' && value.visualRole.length >= 40, 'visualRole');

  const glb = value.glb;
  invariant(isRecord(glb), 'glb');
  rejectUnknownKeys(glb, ['url', 'repositoryPath', 'bytes', 'sha256'], 'glb');
  invariant(glb.url === '/assets/fighters/kestrel-vale/kestrel-vale.glb', 'glb.url');
  validateRepositoryPath(glb.repositoryPath, 'glb.repositoryPath');
  invariant(finitePositive(glb.bytes) && glb.bytes <= 8 * 2 ** 20, 'glb.bytes');
  invariant(typeof glb.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(glb.sha256), 'glb.sha256');
  validateFileFact(value.source, 'source');
  invariant(value.source.bytes <= 10 * 2 ** 20, 'source.bytes');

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
    finitePositive(coordinates.heightMeters) && Math.abs(coordinates.heightMeters - 1.94) <= 0.02,
    'coordinateSystem.heightMeters',
  );

  const bounds = value.bounds;
  invariant(isRecord(bounds), 'bounds');
  rejectUnknownKeys(bounds, ['min', 'max'], 'bounds');
  invariant(
    Array.isArray(bounds.min) && bounds.min.length === 3 && bounds.min.every(Number.isFinite),
    'bounds.min',
  );
  invariant(
    Array.isArray(bounds.max) && bounds.max.length === 3 && bounds.max.every(Number.isFinite),
    'bounds.max',
  );

  const geometry = value.geometry;
  invariant(isRecord(geometry), 'geometry');
  rejectUnknownKeys(
    geometry,
    ['meshes', 'primitives', 'materialSlots', 'vertices', 'triangles'],
    'geometry',
  );
  invariant(geometry.meshes === 1, 'geometry.meshes');
  invariant(finitePositive(geometry.primitives) && geometry.primitives <= 5, 'geometry.primitives');
  invariant(
    finitePositive(geometry.materialSlots) && geometry.materialSlots <= 5,
    'geometry.materialSlots',
  );
  invariant(finitePositive(geometry.vertices) && geometry.vertices <= 14_000, 'geometry.vertices');
  invariant(
    finitePositive(geometry.triangles) && geometry.triangles <= 20_000,
    'geometry.triangles',
  );

  invariant(Array.isArray(value.textures) && value.textures.length === 3, 'textures');
  const textureSemantics = new Set<string>();
  for (const [index, texture] of value.textures.entries()) {
    invariant(isRecord(texture), `textures.${index}`);
    rejectUnknownKeys(
      texture,
      [
        'semantic',
        'repositoryPath',
        'bytes',
        'sha256',
        'width',
        'height',
        'colorSpace',
        'embedded',
      ],
      `textures.${index}`,
    );
    textureSemantics.add(String(texture.semantic));
    validateRepositoryPath(texture.repositoryPath, `textures.${index}.repositoryPath`);
    invariant(
      finitePositive(texture.bytes) && texture.bytes <= 2 * 2 ** 20,
      `textures.${index}.bytes`,
    );
    invariant(
      typeof texture.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(texture.sha256),
      `textures.${index}.sha256`,
    );
    invariant(texture.width === 1024 && texture.height === 1024, `textures.${index}.dimensions`);
    invariant(
      ['sRGB', 'Non-Color'].includes(String(texture.colorSpace)),
      `textures.${index}.colorSpace`,
    );
    invariant(texture.embedded === true, `textures.${index}.embedded`);
  }
  for (const semantic of ['baseColor', 'normal', 'metallicRoughness'])
    invariant(textureSemantics.has(semantic), `textures.${semantic}`);

  const skeleton = value.skeleton;
  invariant(isRecord(skeleton), 'skeleton');
  rejectUnknownKeys(
    skeleton,
    [
      'armatureName',
      'skinName',
      'rootBone',
      'bones',
      'deformBones',
      'maxInfluences',
      'semanticMap',
      'prototypeRetargetMap',
    ],
    'skeleton',
  );
  invariant(skeleton.armatureName === 'KV_Armature', 'skeleton.armatureName');
  invariant(skeleton.skinName === 'KV_Skin', 'skeleton.skinName');
  invariant(skeleton.rootBone === 'KV_root', 'skeleton.rootBone');
  invariant(Array.isArray(skeleton.bones), 'skeleton.bones');
  for (const bone of requiredBones)
    invariant(skeleton.bones.includes(bone), `missing bone ${bone}`);
  invariant(
    finitePositive(skeleton.deformBones) && skeleton.deformBones <= 48,
    'skeleton.deformBones',
  );
  invariant(
    finitePositive(skeleton.maxInfluences) && skeleton.maxInfluences <= 4,
    'skeleton.maxInfluences',
  );
  validateStringMap(skeleton.semanticMap, 'skeleton.semanticMap', 19);
  validateStringMap(skeleton.prototypeRetargetMap, 'skeleton.prototypeRetargetMap', 20);

  const clips = value.clips;
  invariant(isRecord(clips), 'clips');
  rejectUnknownKeys(clips, fighterSemantics, 'clips');
  for (const semantic of fighterSemantics) {
    const clip = clips[semantic];
    invariant(isRecord(clip), `missing clip ${semantic}`);
    rejectUnknownKeys(
      clip,
      [
        'action',
        'blendInSeconds',
        'durationSeconds',
        'loop',
        'priority',
        'rootMotion',
        'rootTranslationMeters',
        'rootYawDegrees',
        'markers',
      ],
      `clips.${semantic}`,
    );
    invariant(clip.action === expectedActions[semantic], `${semantic}.action`);
    invariant(finitePositive(clip.durationSeconds), `${semantic}.durationSeconds`);
    invariant(
      finiteNonNegative(clip.blendInSeconds) && clip.blendInSeconds <= 0.25,
      `${semantic}.blendInSeconds`,
    );
    invariant(typeof clip.loop === 'boolean', `${semantic}.loop`);
    invariant(finitePositive(clip.priority), `${semantic}.priority`);
    invariant(clip.rootMotion === 'none', `${semantic}.rootMotion`);
    invariant(
      finiteNonNegative(clip.rootTranslationMeters) && clip.rootTranslationMeters <= 0.005,
      `${semantic}.rootTranslationMeters`,
    );
    invariant(
      finiteNonNegative(clip.rootYawDegrees) && clip.rootYawDegrees <= 0.5,
      `${semantic}.rootYawDegrees`,
    );
    invariant(isRecord(clip.markers), `${semantic}.markers`);
    rejectUnknownKeys(clip.markers, ['windup', 'contact', 'recovery'], `clips.${semantic}.markers`);
    invariant(
      Object.values(clip.markers).every((marker) => finitePositive(marker)),
      `${semantic}.markers`,
    );
  }

  const variants = value.variants;
  invariant(isRecord(variants), 'variants');
  rejectUnknownKeys(variants, ['amber', 'cyan'], 'variants');
  for (const variant of ['amber', 'cyan'] as const) {
    const definition = variants[variant];
    invariant(isRecord(definition), `variants.${variant}`);
    rejectUnknownKeys(
      definition,
      ['base', 'secondary', 'accent', 'metal', 'marker', 'valueClass'],
      `variants.${variant}`,
    );
    validateRgb(definition.base, `variants.${variant}.base`);
    validateRgb(definition.secondary, `variants.${variant}.secondary`);
    validateRgb(definition.accent, `variants.${variant}.accent`);
    validateRgb(definition.metal, `variants.${variant}.metal`);
    invariant(
      definition.marker === (variant === 'amber' ? 'solid-chevron' : 'double-bars'),
      `variants.${variant}.marker`,
    );
    invariant(
      typeof definition.valueClass === 'string' && definition.valueClass.length > 0,
      `variants.${variant}.valueClass`,
    );
  }
  const amberSecondary = (variants.amber as Record<string, unknown>).secondary as FighterRgb;
  const cyanSecondary = (variants.cyan as Record<string, unknown>).secondary as FighterRgb;
  invariant(
    Math.abs(luminance(amberSecondary) - luminance(cyanSecondary)) >= 0.15,
    'variants.valueSeparation',
  );

  const presentation = value.presentation;
  invariant(isRecord(presentation), 'presentation');
  rejectUnknownKeys(
    presentation,
    ['maxHitStopMs', 'maxCameraShakeMeters', 'maxCameraShakeMs', 'effectLifetimeMs', 'audioHooks'],
    'presentation',
  );
  invariant(
    finitePositive(presentation.maxHitStopMs) && presentation.maxHitStopMs <= 70,
    'presentation.maxHitStopMs',
  );
  invariant(
    finitePositive(presentation.maxCameraShakeMeters) && presentation.maxCameraShakeMeters <= 0.08,
    'presentation.maxCameraShakeMeters',
  );
  invariant(
    finitePositive(presentation.maxCameraShakeMs) && presentation.maxCameraShakeMs <= 90,
    'presentation.maxCameraShakeMs',
  );
  invariant(
    finitePositive(presentation.effectLifetimeMs) && presentation.effectLifetimeMs <= 180,
    'presentation.effectLifetimeMs',
  );
  const audioHooks = presentation.audioHooks;
  invariant(isRecord(audioHooks), 'presentation.audioHooks');
  rejectUnknownKeys(audioHooks, ['light', 'heavy', 'blocked'], 'presentation.audioHooks');
  invariant(
    audioHooks.light === 'impact.light' &&
      audioHooks.heavy === 'impact.heavy' &&
      audioHooks.blocked === 'impact.blocked',
    'presentation.audioHooks',
  );

  const fallback = value.fallback;
  invariant(isRecord(fallback), 'fallback');
  rejectUnknownKeys(fallback, ['type', 'heightMeters', 'radiusMeters'], 'fallback');
  invariant(fallback.type === 'capsule', 'fallback.type');
  invariant(finitePositive(fallback.heightMeters), 'fallback.heightMeters');
  invariant(finitePositive(fallback.radiusMeters), 'fallback.radiusMeters');

  const budgets = value.budgets;
  invariant(isRecord(budgets), 'budgets');
  rejectUnknownKeys(
    budgets,
    [
      'triangles',
      'vertices',
      'materialSlots',
      'deformBones',
      'maxInfluences',
      'decodedTextureBytes',
      'glbBytes',
      'sourceBytes',
      'binaryDiffBytes',
    ],
    'budgets',
  );
  invariant(
    budgets.triangles === 20_000 && budgets.vertices === 14_000 && budgets.materialSlots === 5,
    'budgets.geometry',
  );
  invariant(budgets.deformBones === 48 && budgets.maxInfluences === 4, 'budgets.rig');
  invariant(budgets.decodedTextureBytes === 12 * 2 ** 20, 'budgets.decodedTextureBytes');
  invariant(
    budgets.glbBytes === 8 * 2 ** 20 &&
      budgets.sourceBytes === 10 * 2 ** 20 &&
      budgets.binaryDiffBytes === 20 * 2 ** 20,
    'budgets.binary',
  );
  validateRepositoryPath(value.provenancePath, 'provenancePath');
  validateRepositoryPath(value.validationReportPath, 'validationReportPath');

  return value as unknown as FighterAssetManifest;
}

export async function loadRosterFighterManifest(): Promise<FighterAssetManifest> {
  const response = await fetch(ROSTER_FIGHTER_MANIFEST_URL, { cache: 'force-cache' });
  if (!response.ok) throw new Error('Fighter manifest could not be loaded.');
  return parseFighterAssetManifest(await response.json());
}
