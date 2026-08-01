#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const toolDirectory = dirname(fileURLToPath(import.meta.url));
export const repositoryRoot = resolve(toolDirectory, '../..');

export const manifestPath = resolve(
  repositoryRoot,
  'apps/web/public/assets/fighters/prototype-vanguard/manifest.json',
);
export const provenancePath = resolve(
  repositoryRoot,
  'assets/fighters/prototype-vanguard/provenance.json',
);
export const reportPath = resolve(
  repositoryRoot,
  'assets/fighters/prototype-vanguard/reports/validation-report.json',
);
export const evidenceRecordPath = resolve(repositoryRoot, 'tests/evidence/mk006a-2026-08-01.json');

export const requiredClips = Object.freeze({
  idle: 'PV_idle',
  forward: 'PV_locomotion_forward',
  backward: 'PV_locomotion_backward',
  strafeLeft: 'PV_strafe_left',
  strafeRight: 'PV_strafe_right',
  turn: 'PV_turn',
  light: 'PV_attack_light',
  heavy: 'PV_attack_heavy',
  block: 'PV_block_idle',
  blockedHit: 'PV_hit_blocked',
  hit: 'PV_hit_normal',
  knockout: 'PV_knockout',
  reset: 'PV_round_reset',
});

export const requiredBones = Object.freeze([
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
]);

