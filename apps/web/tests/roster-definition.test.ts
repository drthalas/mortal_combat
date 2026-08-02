import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { parseRosterManifest } from '../src/game/roster-definition.js';

const manifest = JSON.parse(
  readFileSync('apps/web/public/assets/roster/mk006c-roster.json', 'utf8'),
) as unknown;

describe('MK-006C roster definition', () => {
  it('accepts exactly four original definitions, profiles, modules, and palette pairs', () => {
    const parsed = parseRosterManifest(manifest);
    expect(parsed.fighters.map((fighter) => fighter.fighterId)).toEqual([
      'aster-rime',
      'kestrel-vale',
      'orun-coil',
      'sena-gale',
    ]);
    expect(new Set(parsed.fighters.map((fighter) => fighter.profileId)).size).toBe(4);
    expect(new Set(parsed.fighters.map((fighter) => fighter.silhouetteModule)).size).toBe(4);
    expect(parsed.fighters.every((fighter) => Object.keys(fighter.palettes).length === 2)).toBe(
      true,
    );
    expect(parsed.budgets.sharedHeavyLoads).toBe(1);
    expect(parsed.budgets.newHeavyGitBytes).toBe(0);
  });

  it('rejects unknown fields, duplicate fighters, unsafe scales, and missing palettes', () => {
    expect(() => parseRosterManifest({ ...(manifest as object), unexpected: true })).toThrow(
      /keys/i,
    );
    const source = manifest as { fighters: Record<string, unknown>[] };
    expect(() =>
      parseRosterManifest({
        ...(manifest as object),
        fighters: source.fighters.map((fighter, index) =>
          index === 3 ? { ...fighter, fighterId: 'aster-rime' } : fighter,
        ),
      }),
    ).toThrow(/profileId|identityInventory/i);
    expect(() =>
      parseRosterManifest({
        ...(manifest as object),
        fighters: source.fighters.map((fighter, index) =>
          index === 0 ? { ...fighter, proportions: { width: 2, height: 1, depth: 1 } } : fighter,
        ),
      }),
    ).toThrow(/proportions.width/i);
    expect(() =>
      parseRosterManifest({
        ...(manifest as object),
        fighters: source.fighters.map((fighter, index) =>
          index === 0 ? { ...fighter, palettes: { primary: {} } } : fighter,
        ),
      }),
    ).toThrow(/palettes.keys/i);
  });
});
