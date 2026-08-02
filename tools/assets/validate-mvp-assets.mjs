#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';

const repositoryRoot = resolve(import.meta.dirname, '../..');
const readJson = (path) => JSON.parse(readFileSync(resolve(repositoryRoot, path), 'utf8'));
const fail = (message) => {
  throw new Error(`MK-006D asset validation failed: ${message}`);
};
const assert = (condition, message) => {
  if (!condition) fail(message);
};
const safePath = (path, label) => {
  assert(typeof path === 'string' && path.length > 0, `${label}.empty`);
  assert(
    !isAbsolute(path) && !path.includes('\\') && !path.split('/').includes('..'),
    `${label}.unsafe`,
  );
  assert(!path.includes('://'), `${label}.remote`);
};
const exactKeys = (value, expected, label) => {
  const actual = Object.keys(value).sort();
  const sorted = [...expected].sort();
  assert(
    actual.length === sorted.length && actual.every((key, index) => key === sorted[index]),
    `${label}.keys`,
  );
};

const arena = readJson('apps/web/public/assets/arena/broken-meridian/manifest.json');
exactKeys(
  arena,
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
  'arena',
);
assert(
  arena.schemaVersion === 'mk006d-arena-v1' && arena.arenaId === 'broken-meridian',
  'arena.identity',
);
assert(arena.bounds.halfWidth === 8 && arena.bounds.halfDepth === 5, 'arena.authoritativeBounds');
assert(
  arena.layers.every((layer) => layer.collision === false),
  'arena.decorativeCollision',
);
assert(arena.budgets.newBinaryBytes === 0, 'arena.binaryBudget');
safePath(arena.provenancePath, 'arena.provenancePath');

const presentation = readJson('apps/web/public/assets/presentation/mk006d-presentation.json');
const presentationRoles = [
  'impact-light',
  'impact-heavy',
  'block',
  'guard-break',
  'countdown',
  'fight',
  'ko',
  'round-result',
  'victory',
  'defeat',
  'reset',
];
assert(presentation.schemaVersion === 'mk006d-presentation-v1', 'presentation.schemaVersion');
assert(
  presentationRoles.every((role) => presentation.cues[role] !== undefined),
  'presentation.inventory',
);
assert(Object.keys(presentation.cues).length === presentationRoles.length, 'presentation.extraCue');
for (const cue of Object.values(presentation.cues)) {
  assert(
    cue.lifetimeMs <= 260 && cue.hitStopMs <= 70 && cue.shakeMeters <= 0.08 && cue.shakeMs <= 90,
    'presentation.bounds',
  );
}

function waveform(kind, phase) {
  if (kind === 'sine') return Math.sin(phase);
  if (kind === 'triangle') return (2 / Math.PI) * Math.asin(Math.sin(phase));
  return Math.sin(phase) >= 0 ? 1 : -1;
}
function canonicalBytes(cue) {
  const pcm = new Int16Array(cue.frames);
  let noiseState = cue.recipe.seed >>> 0;
  for (let frame = 0; frame < pcm.length; frame += 1) {
    const seconds = frame / cue.sampleRate;
    const elapsedMs = seconds * 1000;
    const remainingMs = cue.recipe.durationMs - elapsedMs;
    const attack = cue.recipe.attackMs === 0 ? 1 : Math.min(1, elapsedMs / cue.recipe.attackMs);
    const release =
      cue.recipe.releaseMs === 0 ? 1 : Math.min(1, remainingMs / cue.recipe.releaseMs);
    const envelope = Math.max(0, Math.min(attack, release));
    const modulation =
      cue.recipe.modulationHz === 0
        ? 1
        : 0.82 + Math.sin(seconds * Math.PI * 2 * cue.recipe.modulationHz) * 0.18;
    let tonal = 0;
    for (const frequency of cue.recipe.frequencies)
      tonal += waveform(cue.recipe.waveform, seconds * Math.PI * 2 * frequency);
    tonal /= cue.recipe.frequencies.length;
    noiseState = (Math.imul(noiseState, 1664525) + 1013904223) >>> 0;
    const noise = (noiseState / 0xffffffff) * 2 - 1;
    const sample =
      (tonal * (1 - cue.recipe.noiseMix) + noise * cue.recipe.noiseMix) *
      envelope *
      modulation *
      0.86;
    pcm[frame] = Math.round(Math.min(1, Math.max(-1, sample)) * 32767);
  }
  const bytes = Buffer.alloc(pcm.length * 2);
  for (let index = 0; index < pcm.length; index += 1)
    bytes.writeInt16LE(pcm[index] ?? 0, index * 2);
  return bytes;
}

