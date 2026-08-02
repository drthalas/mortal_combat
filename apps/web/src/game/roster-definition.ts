import {
  fighterIds,
  paletteIds,
  type FighterId,
  type FighterSelection,
  type PaletteId,
} from '@mk/protocol';

import type { FighterRgb } from './fighter-definition.js';

export const ROSTER_MANIFEST_URL = '/assets/roster/mk006c-roster.json';

export type FighterArchetype = 'control' | 'aggression' | 'range' | 'mobility';
export type SilhouetteModule =
  'rime-facets' | 'vale-mantle' | 'coil-conductors' | 'gale-paired-edges';

export interface RosterPalette {
  readonly label: string;
  readonly base: FighterRgb;
  readonly secondary: FighterRgb;
  readonly accent: FighterRgb;
  readonly metal: FighterRgb;
  readonly valueClass: string;
}

export interface RosterFighterDefinition {
  readonly fighterId: FighterId;
  readonly displayName: string;
  readonly archetype: FighterArchetype;
  readonly archetypeLabel: string;
  readonly biography: string;
  readonly profileId: string;
  readonly proportions: { readonly width: number; readonly height: number; readonly depth: number };
  readonly silhouetteModule: SilhouetteModule;
  readonly palettes: Readonly<Record<PaletteId, RosterPalette>>;
}

export interface RosterManifest {
  readonly schemaVersion: 1;
  readonly rosterVersion: 'mk006c-roster-v1';
  readonly configVersion: 'mk006c-roster-v1';
  readonly baseAsset: {
    readonly manifestUrl: '/assets/fighters/kestrel-vale/manifest.json';
    readonly glbUrl: '/assets/fighters/kestrel-vale/kestrel-vale.glb';
    readonly bytes: number;
    readonly sha256: string;
  };
  readonly localAssetManifestPath: 'assets/roster/mk006c-local-assets.json';
  readonly provenancePath: 'assets/roster/mk006c-provenance.json';
  readonly budgets: {
    readonly fighterCount: 4;
    readonly paletteCountPerFighter: 2;
    readonly sharedHeavyLoads: 1;
    readonly newHeavyGitBytes: 0;
    readonly maxModuleMeshesPerFighter: number;
    readonly maxModuleTrianglesPerFighter: number;
  };
  readonly fighters: readonly RosterFighterDefinition[];
}

