import { describe, expect, it } from 'vitest';

import { defaultGameConfig, gameConfigSchema } from '../src/index.js';

describe('game config', () => {
  it('accepts the versioned default configuration', () => {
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

  it('rejects invalid movement and reconnect limits', () => {
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        movement: { ...defaultGameConfig.movement, speed: 0 },
      }),
    ).toThrow();
    expect(() =>
      gameConfigSchema.parse({
        ...defaultGameConfig,
        reconnect: { graceMs: 5_000, windowMs: 4_000 },
      }),
    ).toThrow();
  });
});
