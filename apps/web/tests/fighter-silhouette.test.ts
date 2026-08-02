import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { silhouettePrimitivePlan } from '../src/game/fighter-silhouette.js';
import { parseRosterManifest } from '../src/game/roster-definition.js';

const roster = parseRosterManifest(
  JSON.parse(readFileSync('apps/web/public/assets/roster/mk006c-roster.json', 'utf8')),
);

describe('fighter silhouette modules', () => {
  it('provides four structurally distinct bounded presentation-only plans', () => {
    const plans = roster.fighters.map((fighter) =>
      silhouettePrimitivePlan(fighter, fighter.palettes.primary),
    );
    expect(plans.map((plan) => plan.length)).toEqual([5, 4, 4, 6]);
    expect(new Set(plans.map((plan) => plan.map((item) => item.kind).join(','))).size).toBe(4);
    expect(plans.flat().every((item) => item.presentationOnly)).toBe(true);
    expect(plans.every((plan) => plan.length <= roster.budgets.maxModuleMeshesPerFighter)).toBe(
      true,
    );
  });

  it('changes palette values without changing module geometry', () => {
    for (const fighter of roster.fighters) {
      const primary = silhouettePrimitivePlan(fighter, fighter.palettes.primary);
      const alternate = silhouettePrimitivePlan(fighter, fighter.palettes.alternate);
      const geometry = (items: typeof primary) =>
        items.map(({ id, kind, size, position, rotation, presentationOnly }) => ({
          id,
          kind,
          size,
          position,
          rotation,
          presentationOnly,
        }));
      expect(geometry(primary)).toEqual(geometry(alternate));
      expect(primary.map((item) => item.color)).not.toEqual(alternate.map((item) => item.color));
    }
  });
});
