#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseGlb } from './validate-fighter-assets.mjs';

const toolDirectory = dirname(fileURLToPath(import.meta.url));
export const repositoryRoot = resolve(toolDirectory, '../..');

export const manifestPath = resolve(
  repositoryRoot,
  'apps/web/public/assets/fighters/kestrel-vale/manifest.json',
);
export const provenancePath = resolve(
  repositoryRoot,
  'assets/fighters/kestrel-vale/provenance.json',
);
export const reportPath = resolve(
  repositoryRoot,
  'assets/fighters/kestrel-vale/reports/validation-report.json',
);
export const evidenceRecordPath = resolve(repositoryRoot, 'tests/evidence/mk006b-2026-08-01.json');

export const requiredClips = Object.freeze({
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

export const requiredBones = Object.freeze([
  'KV_root',
  'KV_hips',
  'KV_spine',
  'KV_spine_02',
  'KV_chest',
  'KV_neck',
  'KV_head',
  ...['L', 'R'].flatMap((side) => [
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
]);

const retainedBinaryRoots = [
  resolve(repositoryRoot, 'assets/fighters/kestrel-vale'),
  resolve(repositoryRoot, 'apps/web/public/assets/fighters/kestrel-vale'),
];
const allFighterBinaryRoots = [
  resolve(repositoryRoot, 'assets/fighters/prototype-vanguard'),
  resolve(repositoryRoot, 'apps/web/public/assets/fighters/prototype-vanguard'),
  ...retainedBinaryRoots,
];
const allowedBinaryExtensions = /\.(?:blend|glb|png|webp)$/iu;
const secretPattern =
  /(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----|(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*[=:]\s*["'][^"']{8,})/iu;
const absolutePathPattern = /(?:\/[Uu]sers\/|[A-Za-z]:\\|file:\/\/|\.\.\/)/u;

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function requireFact(condition, errors, message) {
  if (!condition) errors.push(message);
}

function requireExactKeys(value, expectedKeys, errors, label) {
  if (!isPlainObject(value)) {
    errors.push(`${label}: expected an object`);
    return;
  }
  const expected = new Set(expectedKeys);
  for (const key of Object.keys(value)) {
    requireFact(expected.has(key), errors, `${label}: unknown key ${key}`);
  }
  for (const key of expected) {
    requireFact(Object.hasOwn(value, key), errors, `${label}: missing key ${key}`);
  }
}

function readJson(path, errors, label, required = true) {
  if (!existsSync(path)) {
    if (required) errors.push(`${label}: missing ${relative(repositoryRoot, path)}`);
    return undefined;
  }
  try {
    const text = readFileSync(path, 'utf8');
    if (secretPattern.test(text)) errors.push(`${label}: secret-like value found`);
    if (absolutePathPattern.test(text)) errors.push(`${label}: absolute or parent path found`);
    return JSON.parse(text);
  } catch (error) {
    errors.push(`${label}: invalid JSON (${error instanceof Error ? error.message : 'unknown'})`);
    return undefined;
  }
}

function resolveRepositoryPath(path, errors, label) {
  if (typeof path !== 'string' || path.length === 0) {
    errors.push(`${label}: expected a repository-relative path`);
    return undefined;
  }
  if (path.startsWith('/') || path.includes('\\') || path.split('/').includes('..')) {
    errors.push(`${label}: unsafe path ${path}`);
    return undefined;
  }
  const resolved = resolve(repositoryRoot, path);
  if (resolved !== repositoryRoot && !resolved.startsWith(`${repositoryRoot}${sep}`)) {
    errors.push(`${label}: path escapes repository`);
    return undefined;
  }
  return resolved;
}

function validateFileFact(fileFact, errors, label, maxBytes) {
  if (!isPlainObject(fileFact)) {
    errors.push(`${label}: missing file fact`);
    return undefined;
  }
  const path = resolveRepositoryPath(fileFact.repositoryPath, errors, `${label}.repositoryPath`);
  if (path === undefined || !existsSync(path)) {
    if (path !== undefined) errors.push(`${label}: missing ${fileFact.repositoryPath}`);
    return path;
  }
  const buffer = readFileSync(path);
  requireFact(buffer.length > 0, errors, `${label}: file is empty`);
  requireFact(fileFact.bytes === buffer.length, errors, `${label}: byte size mismatch`);
  requireFact(fileFact.sha256 === sha256(buffer), errors, `${label}: SHA-256 mismatch`);
  requireFact(buffer.length <= maxBytes, errors, `${label}: exceeds ${maxBytes} bytes`);
  requireFact(
    !buffer.subarray(0, 64).toString('utf8').startsWith('version https://git-lfs.github.com'),
    errors,
    `${label}: accidental Git LFS pointer`,
  );
  return path;
}

function parsePng(path, errors, label) {
  if (path === undefined || !existsSync(path)) return undefined;
  const buffer = readFileSync(path);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buffer.subarray(0, 8).equals(signature) || buffer.toString('ascii', 12, 16) !== 'IHDR') {
    errors.push(`${label}: invalid PNG header`);
    return undefined;
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bytes: buffer.length };
}

const accessorComponentCounts = Object.freeze({
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
  MAT2: 4,
  MAT3: 9,
  MAT4: 16,
});
const accessorComponentSizes = Object.freeze({
  5120: 1,
  5121: 1,
  5122: 2,
  5123: 2,
  5125: 4,
  5126: 4,
});

function readComponent(buffer, offset, componentType) {
  switch (componentType) {
    case 5120:
      return buffer.readInt8(offset);
    case 5121:
      return buffer.readUInt8(offset);
    case 5122:
      return buffer.readInt16LE(offset);
    case 5123:
      return buffer.readUInt16LE(offset);
    case 5125:
      return buffer.readUInt32LE(offset);
    case 5126:
      return buffer.readFloatLE(offset);
    default:
      throw new Error(`unsupported componentType ${componentType}`);
  }
}

function readAccessor(json, binaryChunk, accessorIndex) {
  const accessor = json.accessors?.[accessorIndex];
  if (!isPlainObject(accessor) || accessor.sparse !== undefined) {
    throw new Error(`accessor ${accessorIndex} is missing or sparse`);
  }
  const view = json.bufferViews?.[accessor.bufferView];
  if (!isPlainObject(view) || Number(view.buffer ?? 0) !== 0) {
    throw new Error(`accessor ${accessorIndex} has an invalid buffer view`);
  }
  const components = accessorComponentCounts[accessor.type];
  const componentBytes = accessorComponentSizes[accessor.componentType];
  if (components === undefined || componentBytes === undefined) {
    throw new Error(`accessor ${accessorIndex} has an unsupported layout`);
  }
  const elementBytes = components * componentBytes;
  const stride = Number(view.byteStride ?? elementBytes);
  const count = Number(accessor.count);
  const start = Number(view.byteOffset ?? 0) + Number(accessor.byteOffset ?? 0);
  const end = count === 0 ? start : start + (count - 1) * stride + elementBytes;
  const viewEnd = Number(view.byteOffset ?? 0) + Number(view.byteLength ?? 0);
  if (
    !Number.isSafeInteger(count) ||
    count < 0 ||
    stride < elementBytes ||
    start < 0 ||
    end > viewEnd ||
    end > binaryChunk.length
  ) {
    throw new Error(`accessor ${accessorIndex} exceeds its binary range`);
  }
  const values = [];
  for (let element = 0; element < count; element += 1) {
    const row = [];
    for (let component = 0; component < components; component += 1) {
      const value = readComponent(
        binaryChunk,
        start + element * stride + component * componentBytes,
        accessor.componentType,
      );
      if (!Number.isFinite(value))
        throw new Error(`accessor ${accessorIndex} contains a non-finite value`);
      row.push(value);
    }
    values.push(row);
  }
  return values;
}

function glbFacts(json) {
  const accessors = json.accessors ?? [];
  const primitives = (json.meshes ?? []).flatMap((mesh) => mesh.primitives ?? []);
  return {
    scenes: (json.scenes ?? []).length,
    nodes: (json.nodes ?? []).length,
    meshes: (json.meshes ?? []).length,
    primitives: primitives.length,
    materials: (json.materials ?? []).length,
    textures: (json.textures ?? []).length,
    images: (json.images ?? []).length,
    skins: (json.skins ?? []).length,
    animations: (json.animations ?? []).length,
    vertices: primitives.reduce(
      (total, primitive) => total + Number(accessors[primitive.attributes?.POSITION]?.count ?? 0),
      0,
    ),
    triangles: primitives.reduce(
      (total, primitive) =>
        total + Math.floor(Number(accessors[primitive.indices]?.count ?? 0) / 3),
      0,
    ),
  };
}

function validateGlb(json, binaryChunk, manifest, errors, facts) {
  for (const [index, accessor] of (json.accessors ?? []).entries()) {
    for (const values of [accessor.min, accessor.max]) {
      if (values !== undefined)
        requireFact(
          Array.isArray(values) && values.every(Number.isFinite),
          errors,
          `GLB: accessor ${index} has non-finite bounds`,
        );
    }
    try {
      readAccessor(json, binaryChunk, index);
    } catch (error) {
      errors.push(`GLB: ${error instanceof Error ? error.message : `accessor ${index} failed`}`);
    }
  }
  const primitives = (json.meshes ?? []).flatMap((mesh) => mesh.primitives ?? []);
  for (const [primitiveIndex, primitive] of primitives.entries()) {
    for (const semantic of [
      'POSITION',
      'NORMAL',
      'TANGENT',
      'TEXCOORD_0',
      'JOINTS_0',
      'WEIGHTS_0',
    ]) {
      requireFact(
        Number.isInteger(primitive.attributes?.[semantic]),
        errors,
        `GLB: primitive ${primitiveIndex} missing ${semantic}`,
      );
    }
    if (Number.isInteger(primitive.attributes?.WEIGHTS_0)) {
      try {
        for (const [vertexIndex, weights] of readAccessor(
          json,
          binaryChunk,
          primitive.attributes.WEIGHTS_0,
        ).entries()) {
          requireFact(
            Math.abs(weights.reduce((sum, value) => sum + value, 0) - 1) <= 0.001,
            errors,
            `GLB: primitive ${primitiveIndex} vertex ${vertexIndex} weights are not normalized`,
          );
        }
      } catch {
        // Accessor error above is canonical.
      }
    }
  }
  for (const [index, buffer] of (json.buffers ?? []).entries())
    requireFact(buffer.uri === undefined, errors, `GLB: external buffer ${index}`);
  for (const [index, image] of (json.images ?? []).entries()) {
    requireFact(
      image.uri === undefined && Number.isInteger(image.bufferView),
      errors,
      `GLB: image ${index} is not embedded`,
    );
  }
  requireFact((json.cameras ?? []).length === 0, errors, 'GLB: cameras are forbidden');
  const names = new Set((json.nodes ?? []).map((node) => node.name));
  const animations = new Set((json.animations ?? []).map((animation) => animation.name));
  for (const bone of requiredBones)
    requireFact(names.has(bone), errors, `GLB: node ${bone} missing`);
  for (const action of Object.values(requiredClips))
    requireFact(animations.has(action), errors, `GLB: animation ${action} missing`);
  const actual = glbFacts(json);
  facts.glb = actual;
  requireFact(
    actual.scenes >= 1 && actual.meshes >= 1 && actual.skins === 1,
    errors,
    'GLB: scene/mesh/skin inventory invalid',
  );
  requireFact(actual.images === 3, errors, 'GLB: expected exactly three embedded images');
  requireFact(
    actual.triangles === manifest.geometry?.triangles,
    errors,
    'GLB: triangle fact mismatch',
  );
  requireFact(actual.vertices === manifest.geometry?.vertices, errors, 'GLB: vertex fact mismatch');
  requireFact(
    actual.primitives === manifest.geometry?.primitives,
    errors,
    'GLB: primitive fact mismatch',
  );
  requireFact(
    actual.materials === manifest.geometry?.materialSlots,
    errors,
    'GLB: material fact mismatch',
  );
}

function listBinaryFiles(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);
    return entry.isDirectory()
      ? listBinaryFiles(path)
      : allowedBinaryExtensions.test(entry.name)
        ? [path]
        : [];
  });
}

function luminance(rgb) {
  return (
    0.2126 * Number(rgb?.[0] ?? 0) + 0.7152 * Number(rgb?.[1] ?? 0) + 0.0722 * Number(rgb?.[2] ?? 0)
  );
}

export function validateRosterAssetPackage(options = {}) {
  const requireEvidence = options.requireEvidence === true;
  const errors = [];
  const facts = {};
  const manifest = readJson(manifestPath, errors, 'manifest');
  const provenance = readJson(provenancePath, errors, 'provenance');
  const report = readJson(reportPath, errors, 'validation report');
  const evidence = readJson(evidenceRecordPath, errors, 'cross-platform evidence', requireEvidence);
  if (!isPlainObject(manifest) || !isPlainObject(provenance) || !isPlainObject(report))
    return { errors, facts };

  requireExactKeys(
    manifest,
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
    errors,
    'manifest',
  );
  requireFact(manifest.schemaVersion === 2, errors, 'manifest: unsupported schemaVersion');
  requireFact(manifest.assetId === 'kestrel-vale', errors, 'manifest: wrong assetId');
  requireFact(
    manifest.pipelineVersion === 'mk006b-blender-1',
    errors,
    'manifest: wrong pipelineVersion',
  );
  requireFact(manifest.displayName === 'Kestrel Vale', errors, 'manifest: wrong displayName');
  requireFact(
    typeof manifest.biography === 'string' && manifest.biography.length >= 40,
    errors,
    'manifest: biography missing',
  );
  requireFact(
    typeof manifest.visualRole === 'string' && manifest.visualRole.length >= 40,
    errors,
    'manifest: visualRole missing',
  );
  requireFact(
    manifest.glb?.url === '/assets/fighters/kestrel-vale/kestrel-vale.glb',
    errors,
    'manifest: GLB URL mismatch',
  );
  requireFact(
    manifest.coordinateSystem?.unit === 'meter' &&
      manifest.coordinateSystem?.up === '+Y' &&
      manifest.coordinateSystem?.forward === '+Z' &&
      manifest.coordinateSystem?.rootMotion === 'none' &&
      manifest.coordinateSystem?.pivot === 'ground-between-feet',
    errors,
    'manifest: coordinate/root policy mismatch',
  );
  requireFact(
    Math.abs(Number(manifest.coordinateSystem?.heightMeters ?? 0) - 1.94) <= 0.02,
    errors,
    'manifest: height outside 1.94 ± 0.02 m',
  );

  const glbPath = validateFileFact(manifest.glb, errors, 'manifest.glb', 8 * 2 ** 20);
  validateFileFact(manifest.source, errors, 'manifest.source', 10 * 2 ** 20);
  const textures = Array.isArray(manifest.textures) ? manifest.textures : [];
  requireFact(textures.length === 3, errors, 'manifest: exactly three textures required');
  const semantics = new Set();
  let decodedTextureBytes = 0;
  for (const [index, texture] of textures.entries()) {
    const label = `manifest.textures[${index}]`;
    semantics.add(texture.semantic);
    const path = validateFileFact(texture, errors, label, 2 * 2 ** 20);
    const png = parsePng(path, errors, label);
    if (png !== undefined) {
      requireFact(
        png.width === 1024 && png.height === 1024,
        errors,
        `${label}: expected 1024x1024`,
      );
      requireFact(
        texture.width === png.width && texture.height === png.height,
        errors,
        `${label}: dimensions mismatch`,
      );
      decodedTextureBytes += png.width * png.height * 4;
    }
    requireFact(texture.embedded === true, errors, `${label}: must be embedded`);
  }
  for (const semantic of ['baseColor', 'normal', 'metallicRoughness'])
    requireFact(semantics.has(semantic), errors, `manifest: missing ${semantic} texture`);
  requireFact(
    decodedTextureBytes === 12 * 2 ** 20,
    errors,
    'textures: decoded memory must equal 12 MiB',
  );

  requireExactKeys(manifest.clips, Object.keys(requiredClips), errors, 'manifest.clips');
  const actionNames = new Set();
  for (const [semantic, expectedAction] of Object.entries(requiredClips)) {
    const clip = manifest.clips?.[semantic];
    requireFact(isPlainObject(clip), errors, `manifest: missing ${semantic} clip`);
    if (!isPlainObject(clip)) continue;
    requireFact(clip.action === expectedAction, errors, `manifest: ${semantic} action mismatch`);
    requireFact(
      clip.rootMotion === 'none' &&
        clip.rootTranslationMeters <= 0.005 &&
        clip.rootYawDegrees <= 0.5,
      errors,
      `manifest: ${semantic} root drift invalid`,
    );
    requireFact(
      Number(clip.durationSeconds) > 0 &&
        Number(clip.blendInSeconds) >= 0 &&
        Number(clip.priority) > 0,
      errors,
      `manifest: ${semantic} timing/priority invalid`,
    );
    actionNames.add(clip.action);
  }
  requireFact(
    actionNames.size === Object.keys(requiredClips).length,
    errors,
    'manifest: action names are not unique',
  );

  const declaredBones = new Set(manifest.skeleton?.bones ?? []);
  for (const bone of requiredBones)
    requireFact(declaredBones.has(bone), errors, `manifest: bone ${bone} missing`);
  requireFact(manifest.skeleton?.rootBone === 'KV_root', errors, 'manifest: root bone mismatch');
  requireFact(
    Number(manifest.skeleton?.deformBones) <= 48,
    errors,
    'manifest: deform-bone cap exceeded',
  );
  requireFact(
    Number(manifest.skeleton?.maxInfluences) <= 4,
    errors,
    'manifest: influence cap exceeded',
  );
  requireFact(
    Object.keys(manifest.skeleton?.semanticMap ?? {}).length >= 19,
    errors,
    'manifest: semantic map incomplete',
  );
  requireFact(
    Object.keys(manifest.skeleton?.prototypeRetargetMap ?? {}).length === 20,
    errors,
    'manifest: prototype retarget map incomplete',
  );
  requireFact(
    manifest.geometry?.triangles <= 20_000 && manifest.geometry?.vertices <= 14_000,
    errors,
    'manifest: geometry cap exceeded',
  );
  requireFact(
    manifest.geometry?.primitives <= 5 && manifest.geometry?.materialSlots <= 5,
    errors,
    'manifest: draw/material cap exceeded',
  );

  requireExactKeys(manifest.variants, ['amber', 'cyan'], errors, 'manifest.variants');
  const amber = manifest.variants?.amber;
  const cyan = manifest.variants?.cyan;
  requireFact(
    amber?.marker === 'solid-chevron' && cyan?.marker === 'double-bars',
    errors,
    'manifest: non-color marker mismatch',
  );
  for (const [name, variant] of Object.entries({ amber, cyan })) {
    requireFact(isPlainObject(variant), errors, `manifest: ${name} variant missing`);
    for (const key of ['base', 'secondary', 'accent', 'metal']) {
      requireFact(
        Array.isArray(variant?.[key]) &&
          variant[key].length === 3 &&
          variant[key].every((value) => Number.isFinite(value) && value >= 0 && value <= 1),
        errors,
        `manifest: ${name}.${key} invalid`,
      );
    }
  }
  requireFact(
    Math.abs(luminance(amber?.secondary) - luminance(cyan?.secondary)) >= 0.15,
    errors,
    'manifest: mirror variants lack value separation',
  );
  requireFact(
    manifest.presentation?.maxHitStopMs <= 70 &&
      manifest.presentation?.maxCameraShakeMeters <= 0.08 &&
      manifest.presentation?.maxCameraShakeMs <= 90 &&
      manifest.presentation?.effectLifetimeMs <= 180,
    errors,
    'manifest: presentation bounds exceeded',
  );
  requireFact(
    manifest.presentation?.audioHooks?.light === 'impact.light' &&
      manifest.presentation?.audioHooks?.heavy === 'impact.heavy' &&
      manifest.presentation?.audioHooks?.blocked === 'impact.blocked',
    errors,
    'manifest: future-audio hooks invalid',
  );
  requireFact(manifest.fallback?.type === 'capsule', errors, 'manifest: capsule fallback missing');

  if (glbPath !== undefined && existsSync(glbPath)) {
    try {
      const parsed = parseGlb(readFileSync(glbPath));
      const jsonText = JSON.stringify(parsed.json);
      requireFact(
        !secretPattern.test(jsonText) && !absolutePathPattern.test(jsonText),
        errors,
        'GLB: unsafe embedded metadata',
      );
      validateGlb(parsed.json, parsed.binaryChunk, manifest, errors, facts);
    } catch (error) {
      errors.push(`GLB: ${error instanceof Error ? error.message : 'parse failure'}`);
    }
  }

  requireFact(
    provenance.schemaVersion === 2 &&
      provenance.assetId === manifest.assetId &&
      provenance.assetVersion === manifest.assetVersion,
    errors,
    'provenance: identity mismatch',
  );
  requireFact(
    provenance.policy?.originalOnly === true &&
      provenance.policy?.officialExtractedAssets === false &&
      provenance.policy?.paidOrCredentialedServices === false &&
      provenance.policy?.externalContentAssets === false,
    errors,
    'provenance: rights policy mismatch',
  );
  const entries = Array.isArray(provenance.entries) ? provenance.entries : [];
  const entryPaths = new Set(entries.map((entry) => entry.path));
  const retainedBinaries = retainedBinaryRoots.flatMap(listBinaryFiles);
  const requiredPaths = [
    manifest.glb?.repositoryPath,
    manifest.source?.repositoryPath,
    ...textures.map((texture) => texture.repositoryPath),
    'assets/fighters/kestrel-vale/renders/concept-sheet.png',
    'assets/fighters/kestrel-vale/renders/turnaround.png',
    'assets/fighters/kestrel-vale/renders/wireframe.png',
    'assets/fighters/kestrel-vale/renders/deformation-sheet.png',
    'assets/fighters/kestrel-vale/renders/animation-sheet.png',
    'assets/fighters/kestrel-vale/reports/validation-report.json',
    'apps/web/public/assets/fighters/kestrel-vale/manifest.json',
    'tools/blender/build_roster_fighter.py',
    'tools/blender/roster_fighter_pipeline.py',
    'tools/blender/validate_roster_fighter.py',
    'tools/blender/build-roster-fighter.sh',
    'tools/blender/fighter_pipeline.py',
    'tools/assets/validate-roster-fighter-assets.mjs',
    ...retainedBinaries.map((path) => relative(repositoryRoot, path)),
  ];
  for (const path of requiredPaths)
    requireFact(entryPaths.has(path), errors, `provenance: missing entry for ${path}`);
  for (const [index, entry] of entries.entries()) {
    requireFact(
      typeof entry.id === 'string' && entry.id.length > 0,
      errors,
      `provenance.entries[${index}]: id missing`,
    );
    requireFact(
      typeof entry.license === 'string' && entry.license.length > 0,
      errors,
      `provenance.entries[${index}]: license missing`,
    );
    requireFact(
      ['allowed', 'not-redistributed-tool'].includes(entry.redistribution),
      errors,
      `provenance.entries[${index}]: redistribution invalid`,
    );
    if (entry.path?.startsWith('http')) continue;
    const path = resolveRepositoryPath(entry.path, errors, `provenance.entries[${index}].path`);
    if (path !== undefined && existsSync(path) && entry.sha256 !== undefined)
      requireFact(
        entry.sha256 === sha256(readFileSync(path)),
        errors,
        `provenance.entries[${index}]: SHA-256 mismatch`,
      );
  }

  requireFact(
    report.schemaVersion === 2 &&
      report.assetId === manifest.assetId &&
      report.assetVersion === manifest.assetVersion &&
      report.pipelineVersion === manifest.pipelineVersion,
    errors,
    'validation report: identity mismatch',
  );
  requireFact(
    report.result === 'pass' && (report.findings ?? []).length === 0,
    errors,
    'validation report: unresolved finding',
  );
  requireFact(
    report.tool?.version?.startsWith('4.5.12') && report.tool?.buildHash === '84afd5f785f7',
    errors,
    'validation report: Blender version/build mismatch',
  );
  requireFact(
    report.rig?.unweightedVertices === 0 &&
      report.rig?.excessInfluenceVertices === 0 &&
      report.rig?.nonNormalizedVertices === 0 &&
      (report.rig?.unknownWeightGroups ?? []).length === 0,
    errors,
    'validation report: skinning finding',
  );
  requireFact(
    report.geometry?.nonManifoldEdges === 0 &&
      report.geometry?.degenerateFaces === 0 &&
      report.geometry?.looseVertices === 0 &&
      report.geometry?.unappliedTransform === false,
    errors,
    'validation report: geometry finding',
  );
  requireFact(
    (report.animations ?? []).filter((animation) => animation.runtime).length ===
      Object.keys(requiredClips).length,
    errors,
    'validation report: runtime clip inventory incomplete',
  );
  for (const animation of report.animations ?? []) {
    if (!animation.runtime) continue;
    requireFact(
      animation.rootTranslationMeters <= 0.005 && animation.rootYawDegrees <= 0.5,
      errors,
      `${animation.action}: root drift exceeded`,
    );
  }
  for (const budget of report.budgets ?? [])
    requireFact(budget.pass === true, errors, `validation report: budget ${budget.metric} failed`);

  const featureBinaryBytes = retainedBinaries.reduce(
    (total, path) => total + statSync(path).size,
    0,
  );
  for (const path of retainedBinaries) {
    const cap =
      path.toLowerCase().endsWith('.png') || path.toLowerCase().endsWith('.webp')
        ? 2 * 2 ** 20
        : 10 * 2 ** 20;
    requireFact(
      statSync(path).size <= cap,
      errors,
      `binary policy: ${relative(repositoryRoot, path)} exceeds ${cap / 2 ** 20} MiB`,
    );
  }
  requireFact(
    featureBinaryBytes <= 20 * 2 ** 20,
    errors,
    'binary policy: MK-006B retained payload exceeds 20 MiB',
  );
  const cumulativeBinaryBytes = allFighterBinaryRoots
    .flatMap(listBinaryFiles)
    .reduce((total, path) => total + statSync(path).size, 0);
  facts.binary = {
    files: retainedBinaries.length,
    bytes: featureBinaryBytes,
    cumulativeFighterBytes: cumulativeBinaryBytes,
  };

  if (isPlainObject(evidence)) {
    requireFact(
      evidence.feature === 'MK-006B' && evidence.result === 'pass',
      errors,
      'evidence: feature/result mismatch',
    );
    requireFact(
      evidence.fighterAsset?.glbSha256 === manifest.glb?.sha256,
      errors,
      'evidence: GLB checksum mismatch',
    );
    requireFact(
      evidence.fighterAsset?.manifestSha256 === sha256(readFileSync(manifestPath)),
      errors,
      'evidence: manifest checksum mismatch',
    );
    const clients = evidence.fighterAsset?.clients;
    requireFact(
      Array.isArray(clients) && clients.length === 2,
      errors,
      'evidence: two clients required',
    );
    if (Array.isArray(clients)) {
      requireFact(
        clients.some((client) => client.graphicsApi === 'webgpu' && client.platformClass === 'mac'),
        errors,
        'evidence: Mac/WebGPU client missing',
      );
      requireFact(
        clients.some(
          (client) => client.graphicsApi === 'webgl2' && client.platformClass === 'windows',
        ),
        errors,
        'evidence: Windows/WebGL2 client missing',
      );
      for (const client of clients) {
        requireFact(
          client.status === 'ready' &&
            client.loadCount === 1 &&
            client.fetchCount === 1 &&
            client.instanceCount === 2 &&
            client.maxBelow30Ms <= 5_000,
          errors,
          `evidence: ${client.role ?? 'client'} load/performance contract failed`,
        );
      }
    }
    requireFact(
      new Set(evidence.fighterAsset?.stateCoverage ?? []).size ===
        Object.keys(requiredClips).length,
      errors,
      'evidence: state coverage incomplete',
    );
    requireFact(
      evidence.fighterAsset?.presentation?.duplicateCues === 0 &&
        evidence.fighterAsset?.presentation?.cameraShakeOffMaxMeters === 0 &&
        evidence.fighterAsset?.presentation?.maxCameraShakeMeters <= 0.08 &&
        evidence.fighterAsset?.presentation?.maxHitStopMs <= 70,
      errors,
      'evidence: presentation bounds failed',
    );
    requireFact(
      evidence.fighterAsset?.authority?.eventMismatch === 0 &&
        evidence.fighterAsset?.authority?.resourceMismatch === 0 &&
        evidence.fighterAsset?.authority?.resultMismatch === 0,
      errors,
      'evidence: authority mismatch',
    );
    requireFact(
      evidence.windowsRoute?.physicalAttempted === true &&
        ['physical', 'vm-fallback'].includes(evidence.windowsRoute?.used),
      errors,
      'evidence: Windows route hierarchy missing',
    );
  }

  facts.assetId = manifest.assetId;
  facts.assetVersion = manifest.assetVersion;
  facts.pipelineVersion = manifest.pipelineVersion;
  facts.decodedTextureBytes = decodedTextureBytes;
  facts.stateCount = Object.keys(requiredClips).length;
  return { errors, facts };
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = validateRosterAssetPackage({
    requireEvidence: process.argv.includes('--require-evidence'),
  });
  if (result.errors.length > 0) {
    for (const error of result.errors) process.stderr.write(`ERROR ${error}\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write(`${JSON.stringify({ result: 'pass', ...result.facts }, null, 2)}\n`);
  }
}