const retainedBinaryRoots = [
  resolve(repositoryRoot, 'assets/fighters/prototype-vanguard'),
  resolve(repositoryRoot, 'apps/web/public/assets/fighters/prototype-vanguard'),
];
const allowedBinaryExtensions = /\.(?:blend|glb|png|webp)$/iu;
const secretPattern =
  /(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----|(?:api[_-]?key|access[_-]?token|client[_-]?secret|password)\s*[=:]\s*["'][^"']{8,})/iu;
const absolutePathPattern = /(?:\/[Uu]sers\/|[A-Za-z]:\\|file:\/\/|\.\.\/)/u;

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function readJson(path, errors, label) {
  if (!existsSync(path)) {
    errors.push(`${label}: missing ${relative(repositoryRoot, path)}`);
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
  const rootPrefix = `${repositoryRoot}${sep}`;
  if (resolved !== repositoryRoot && !resolved.startsWith(rootPrefix)) {
    errors.push(`${label}: path escapes repository`);
    return undefined;
  }
  return resolved;
}

function validateFileFact(fileFact, errors, label, options = {}) {
  requireFact(isPlainObject(fileFact), errors, `${label}: missing file fact`);
  if (!isPlainObject(fileFact)) return undefined;
  const resolved = resolveRepositoryPath(
    fileFact.repositoryPath,
    errors,
    `${label}.repositoryPath`,
  );
  if (resolved === undefined || !existsSync(resolved)) {
    if (resolved !== undefined) errors.push(`${label}: missing ${fileFact.repositoryPath}`);
    return resolved;
  }
  const buffer = readFileSync(resolved);
  requireFact(buffer.length > 0, errors, `${label}: file is empty`);
  requireFact(fileFact.bytes === buffer.length, errors, `${label}: byte size mismatch`);
  requireFact(fileFact.sha256 === sha256(buffer), errors, `${label}: SHA-256 mismatch`);
  if (options.maxBytes !== undefined) {
    requireFact(
      buffer.length <= options.maxBytes,
      errors,
      `${label}: exceeds ${options.maxBytes} bytes`,
    );
  }
  if (buffer.subarray(0, 32).toString('utf8').startsWith('version https://git-lfs.github.com')) {
    errors.push(`${label}: Git LFS pointer is not allowed in MK-006A`);
  }
  return resolved;
}

function parsePng(path, errors, label) {
  if (!existsSync(path)) return undefined;
  const buffer = readFileSync(path);
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buffer.subarray(0, 8).equals(pngSignature) || buffer.toString('ascii', 12, 16) !== 'IHDR') {
    errors.push(`${label}: invalid PNG header`);
    return undefined;
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bytes: buffer.length };
}

export function parseGlb(buffer) {
  if (buffer.length < 20) throw new Error('GLB is shorter than its header and first chunk');
  if (buffer.toString('ascii', 0, 4) !== 'glTF') throw new Error('GLB magic is not glTF');
  const version = buffer.readUInt32LE(4);
  const declaredLength = buffer.readUInt32LE(8);
  if (version !== 2) throw new Error(`GLB version ${version} is unsupported`);
  if (declaredLength !== buffer.length) throw new Error('GLB declared length does not match file');
  let offset = 12;
  const chunks = [];
  while (offset < buffer.length) {
    if (offset + 8 > buffer.length) throw new Error('GLB chunk header is truncated');
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    offset += 8;
    if (offset + length > buffer.length) throw new Error('GLB chunk payload is truncated');
    chunks.push({ type, data: buffer.subarray(offset, offset + length) });
    offset += length;
  }
  const jsonChunks = chunks.filter((chunk) => chunk.type === 0x4e4f534a);
  const binChunks = chunks.filter((chunk) => chunk.type === 0x004e4942);
  if (jsonChunks.length !== 1)
    throw new Error(`Expected one JSON chunk, found ${jsonChunks.length}`);
  if (binChunks.length !== 1) throw new Error(`Expected one BIN chunk, found ${binChunks.length}`);
  let jsonText = jsonChunks[0].data.toString('utf8');
  while (
    jsonText.length > 0 &&
    (jsonText.endsWith(' ') || jsonText.charCodeAt(jsonText.length - 1) === 0)
  ) {
    jsonText = jsonText.slice(0, -1);
  }
  return {
    json: JSON.parse(jsonText),
    binaryChunk: binChunks[0].data,
    binaryBytes: binChunks[0].data.length,
  };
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

function readComponent(buffer, byteOffset, componentType) {
  switch (componentType) {
    case 5120:
      return buffer.readInt8(byteOffset);
    case 5121:
      return buffer.readUInt8(byteOffset);
    case 5122:
      return buffer.readInt16LE(byteOffset);
    case 5123:
      return buffer.readUInt16LE(byteOffset);
    case 5125:
      return buffer.readUInt32LE(byteOffset);
    case 5126:
      return buffer.readFloatLE(byteOffset);
    default:
      throw new Error(`unsupported accessor componentType ${componentType}`);
  }
}

function readAccessor(json, binaryChunk, accessorIndex) {
  const accessor = json.accessors?.[accessorIndex];
  if (!isPlainObject(accessor)) throw new Error(`accessor ${accessorIndex} is missing`);
  if (accessor.sparse !== undefined) {
    throw new Error(`accessor ${accessorIndex} uses unsupported sparse storage`);
  }
  const view = json.bufferViews?.[accessor.bufferView];
  if (!isPlainObject(view)) throw new Error(`accessor ${accessorIndex} has no bufferView`);
  if (Number(view.buffer ?? 0) !== 0) {
    throw new Error(`accessor ${accessorIndex} references an external buffer`);
  }
  const componentCount = accessorComponentCounts[accessor.type];
  const componentSize = accessorComponentSizes[accessor.componentType];
  if (componentCount === undefined || componentSize === undefined) {
    throw new Error(`accessor ${accessorIndex} has an unsupported layout`);
  }
  const elementBytes = componentCount * componentSize;
  const stride = Number(view.byteStride ?? elementBytes);
  const count = Number(accessor.count);
  const start = Number(view.byteOffset ?? 0) + Number(accessor.byteOffset ?? 0);
  if (!Number.isSafeInteger(count) || count < 0 || stride < elementBytes || start < 0) {
    throw new Error(`accessor ${accessorIndex} has an invalid range`);
  }
  const end = count === 0 ? start : start + (count - 1) * stride + elementBytes;
  const viewEnd = Number(view.byteOffset ?? 0) + Number(view.byteLength ?? 0);
  if (end > viewEnd || end > binaryChunk.length) {
    throw new Error(`accessor ${accessorIndex} exceeds its binary range`);
  }
  const values = new Array(count);
  for (let element = 0; element < count; element += 1) {
    const components = new Array(componentCount);
    for (let component = 0; component < componentCount; component += 1) {
      const value = readComponent(
        binaryChunk,
        start + element * stride + component * componentSize,
        accessor.componentType,
      );
      if (!Number.isFinite(value)) {
        throw new Error(`accessor ${accessorIndex} contains a non-finite value`);
      }
      components[component] = value;
    }
    values[element] = components;
  }
  return { accessor, values };
}

function validateGlbNumericInventory(json, binaryChunk, errors) {
  for (const [index, accessor] of (json.accessors ?? []).entries()) {
    for (const [label, values] of [
      ['min', accessor.min],
      ['max', accessor.max],
    ]) {
      if (values === undefined) continue;
      requireFact(
        Array.isArray(values) && values.every(Number.isFinite),
        errors,
        `GLB: accessor ${index} ${label} contains a non-finite value`,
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
        `GLB: primitive ${primitiveIndex} is missing ${semantic}`,
      );
    }
    const weightAccessor = primitive.attributes?.WEIGHTS_0;
    if (!Number.isInteger(weightAccessor)) continue;
    try {
      const { values } = readAccessor(json, binaryChunk, weightAccessor);
      for (const [vertexIndex, weights] of values.entries()) {
        const sum = weights.reduce((total, value) => total + value, 0);
        requireFact(
          Math.abs(sum - 1) <= 0.001,
          errors,
          `GLB: primitive ${primitiveIndex} vertex ${vertexIndex} weights are not normalized`,
        );
      }
    } catch {
      // The accessor-level error above is the canonical failure.
    }
  }
}

function glbFacts(json) {
  const accessors = Array.isArray(json.accessors) ? json.accessors : [];
  const meshes = Array.isArray(json.meshes) ? json.meshes : [];
  const primitives = meshes.flatMap((mesh) =>
    Array.isArray(mesh.primitives) ? mesh.primitives : [],
  );
  const positionAccessorIndices = primitives
    .map((primitive) => primitive.attributes?.POSITION)
    .filter((index) => Number.isInteger(index));
  const vertices = positionAccessorIndices.reduce(
    (total, index) => total + Number(accessors[index]?.count ?? 0),
    0,
  );
  const triangles = primitives.reduce((total, primitive) => {
    const accessor = accessors[primitive.indices];
    return total + Math.floor(Number(accessor?.count ?? 0) / 3);
  }, 0);
  return {
    scenes: Array.isArray(json.scenes) ? json.scenes.length : 0,
    nodes: Array.isArray(json.nodes) ? json.nodes.length : 0,
    meshes: meshes.length,
    primitives: primitives.length,
    materials: Array.isArray(json.materials) ? json.materials.length : 0,
    textures: Array.isArray(json.textures) ? json.textures.length : 0,
    images: Array.isArray(json.images) ? json.images.length : 0,
    skins: Array.isArray(json.skins) ? json.skins.length : 0,
    animations: Array.isArray(json.animations) ? json.animations.length : 0,
    vertices,
    triangles,
  };
}

function listBinaryFiles(root) {
  if (!existsSync(root)) return [];
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(root, entry.name);
    if (entry.isDirectory()) return listBinaryFiles(path);
    return allowedBinaryExtensions.test(entry.name) ? [path] : [];
  });
}

export function validateAssetPackage() {
  const errors = [];
  const facts = {};
  const manifest = readJson(manifestPath, errors, 'manifest');
  const provenance = readJson(provenancePath, errors, 'provenance');
  const report = readJson(reportPath, errors, 'validation report');
  const evidence = readJson(evidenceRecordPath, errors, 'cross-platform evidence');

  if (
    !isPlainObject(manifest) ||
    !isPlainObject(provenance) ||
    !isPlainObject(report) ||
    !isPlainObject(evidence)
  ) {
    return { errors, facts };
  }

  requireExactKeys(
    manifest,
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
    errors,
    'manifest',
  );
  requireExactKeys(
    manifest.glb,
    ['url', 'repositoryPath', 'bytes', 'sha256'],
    errors,
    'manifest.glb',
  );
  requireExactKeys(
    manifest.source,
    ['repositoryPath', 'bytes', 'sha256'],
    errors,
    'manifest.source',
  );
  requireExactKeys(
    manifest.coordinateSystem,
    ['unit', 'up', 'forward', 'rootMotion', 'pivot', 'heightMeters'],
    errors,
    'manifest.coordinateSystem',
  );
  requireExactKeys(manifest.bounds, ['min', 'max'], errors, 'manifest.bounds');
  requireExactKeys(
    manifest.geometry,
    ['meshes', 'primitives', 'materialSlots', 'vertices', 'triangles'],
    errors,
    'manifest.geometry',
  );
  requireExactKeys(
    manifest.skeleton,
    ['armatureName', 'skinName', 'rootBone', 'bones', 'deformBones', 'maxInfluences'],
    errors,
    'manifest.skeleton',
  );
  requireExactKeys(
    manifest.budgets,
    ['glbBytes', 'sourceBytes', 'triangles', 'vertices', 'materialSlots', 'decodedTextureBytes'],
    errors,
    'manifest.budgets',
  );
  requireExactKeys(manifest.clips, Object.keys(requiredClips), errors, 'manifest.clips');
  for (const semantic of Object.keys(requiredClips)) {
    requireExactKeys(
      manifest.clips?.[semantic],
      ['action', 'blendInSeconds', 'durationSeconds', 'loop', 'rootMotion'],
      errors,
      `manifest.clips.${semantic}`,
    );
  }
  requireExactKeys(manifest.variants, ['amber', 'cyan'], errors, 'manifest.variants');
  for (const variant of ['amber', 'cyan']) {
    requireExactKeys(
      manifest.variants?.[variant],
      ['accent'],
      errors,
      `manifest.variants.${variant}`,
    );
  }
  requireExactKeys(
    manifest.fallback,
    ['type', 'heightMeters', 'radiusMeters'],
    errors,
    'manifest.fallback',
  );
  for (const [index, texture] of (manifest.textures ?? []).entries()) {
    requireExactKeys(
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
      errors,
      `manifest.textures[${index}]`,
    );
  }

  requireFact(manifest.schemaVersion === 1, errors, 'manifest: unsupported schemaVersion');
  requireFact(manifest.assetId === 'prototype-vanguard', errors, 'manifest: wrong assetId');
  requireFact(typeof manifest.assetVersion === 'string', errors, 'manifest: assetVersion missing');
  requireFact(
    manifest.pipelineVersion === 'mk006a-blender-1',
    errors,
    'manifest: wrong pipelineVersion',
  );
  requireFact(
    manifest.glb?.url === '/assets/fighters/prototype-vanguard/prototype-vanguard.glb',
    errors,
    'manifest: GLB public URL mismatch',
  );
  requireFact(
    manifest.coordinateSystem?.unit === 'meter' &&
      manifest.coordinateSystem?.up === '+Y' &&
      manifest.coordinateSystem?.rootMotion === 'none' &&
      manifest.coordinateSystem?.pivot === 'ground-between-feet',
    errors,
    'manifest: coordinate/root-motion policy mismatch',
  );
  requireFact(
    Math.abs(Number(manifest.coordinateSystem?.heightMeters ?? 0) - 2) <= 0.02,
    errors,
    'manifest: height is outside 2.00 ± 0.02 m',
  );

  const glbPath = validateFileFact(manifest.glb, errors, 'manifest.glb', {
    maxBytes: 10 * 2 ** 20,
  });
  validateFileFact(manifest.source, errors, 'manifest.source', { maxBytes: 10 * 2 ** 20 });

  const textures = Array.isArray(manifest.textures) ? manifest.textures : [];
  requireFact(textures.length === 3, errors, 'manifest: exactly three texture maps are required');
  const textureSemantics = new Set();
  let decodedTextureBytes = 0;
  for (const [index, texture] of textures.entries()) {
    const label = `manifest.textures[${index}]`;
    textureSemantics.add(texture.semantic);
    const path = validateFileFact(texture, errors, label, { maxBytes: 2 * 2 ** 20 });
    if (path !== undefined && existsSync(path)) {
      const png = parsePng(path, errors, label);
      if (png !== undefined) {
        requireFact(
          texture.width === png.width && texture.height === png.height,
          errors,
          `${label}: dimensions mismatch`,
        );
        requireFact(png.width === 512 && png.height === 512, errors, `${label}: expected 512x512`);
        decodedTextureBytes += png.width * png.height * 4;
      }
    }
    requireFact(texture.embedded === true, errors, `${label}: GLB embedding must be true`);
  }
  for (const semantic of ['baseColor', 'normal', 'metallicRoughness']) {
    requireFact(textureSemantics.has(semantic), errors, `manifest: missing ${semantic} texture`);
  }
  requireFact(decodedTextureBytes <= 4 * 2 ** 20, errors, 'textures: decoded memory exceeds 4 MiB');

  const clipNames = new Set();
  for (const [semantic, action] of Object.entries(requiredClips)) {
    const definition = manifest.clips?.[semantic];
    requireFact(isPlainObject(definition), errors, `manifest: missing clip ${semantic}`);
    if (!isPlainObject(definition)) continue;
    requireFact(definition.action === action, errors, `manifest: ${semantic} action mismatch`);
    requireFact(definition.rootMotion === 'none', errors, `manifest: ${semantic} has root motion`);
    requireFact(
      typeof definition.loop === 'boolean',
      errors,
      `manifest: ${semantic} loop flag missing`,
    );
    requireFact(
      Number(definition.durationSeconds) > 0,
      errors,
      `manifest: ${semantic} duration invalid`,
    );
    clipNames.add(definition.action);
  }
  requireFact(
    clipNames.size === Object.keys(requiredClips).length,
    errors,
    'manifest: clip actions are not unique',
  );

  const declaredBones = new Set(manifest.skeleton?.bones ?? []);
  for (const bone of requiredBones) {
    requireFact(declaredBones.has(bone), errors, `manifest: required bone ${bone} missing`);
  }
  requireFact(
    Number(manifest.skeleton?.deformBones) <= 32,
    errors,
    'manifest: deform bone cap exceeded',
  );
  requireFact(manifest.skeleton?.maxInfluences <= 4, errors, 'manifest: influence cap exceeded');
  requireFact(manifest.geometry?.triangles <= 12_000, errors, 'manifest: triangle cap exceeded');
  requireFact(manifest.geometry?.vertices <= 8_000, errors, 'manifest: vertex cap exceeded');
  requireFact(
    manifest.geometry?.materialSlots <= 4,
    errors,
    'manifest: material-slot cap exceeded',
  );
  requireFact(
    manifest.geometry?.primitives <= 4,
    errors,
    'manifest: draw-call/primitive cap exceeded',
  );
  requireFact(isPlainObject(manifest.variants?.amber), errors, 'manifest: amber variant missing');
  requireFact(isPlainObject(manifest.variants?.cyan), errors, 'manifest: cyan variant missing');
  requireFact(manifest.fallback?.type === 'capsule', errors, 'manifest: capsule fallback missing');

  let parsedGlb;
  if (glbPath !== undefined && existsSync(glbPath)) {
    try {
      parsedGlb = parseGlb(readFileSync(glbPath));
      const jsonText = JSON.stringify(parsedGlb.json);
      requireFact(!secretPattern.test(jsonText), errors, 'GLB: secret-like content found');
      requireFact(
        !absolutePathPattern.test(jsonText),
        errors,
        'GLB: absolute or parent path found',
      );
      for (const [index, buffer] of (parsedGlb.json.buffers ?? []).entries()) {
        requireFact(buffer.uri === undefined, errors, `GLB: buffer ${index} is external`);
      }
      for (const [index, image] of (parsedGlb.json.images ?? []).entries()) {
        requireFact(image.uri === undefined, errors, `GLB: image ${index} is external`);
        requireFact(
          Number.isInteger(image.bufferView),
          errors,
          `GLB: image ${index} is not embedded`,
        );
      }
      validateGlbNumericInventory(parsedGlb.json, parsedGlb.binaryChunk, errors);
      requireFact(
        (parsedGlb.json.cameras ?? []).length === 0,
        errors,
        'GLB: cameras are forbidden',
      );
      const names = new Set((parsedGlb.json.nodes ?? []).map((node) => node.name));
      for (const bone of requiredBones)
        requireFact(names.has(bone), errors, `GLB: node ${bone} missing`);
      const animationNames = new Set(
        (parsedGlb.json.animations ?? []).map((animation) => animation.name),
      );
      for (const action of Object.values(requiredClips)) {
        requireFact(animationNames.has(action), errors, `GLB: animation ${action} missing`);
      }
      const actual = glbFacts(parsedGlb.json);
      facts.glb = actual;
      requireFact(actual.scenes >= 1, errors, 'GLB: scene missing');
      requireFact(actual.meshes >= 1, errors, 'GLB: mesh missing');
      requireFact(actual.skins >= 1, errors, 'GLB: skin missing');
      requireFact(actual.images === 3, errors, 'GLB: expected exactly three embedded images');
      requireFact(
        actual.triangles === manifest.geometry?.triangles,
        errors,
        'GLB: triangle fact mismatch',
      );
      requireFact(
        actual.vertices === manifest.geometry?.vertices,
        errors,
        'GLB: vertex fact mismatch',
      );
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
    } catch (error) {
      errors.push(`GLB: ${error instanceof Error ? error.message : 'parse failure'}`);
    }
  }

  requireFact(provenance.schemaVersion === 1, errors, 'provenance: unsupported schemaVersion');
  requireFact(provenance.assetId === manifest.assetId, errors, 'provenance: assetId mismatch');
  requireFact(
    provenance.assetVersion === manifest.assetVersion,
    errors,
    'provenance: assetVersion mismatch',
  );
  const entries = Array.isArray(provenance.entries) ? provenance.entries : [];
  const entryPaths = new Set(entries.map((entry) => entry.path));
  const retainedBinaryFiles = retainedBinaryRoots.flatMap(listBinaryFiles);
  const requiredProvenancePaths = [
    manifest.glb?.repositoryPath,
    manifest.source?.repositoryPath,
    ...textures.map((texture) => texture.repositoryPath),
    'assets/fighters/prototype-vanguard/renders/turnaround.png',
    'assets/fighters/prototype-vanguard/renders/deformation-sheet.png',
    'assets/fighters/prototype-vanguard/reports/validation-report.json',
    'tools/blender/build_test_fighter.py',
    'tools/blender/fighter_pipeline.py',
    'tools/blender/validate_test_fighter.py',
    'tools/assets/validate-fighter-assets.mjs',
    'tests/evidence/run-two-client.cjs',
    'tests/evidence/mk006a-2026-08-01.json',
    ...retainedBinaryFiles.map((path) => relative(repositoryRoot, path)),
  ];
  for (const path of requiredProvenancePaths) {
    requireFact(entryPaths.has(path), errors, `provenance: missing entry for ${path}`);
  }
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
      `provenance.entries[${index}]: redistribution is not reviewable`,
    );
    if (entry.path?.startsWith('http')) continue;
    const path = resolveRepositoryPath(entry.path, errors, `provenance.entries[${index}].path`);
    if (path !== undefined && existsSync(path) && entry.sha256 !== undefined) {
      requireFact(
        entry.sha256 === sha256(readFileSync(path)),
        errors,
        `provenance.entries[${index}]: SHA-256 mismatch`,
      );
    }
  }

  requireFact(report.schemaVersion === 1, errors, 'validation report: unsupported schemaVersion');
  requireFact(report.assetId === manifest.assetId, errors, 'validation report: assetId mismatch');
  requireFact(
    report.assetVersion === manifest.assetVersion,
    errors,
    'validation report: assetVersion mismatch',
  );
  requireFact(
    report.pipelineVersion === manifest.pipelineVersion,
    errors,
    'validation report: pipelineVersion mismatch',
  );
  requireFact(report.result === 'pass', errors, 'validation report: result is not pass');
  requireFact(
    (report.findings ?? []).length === 0,
    errors,
    'validation report: unresolved findings exist',
  );
  requireFact(
    report.rig?.unweightedVertices === 0,
    errors,
    'validation report: unweighted vertices exist',
  );
  requireFact(
    report.rig?.excessInfluenceVertices === 0,
    errors,
    'validation report: influence cap exceeded',
  );
  requireFact(
    report.rig?.nonNormalizedVertices === 0,
    errors,
    'validation report: non-normalized weights exist',
  );
  requireFact(
    report.geometry?.nonManifoldEdges === 0,
    errors,
    'validation report: non-manifold edges exist',
  );
  requireFact(
    report.geometry?.degenerateFaces === 0,
    errors,
    'validation report: degenerate faces exist',
  );
  requireFact(
    report.geometry?.looseVertices === 0,
    errors,
    'validation report: loose vertices exist',
  );
  for (const animation of report.animations ?? []) {
    if (animation.runtime === false) continue;
    requireFact(
      animation.rootTranslationMeters <= 0.005,
      errors,
      `${animation.action}: root translation exceeds budget`,
    );
    requireFact(
      animation.rootYawDegrees <= 0.5,
      errors,
      `${animation.action}: root yaw exceeds budget`,
    );
  }
  for (const budget of report.budgets ?? []) {
    requireFact(budget.pass === true, errors, `validation report: budget ${budget.metric} failed`);
  }

  const totalBinaryBytes = retainedBinaryFiles.reduce(
    (total, path) => total + statSync(path).size,
    0,
  );
  for (const path of retainedBinaryFiles) {
    const repositoryPath = relative(repositoryRoot, path);
    const imageCap = repositoryPath.endsWith('.png') ? 2 * 2 ** 20 : 10 * 2 ** 20;
    requireFact(
      statSync(path).size <= imageCap,
      errors,
      `binary policy: ${repositoryPath} exceeds ${imageCap / 2 ** 20} MiB`,
    );
  }
  requireFact(
    totalBinaryBytes <= 20 * 2 ** 20,
    errors,
    'binary policy: retained payload exceeds 20 MiB',
  );
  facts.binary = { files: retainedBinaryFiles.length, bytes: totalBinaryBytes };
  requireFact(evidence.feature === 'MK-006A', errors, 'evidence: wrong feature');
  requireFact(evidence.result === 'pass', errors, 'evidence: result is not pass');
  requireFact(
    evidence.fighterAsset?.glbSha256 === manifest.glb?.sha256,
    errors,
    'evidence: GLB checksum mismatch',
  );
  requireFact(
    evidence.fighterAsset?.clients?.length === 2 &&
      evidence.fighterAsset.clients.every(
        (client) =>
          client.status === 'ready' &&
          client.loadCount === 1 &&
          client.fetchCount === 1 &&
          client.instanceCount === 2 &&
          client.maxBelow30Ms <= 5_000,
      ),
    errors,
    'evidence: client load/performance contract failed',
  );
  requireFact(
    new Set(evidence.fighterAsset?.stateCoverage ?? []).size === Object.keys(requiredClips).length,
    errors,
    'evidence: semantic state coverage is incomplete',
  );
  facts.assetId = manifest.assetId;
  facts.assetVersion = manifest.assetVersion;
  facts.pipelineVersion = manifest.pipelineVersion;
  facts.decodedTextureBytes = decodedTextureBytes;
  return { errors, facts };
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = validateAssetPackage();
  if (result.errors.length > 0) {
    for (const error of result.errors) process.stderr.write(`ERROR ${error}\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write(`${JSON.stringify({ result: 'pass', ...result.facts }, null, 2)}\n`);
  }
}
