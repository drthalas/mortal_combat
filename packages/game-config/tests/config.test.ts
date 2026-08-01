import { describe, expect, it } from 'vitest';

import { defaultGameConfig, gameConfigSchema } from '../src/index.js';

describe('game config', () => {
  it('accepts the versioned MK-005 default configuration', () => {
    expect(defaultGameConfig.identity).toBe('mk005-v1');
    expect(gameConfigSchema.parse(defaultGameConfig)).toEqual(defaultGameConfig);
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