const audio = readJson('apps/web/public/assets/audio/mk006d-audio.json');
const audioRoles = [
  'ui.navigate',
  'ui.confirm',
  'ui.cancel',
  'impact.light',
  'impact.heavy',
  'impact.blocked',
  'impact.guard-break',
  'locomotion.footstep',
  'match.countdown',
  'match.fight',
  'match.round-result',
  'match.ko',
  'match.victory',
  'match.defeat',
  'arena.ambient',
];
assert(
  audio.schemaVersion === 'mk006d-audio-v1' && audio.budgets.encodedGitBytes === 0,
  'audio.identityBudget',
);
assert(
  audio.cues.length === audioRoles.length &&
    audioRoles.every((role) => audio.cues.some((cue) => cue.id === role)),
  'audio.inventory',
);
let decodedBytes = 0;
for (const cue of audio.cues) {
  assert(cue.fallback === 'silence' && cue.generator === 'mk006d-pcm-v1', `audio.${cue.id}.policy`);
  const bytes = canonicalBytes(cue);
  decodedBytes += bytes.length;
  assert(bytes.length === cue.decodedBytes, `audio.${cue.id}.bytes`);
  assert(
    createHash('sha256').update(bytes).digest('hex') === cue.canonicalPcmSha256,
    `audio.${cue.id}.checksum`,
  );
}
const ambientCue = audio.cues.find((cue) => cue.id === 'arena.ambient');
assert(
  ambientCue.bus === 'music' &&
    ambientCue.loop === false &&
    ambientCue.gain === 0 &&
    ambientCue.recipe.noiseMix === 0,
  'audio.ambientExplicitSilenceFallback',
);
assert(decodedBytes <= audio.budgets.maxDecodedBytes, 'audio.decodedBudget');
safePath(audio.provenancePath, 'audio.provenancePath');

for (const path of [arena.provenancePath, audio.provenancePath]) {
  const provenance = readJson(path);
  assert(provenance.redistributionAllowed === true, `${path}.redistribution`);
  assert(provenance.officialExtractedAssets === false, `${path}.officialExtractedAssets`);
  assert(provenance.paidOrCredentialedServices === false, `${path}.paidOrCredentialedServices`);
  assert(provenance.externalContentAssets === false, `${path}.externalContentAssets`);
  assert(
    JSON.stringify(provenance).match(/(ghp_|github_pat_|AKIA|BEGIN PRIVATE KEY)/u) === null,
    `${path}.secret`,
  );
}

const local = readJson('assets/local/mk006d-local-assets.json');
assert(local.policy.newRegularGitBinaryBytes === 0, 'local.binaryBudget');
assert(local.newHeavyEntries.length === 0, 'local.newHeavyEntries');
safePath(local.inheritedManifest, 'local.inheritedManifest');
for (const generated of local.generatedPackages)
  safePath(generated.generatorPath, `${generated.packageId}.generatorPath`);

const trackedCandidatePaths = [
  'apps/web/public/assets/arena/broken-meridian/manifest.json',
  'apps/web/public/assets/presentation/mk006d-presentation.json',
  'apps/web/public/assets/audio/mk006d-audio.json',
  arena.provenancePath,
  audio.provenancePath,
  'assets/local/mk006d-local-assets.json',
];
for (const path of trackedCandidatePaths) {
  const resolved = resolve(repositoryRoot, path);
  const within = relative(repositoryRoot, resolved);
  assert(within !== '..' && !within.startsWith(`..${sep}`), `${path}.escape`);
  assert(statSync(resolved).isFile(), `${path}.missing`);
  assert(
    !['.glb', '.blend', '.png', '.webp', '.wav', '.mp3', '.ogg'].includes(
      extname(path).toLowerCase(),
    ),
    `${path}.binary`,
  );
}

console.log(
  `MK-006D assets PASS: arena=${arena.arenaId}@${arena.version}, presentation=${presentation.version}, audio=${audio.cues.length} cues/${decodedBytes} decoded bytes, newGitBinaryBytes=0`,
);
