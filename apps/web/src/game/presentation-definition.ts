import type { FighterId } from '@mk/protocol';

export const PRESENTATION_MANIFEST_URL = '/assets/presentation/mk006d-presentation.json';

export const presentationRoles = [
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
] as const;

export type PresentationRole = (typeof presentationRoles)[number];
export type FighterAccent = 'frost' | 'flame' | 'storm' | 'blade';

export interface PresentationCueDefinition {
  readonly vfxId: string;
  readonly audioId: string | null;
  readonly priority: number;
  readonly lifetimeMs: number;
  readonly maxConcurrent: number;
  readonly hitStopMs: number;
  readonly shakeMeters: number;
  readonly shakeMs: number;
  readonly shape: string;
}

export interface PresentationDefinition {
  readonly schemaVersion: 'mk006d-presentation-v1';
  readonly version: string;
  readonly cues: Readonly<Record<PresentationRole, PresentationCueDefinition>>;
  readonly accents: Readonly<Record<FighterId, FighterAccent>>;
  readonly budgets: {
    readonly maxConcurrentEffects: number;
    readonly maxLiveParticles: number;
    readonly maxHitStopMs: number;
    readonly maxShakeMeters: number;
    readonly maxShakeMs: number;
  };
}

function invariant(condition: boolean, label: string): asserts condition {
  if (!condition) throw new Error(`Invalid MK-006D presentation manifest: ${label}`);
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

function bounded(value: unknown, minimum: number, maximum: number, label: string): void {
  invariant(
    typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum,
    label,
  );
}

export function parsePresentationDefinition(value: unknown): PresentationDefinition {
  const root = record(value, 'root');
  exactKeys(root, ['schemaVersion', 'version', 'cues', 'accents', 'budgets'], 'root');
  invariant(root.schemaVersion === 'mk006d-presentation-v1', 'schemaVersion');
  invariant(typeof root.version === 'string' && root.version.length >= 3, 'version');
  const budgets = record(root.budgets, 'budgets');
  exactKeys(
    budgets,
    ['maxConcurrentEffects', 'maxLiveParticles', 'maxHitStopMs', 'maxShakeMeters', 'maxShakeMs'],
    'budgets',
  );
  bounded(budgets.maxConcurrentEffects, 1, 8, 'budgets.maxConcurrentEffects');
  bounded(budgets.maxLiveParticles, 1, 256, 'budgets.maxLiveParticles');
  bounded(budgets.maxHitStopMs, 0, 70, 'budgets.maxHitStopMs');
  bounded(budgets.maxShakeMeters, 0, 0.08, 'budgets.maxShakeMeters');
  bounded(budgets.maxShakeMs, 0, 90, 'budgets.maxShakeMs');

  const cues = record(root.cues, 'cues');
  exactKeys(cues, presentationRoles, 'cues');
  for (const role of presentationRoles) {
    const cue = record(cues[role], `cues.${role}`);
    exactKeys(
      cue,
      [
        'vfxId',
        'audioId',
        'priority',
        'lifetimeMs',
        'maxConcurrent',
        'hitStopMs',
        'shakeMeters',
        'shakeMs',
        'shape',
      ],
      `cues.${role}`,
    );
    invariant(typeof cue.vfxId === 'string' && cue.vfxId.length > 2, `cues.${role}.vfxId`);
    invariant(
      cue.audioId === null || (typeof cue.audioId === 'string' && cue.audioId.length > 2),
      `cues.${role}.audioId`,
    );
    bounded(cue.priority, 1, 100, `cues.${role}.priority`);
    bounded(cue.lifetimeMs, 0, 260, `cues.${role}.lifetimeMs`);
    bounded(cue.maxConcurrent, 1, 8, `cues.${role}.maxConcurrent`);
    bounded(cue.hitStopMs, 0, Number(budgets.maxHitStopMs), `cues.${role}.hitStopMs`);
    bounded(cue.shakeMeters, 0, Number(budgets.maxShakeMeters), `cues.${role}.shakeMeters`);
    bounded(cue.shakeMs, 0, Number(budgets.maxShakeMs), `cues.${role}.shakeMs`);
    invariant(typeof cue.shape === 'string' && cue.shape.length > 2, `cues.${role}.shape`);
  }
  const accents = record(root.accents, 'accents');
  exactKeys(accents, ['aster-rime', 'kestrel-vale', 'orun-coil', 'sena-gale'], 'accents');
  const values = Object.values(accents);
  invariant(
    values.every((accent) => ['frost', 'flame', 'storm', 'blade'].includes(String(accent))) &&
      new Set(values).size === 4,
    'accents.inventory',
  );
  return root as unknown as PresentationDefinition;
}

export async function loadPresentationDefinition(
  fetcher: typeof fetch = fetch,
): Promise<PresentationDefinition> {
  const response = await fetcher(PRESENTATION_MANIFEST_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Presentation manifest request failed: ${response.status}`);
  return parsePresentationDefinition(await response.json());
}
