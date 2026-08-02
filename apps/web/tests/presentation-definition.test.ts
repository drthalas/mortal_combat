import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  parsePresentationDefinition,
  presentationRoles,
} from '../src/game/presentation-definition.js';

const manifest = JSON.parse(
  readFileSync('apps/web/public/assets/presentation/mk006d-presentation.json', 'utf8'),
) as unknown;

describe('MK-006D presentation manifest', () => {
  it('covers all cues and four non-gameplay fighter accents inside hard bounds', () => {
    const definition = parsePresentationDefinition(manifest);
    expect(Object.keys(definition.cues).sort()).toEqual([...presentationRoles].sort());
    expect(new Set(Object.values(definition.accents))).toEqual(
      new Set(['frost', 'flame', 'storm', 'blade']),
    );
    expect(
      Math.max(...Object.values(definition.cues).map((cue) => cue.hitStopMs)),
    ).toBeLessThanOrEqual(70);
    expect(
      Math.max(...Object.values(definition.cues).map((cue) => cue.shakeMeters)),
    ).toBeLessThanOrEqual(0.08);
  });

  it('rejects unbounded and incomplete definitions', () => {
    const unsafe = structuredClone(manifest) as { cues: Record<string, { lifetimeMs: number }> };
    unsafe.cues['impact-light']!.lifetimeMs = 500;
    expect(() => parsePresentationDefinition(unsafe)).toThrow(/lifetimeMs/u);
    const incomplete = structuredClone(manifest) as { cues: Record<string, unknown> };
    delete incomplete.cues['guard-break'];
    expect(() => parsePresentationDefinition(incomplete)).toThrow(/cues\.keys/u);
  });
});
