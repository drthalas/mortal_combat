import { describe, expect, it } from 'vitest';

import { defaultGameConfig, gameConfigSchema } from '../src/index.js';

describe('game config', () => {
  it('accepts the versioned MK-006C control configuration', () => {
    expect(defaultGameConfig.identity).toBe('mk006c-v2');
    expect(gameConfigSchema.parse(defaultGameConfig)).toEqual(defaultGameConfig);
    expect(defaultGameConfig.camera).toMatchObject({
      sensitivity: 0.85,
      minSensitivity: 0.25,
      maxSensitivity: 2,
      minPitchDegrees: -18,
      maxPitchDegrees: 42,
      boomDistance: 6.2,
      minimumObstructionDistance: 1.25,
      maxStepSeconds: 0.05,
    });
    expect(defaultGameConfig.combat.attackStartupTurnDegrees).toBe(12);
  });

  it('contains exactly four bounded, distinct server-owned fighter profiles', () => {
    const profiles = defaultGameConfig.roster.profiles;
    expect(profiles.map((profile) => profile.fighterId)).toEqual([
      'aster-rime',
      'kestrel-vale',
      'orun-coil',
      'sena-gale',
    ]);
    expect(new Set(profiles.map((profile) => profile.profileId)).size).toBe(4);
    expect(new Set(profiles.map((profile) => profile.movement.speed)).size).toBe(4);
    expect(profiles.every((profile) => profile.resources.health === 100)).toBe(true);
    expect(profiles.every((profile) => profile.resources.guard === 100)).toBe(true);
    expect(profiles.every((profile) => profile.attackStartupTurnDegrees === 12)).toBe(true);
  });

  it('rejects a missing, duplicated, or unsafe fighter profile', () => {
    const duplicated = defaultGameConfig.roster.profiles.map((profile, index) =>
      index === 3 ? { ...profile, fighterId: 'aster-rime' as const } : profile,
    );
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        roster: { ...defaultGameConfig.roster, profiles: duplicated },
      }),
    ).toThrow(/each MK-006C fighter/i);
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        roster: {
          ...defaultGameConfig.roster,
          profiles: defaultGameConfig.roster.profiles.map((profile, index) =>
            index === 0 ? { ...profile, movement: { ...profile.movement, speed: 30 } } : profile,
          ),
        },
      }),
    ).toThrow();
  });

  it('rejects inverted camera bounds and unsafe control values', () => {
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        camera: {
          ...defaultGameConfig.camera,
          minPitchDegrees: 50,
          maxPitchDegrees: 40,
        },
      }),
    ).toThrow(/pitch/i);
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        combat: { ...defaultGameConfig.combat, attackStartupTurnDegrees: 181 },
      }),
    ).toThrow();
  });

  it('requires snapshot rate to divide tick rate', () => {
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        network: { ...defaultGameConfig.network, snapshotRate: 19 },
      }),
    ).toThrow(/divide/i);
  });

  it('rejects invalid locomotion and reconnect limits', () => {
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        movement: { ...defaultGameConfig.movement, acceleration: 0 },
      }),
    ).toThrow();
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        reconnect: { graceMs: 5_000, windowMs: 4_000 },
      }),
    ).toThrow();
  });

  it('requires attack cooldown to cover all attack phases', () => {
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        combat: {
          ...defaultGameConfig.combat,
          light: { ...defaultGameConfig.combat.light, cooldownMs: 100 },
        },
      }),
    ).toThrow(/cooldown/i);
  });

  it('rejects blocked damage above full damage and non-best-of-three matches', () => {
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        combat: {
          ...defaultGameConfig.combat,
          heavy: { ...defaultGameConfig.combat.heavy, blockedHealthDamage: 19 },
        },
      }),
    ).toThrow(/blocked/i);
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        round: { ...defaultGameConfig.round, bestOf: 5 },
      }),
    ).toThrow();
  });
});
