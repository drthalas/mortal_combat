export const AUDIO_MANIFEST_URL = '/assets/audio/mk006d-audio.json';
export const AUDIO_SETTINGS_STORAGE_KEY = 'mk006d-audio-settings';

export const audioRoles = [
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
] as const;

export type AudioCueId = (typeof audioRoles)[number];
export type AudioBus = 'music' | 'sfx';

export interface AudioRecipe {
  readonly waveform: 'sine' | 'triangle' | 'square';
  readonly frequencies: readonly number[];
  readonly durationMs: number;
  readonly attackMs: number;
  readonly releaseMs: number;
  readonly noiseMix: number;
  readonly modulationHz: number;
  readonly seed: number;
}

export interface AudioCueDefinition {
  readonly id: AudioCueId;
  readonly bus: AudioBus;
  readonly loop: boolean;
  readonly gain: number;
  readonly maxVoices: number;
  readonly trigger: 'local-ui' | 'authoritative-event' | 'authoritative-phase' | 'scene-ready';
  readonly sampleRate: 22050;
  readonly frames: number;
  readonly decodedBytes: number;
  readonly canonicalPcmSha256: string;
  readonly generator: 'mk006d-pcm-v1';
  readonly recipe: AudioRecipe;
  readonly fallback: 'silence';
  readonly provenanceId: string;
}

export interface AudioDefinition {
  readonly schemaVersion: 'mk006d-audio-v1';
  readonly packageId: 'broken-meridian-original-audio';
  readonly version: string;
  readonly provenancePath: 'assets/audio/mk006d-provenance.json';
  readonly budgets: {
    readonly encodedGitBytes: 0;
    readonly maxDecodedBytes: number;
    readonly maxConcurrentSfx: number;
    readonly maxAmbientVoices: 1;
  };
  readonly cues: readonly AudioCueDefinition[];
}

export interface AudioSettings {
  readonly master: number;
  readonly music: number;
  readonly sfx: number;
  readonly muted: boolean;
}

export const defaultAudioSettings: AudioSettings = Object.freeze({
  master: 0.72,
  music: 0.34,
  sfx: 0.78,
  muted: false,
});

function invariant(condition: boolean, label: string): asserts condition {
  if (!condition) throw new Error(`Invalid MK-006D audio manifest: ${label}`);
}

function record(value: unknown, label: string): Record<string, unknown> {
  invariant(value !== null && typeof value === 'object' && !Array.isArray(value), label);
  return value as Record<string, unknown>;
}

function exactKeys(value: Record<string, unknown>, keys: readonly string[], label: string): void {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  invariant(
    actual.length === expected.length && actual.every((key, index) => key === expected[index]),
    `${label}.keys`,
  );
}

function bounded(value: unknown, minimum: number, maximum: number, label: string): number {
  invariant(
    typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum,
    label,
  );
  return value;
}

function parseRecipe(value: unknown, label: string): AudioRecipe {
  const recipe = record(value, label);
  exactKeys(
    recipe,
    [
      'waveform',
      'frequencies',
      'durationMs',
      'attackMs',
      'releaseMs',
      'noiseMix',
      'modulationHz',
      'seed',
    ],
    label,
  );
  invariant(['sine', 'triangle', 'square'].includes(String(recipe.waveform)), `${label}.waveform`);
  invariant(
    Array.isArray(recipe.frequencies) &&
      recipe.frequencies.length >= 1 &&
      recipe.frequencies.length <= 4 &&
      recipe.frequencies.every(
        (frequency) =>
          typeof frequency === 'number' &&
          Number.isFinite(frequency) &&
          frequency >= 20 &&
          frequency <= 12_000,
      ),
    `${label}.frequencies`,
  );
  const duration = bounded(recipe.durationMs, 30, 8_000, `${label}.durationMs`);
  const attack = bounded(recipe.attackMs, 0, duration, `${label}.attackMs`);
  const release = bounded(recipe.releaseMs, 0, duration, `${label}.releaseMs`);
  invariant(attack + release <= duration, `${label}.envelope`);
  bounded(recipe.noiseMix, 0, 1, `${label}.noiseMix`);
  bounded(recipe.modulationHz, 0, 30, `${label}.modulationHz`);
  bounded(recipe.seed, 1, 2_147_483_647, `${label}.seed`);
  return recipe as unknown as AudioRecipe;
}