function invariant(condition: boolean, label: string): asserts condition {
  if (!condition) throw new Error(`Invalid MK-006C roster manifest: ${label}`);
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

function rgb(value: unknown, label: string): asserts value is FighterRgb {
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

function parsePalette(value: unknown, label: string): RosterPalette {
  invariant(isRecord(value), label);
  exactKeys(value, ['label', 'base', 'secondary', 'accent', 'metal', 'valueClass'], label);
  invariant(typeof value.label === 'string' && value.label.length >= 3, `${label}.label`);
  rgb(value.base, `${label}.base`);
  rgb(value.secondary, `${label}.secondary`);
  rgb(value.accent, `${label}.accent`);
  rgb(value.metal, `${label}.metal`);
  invariant(
    typeof value.valueClass === 'string' && value.valueClass.length >= 3,
    `${label}.valueClass`,
  );
  return value as unknown as RosterPalette;
}

function parseFighter(value: unknown, index: number): RosterFighterDefinition {
  const label = `fighters.${index}`;
  invariant(isRecord(value), label);
  exactKeys(
    value,
    [
      'fighterId',
      'displayName',
      'archetype',
      'archetypeLabel',
      'biography',
      'profileId',
      'proportions',
      'silhouetteModule',
      'palettes',
    ],
    label,
  );
  invariant(fighterIds.includes(value.fighterId as FighterId), `${label}.fighterId`);
  invariant(
    typeof value.displayName === 'string' && value.displayName.length >= 5,
    `${label}.name`,
  );
  invariant(
    ['control', 'aggression', 'range', 'mobility'].includes(String(value.archetype)),
    `${label}.archetype`,
  );
  invariant(
    typeof value.archetypeLabel === 'string' && value.archetypeLabel.length >= 5,
    `${label}.archetypeLabel`,
  );
  invariant(typeof value.biography === 'string' && value.biography.length >= 60, `${label}.bio`);
  invariant(
    typeof value.profileId === 'string' &&
      value.profileId === `${String(value.fighterId)}-mk006c-v1`,
    `${label}.profileId`,
  );
  invariant(isRecord(value.proportions), `${label}.proportions`);
  exactKeys(value.proportions, ['width', 'height', 'depth'], `${label}.proportions`);
  for (const axis of ['width', 'height', 'depth'] as const) {
    const scale = value.proportions[axis];
    invariant(
      typeof scale === 'number' && Number.isFinite(scale) && scale >= 0.88 && scale <= 1.12,
      `${label}.proportions.${axis}`,
    );
  }
  invariant(
    ['rime-facets', 'vale-mantle', 'coil-conductors', 'gale-paired-edges'].includes(
      String(value.silhouetteModule),
    ),
    `${label}.silhouetteModule`,
  );
  invariant(isRecord(value.palettes), `${label}.palettes`);
  exactKeys(value.palettes, paletteIds, `${label}.palettes`);
  const primary = parsePalette(value.palettes.primary, `${label}.palettes.primary`);
  const alternate = parsePalette(value.palettes.alternate, `${label}.palettes.alternate`);
  invariant(primary.label !== alternate.label, `${label}.paletteLabels`);
  invariant(primary.valueClass !== alternate.valueClass, `${label}.paletteValueClasses`);
  return {
    fighterId: value.fighterId as FighterId,
    displayName: value.displayName,
    archetype: value.archetype as FighterArchetype,
    archetypeLabel: value.archetypeLabel,
    biography: value.biography,
    profileId: value.profileId,
    proportions: value.proportions as unknown as RosterFighterDefinition['proportions'],
    silhouetteModule: value.silhouetteModule as SilhouetteModule,
    palettes: { primary, alternate },
  };
}

export function parseRosterManifest(value: unknown): RosterManifest {
  invariant(isRecord(value), 'root');
  exactKeys(
    value,
    [
      'schemaVersion',
      'rosterVersion',
      'configVersion',
      'baseAsset',
      'localAssetManifestPath',
      'provenancePath',
      'budgets',
      'fighters',
    ],
    'root',
  );
  invariant(value.schemaVersion === 1, 'schemaVersion');
  invariant(value.rosterVersion === 'mk006c-roster-v1', 'rosterVersion');
  invariant(value.configVersion === 'mk006c-roster-v1', 'configVersion');
  invariant(isRecord(value.baseAsset), 'baseAsset');
  exactKeys(value.baseAsset, ['manifestUrl', 'glbUrl', 'bytes', 'sha256'], 'baseAsset');
  invariant(
    value.baseAsset.manifestUrl === '/assets/fighters/kestrel-vale/manifest.json',
    'baseAsset.manifestUrl',
  );
  invariant(
    value.baseAsset.glbUrl === '/assets/fighters/kestrel-vale/kestrel-vale.glb',
    'baseAsset.glbUrl',
  );
  invariant(value.baseAsset.bytes === 3_086_704, 'baseAsset.bytes');
  invariant(
    value.baseAsset.sha256 === 'a0d9c34b6b3074645c99e781839874ce32f8d5e21e6d40e4148f909f2eb0eae3',
    'baseAsset.sha256',
  );
  invariant(
    value.localAssetManifestPath === 'assets/roster/mk006c-local-assets.json',
    'localAssetManifestPath',
  );
  invariant(value.provenancePath === 'assets/roster/mk006c-provenance.json', 'provenancePath');
  invariant(isRecord(value.budgets), 'budgets');
  exactKeys(
    value.budgets,
    [
      'fighterCount',
      'paletteCountPerFighter',
      'sharedHeavyLoads',
      'newHeavyGitBytes',
      'maxModuleMeshesPerFighter',
      'maxModuleTrianglesPerFighter',
    ],
    'budgets',
  );
  invariant(value.budgets.fighterCount === 4, 'budgets.fighterCount');
  invariant(value.budgets.paletteCountPerFighter === 2, 'budgets.paletteCountPerFighter');
  invariant(value.budgets.sharedHeavyLoads === 1, 'budgets.sharedHeavyLoads');
  invariant(value.budgets.newHeavyGitBytes === 0, 'budgets.newHeavyGitBytes');
  invariant(
    typeof value.budgets.maxModuleMeshesPerFighter === 'number' &&
      value.budgets.maxModuleMeshesPerFighter <= 8,
    'budgets.maxModuleMeshesPerFighter',
  );
  invariant(
    typeof value.budgets.maxModuleTrianglesPerFighter === 'number' &&
      value.budgets.maxModuleTrianglesPerFighter <= 4_000,
    'budgets.maxModuleTrianglesPerFighter',
  );
  invariant(Array.isArray(value.fighters) && value.fighters.length === 4, 'fighters');
  const fighters = value.fighters.map(parseFighter);
  invariant(
    fighterIds.every((id) => fighters.some((fighter) => fighter.fighterId === id)) &&
      new Set(fighters.map((fighter) => fighter.fighterId)).size === 4,
    'fighters.identityInventory',
  );
  invariant(new Set(fighters.map((fighter) => fighter.silhouetteModule)).size === 4, 'modules');
  return {
    schemaVersion: 1,
    rosterVersion: 'mk006c-roster-v1',
    configVersion: 'mk006c-roster-v1',
    baseAsset: value.baseAsset as unknown as RosterManifest['baseAsset'],
    localAssetManifestPath: 'assets/roster/mk006c-local-assets.json',
    provenancePath: 'assets/roster/mk006c-provenance.json',
    budgets: value.budgets as unknown as RosterManifest['budgets'],
    fighters,
  };
}

export async function loadRosterManifest(fetcher: typeof fetch = fetch): Promise<RosterManifest> {
  const response = await fetcher(ROSTER_MANIFEST_URL, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Roster manifest request failed: ${response.status}`);
  return parseRosterManifest(await response.json());
}

export function fighterDefinition(
  roster: RosterManifest,
  fighterId: FighterId,
): RosterFighterDefinition {
  const definition = roster.fighters.find((fighter) => fighter.fighterId === fighterId);
  if (definition === undefined) throw new Error(`Unknown roster fighter: ${fighterId}`);
  return definition;
}

export function isRosterSelection(value: unknown): value is FighterSelection {
  return (
    isRecord(value) &&
    fighterIds.includes(value.fighterId as FighterId) &&
    paletteIds.includes(value.paletteId as PaletteId)
  );
}