export function parseAudioDefinition(value: unknown): AudioDefinition {
  const root = record(value, 'root');
  exactKeys(
    root,
    ['schemaVersion', 'packageId', 'version', 'provenancePath', 'budgets', 'cues'],
    'root',
  );
  invariant(root.schemaVersion === 'mk006d-audio-v1', 'schemaVersion');
  invariant(root.packageId === 'broken-meridian-original-audio', 'packageId');
  invariant(typeof root.version === 'string' && root.version.length >= 3, 'version');
  invariant(root.provenancePath === 'assets/audio/mk006d-provenance.json', 'provenancePath');
  const budgets = record(root.budgets, 'budgets');
  exactKeys(
    budgets,
    ['encodedGitBytes', 'maxDecodedBytes', 'maxConcurrentSfx', 'maxAmbientVoices'],
    'budgets',
  );
  invariant(budgets.encodedGitBytes === 0, 'budgets.encodedGitBytes');
  bounded(budgets.maxDecodedBytes, 1, 8 * 1024 * 1024, 'budgets.maxDecodedBytes');
  bounded(budgets.maxConcurrentSfx, 1, 8, 'budgets.maxConcurrentSfx');
  invariant(budgets.maxAmbientVoices === 1, 'budgets.maxAmbientVoices');
  invariant(Array.isArray(root.cues) && root.cues.length === audioRoles.length, 'cues');
  const ids = new Set<string>();
  let totalDecodedBytes = 0;
  for (const [index, valueCue] of root.cues.entries()) {
    const cue = record(valueCue, `cues.${index}`);
    exactKeys(
      cue,
      [
        'id',
        'bus',
        'loop',
        'gain',
        'maxVoices',
        'trigger',
        'sampleRate',
        'frames',
        'decodedBytes',
        'canonicalPcmSha256',
        'generator',
        'recipe',
        'fallback',
        'provenanceId',
      ],
      `cues.${index}`,
    );
    invariant(audioRoles.includes(cue.id as AudioCueId), `cues.${index}.id`);
    invariant(!ids.has(String(cue.id)), `cues.${index}.duplicate`);
    ids.add(String(cue.id));
    invariant(cue.bus === 'music' || cue.bus === 'sfx', `cues.${index}.bus`);
    invariant(typeof cue.loop === 'boolean', `cues.${index}.loop`);
    const cueGain = bounded(cue.gain, 0, 1, `cues.${index}.gain`);
    invariant(
      cue.id === 'arena.ambient'
        ? (cue.loop === true && cueGain > 0) || (cue.loop === false && cueGain === 0)
        : cue.loop === false,
      `cues.${index}.loopRole`,
    );
    bounded(cue.maxVoices, 1, cue.bus === 'music' ? 1 : 4, `cues.${index}.maxVoices`);
    invariant(
      ['local-ui', 'authoritative-event', 'authoritative-phase', 'scene-ready'].includes(
        String(cue.trigger),
      ),
      `cues.${index}.trigger`,
    );
    invariant(cue.sampleRate === 22050, `cues.${index}.sampleRate`);
    const recipe = parseRecipe(cue.recipe, `cues.${index}.recipe`);
    if (cue.id === 'arena.ambient' && cueGain === 0) {
      invariant(recipe.noiseMix === 0, `cues.${index}.silentFallbackNoise`);
    }
    const expectedFrames = Math.round((recipe.durationMs / 1_000) * 22050);
    invariant(cue.frames === expectedFrames, `cues.${index}.frames`);
    invariant(cue.decodedBytes === expectedFrames * 2, `cues.${index}.decodedBytes`);
    totalDecodedBytes += Number(cue.decodedBytes);
    invariant(
      typeof cue.canonicalPcmSha256 === 'string' && /^[a-f0-9]{64}$/u.test(cue.canonicalPcmSha256),
      `cues.${index}.canonicalPcmSha256`,
    );
    invariant(cue.generator === 'mk006d-pcm-v1', `cues.${index}.generator`);
    invariant(cue.fallback === 'silence', `cues.${index}.fallback`);
    invariant(
      typeof cue.provenanceId === 'string' && cue.provenanceId.startsWith('mk006d-audio-'),
      `cues.${index}.provenanceId`,
    );
  }
  invariant(
    audioRoles.every((role) => ids.has(role)),
    'cues.inventory',
  );
  invariant(totalDecodedBytes <= Number(budgets.maxDecodedBytes), 'budgets.totalDecodedBytes');
  return root as unknown as AudioDefinition;
}

export function parseAudioSettings(value: unknown): AudioSettings {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return defaultAudioSettings;
  }
  const source = value as Partial<Record<keyof AudioSettings, unknown>>;
  const finiteVolume = (candidate: unknown, fallback: number): number =>
    typeof candidate === 'number' && Number.isFinite(candidate)
      ? Math.min(1, Math.max(0, candidate))
      : fallback;
  return {
    master: finiteVolume(source.master, defaultAudioSettings.master),
    music: finiteVolume(source.music, defaultAudioSettings.music),
    sfx: finiteVolume(source.sfx, defaultAudioSettings.sfx),
    muted: typeof source.muted === 'boolean' ? source.muted : defaultAudioSettings.muted,
  };
}

export function decodeAudioSettings(serialized: string | null): AudioSettings {
  if (serialized === null) return defaultAudioSettings;
  try {
    return parseAudioSettings(JSON.parse(serialized));
  } catch {
    return defaultAudioSettings;
  }
}

export async function loadAudioDefinition(fetcher: typeof fetch = fetch): Promise<AudioDefinition> {
  const response = await fetcher(AUDIO_MANIFEST_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Audio manifest request failed: ${response.status}`);
  return parseAudioDefinition(await response.json());
}
