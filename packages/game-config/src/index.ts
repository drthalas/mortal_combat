import { z } from 'zod';

const positiveFinite = z.number().finite().positive();
const positiveInteger = z.number().int().positive();

export const gameConfigSchema = z
  .object({
    identity: z.string().min(1).max(64),
    network: z
      .object({
        tickRate: positiveInteger.max(240),
        snapshotRate: positiveInteger.max(120),
        interpolationMs: z.number().int().min(50).max(150),
        maxMessageBytes: positiveInteger.max(64 * 1024),
        inputRatePerSecond: positiveInteger.max(240),
        inputBurst: positiveInteger.max(120),
        inputQueueLimit: positiveInteger.max(1_000),
        controlRatePerSecond: positiveInteger.max(60),
      })
      .strict(),
    movement: z
      .object({
        speed: positiveFinite.max(30),
      })
      .strict(),
    arena: z
      .object({
        halfWidth: positiveFinite.max(100),
        halfDepth: positiveFinite.max(100),
      })
      .strict(),
    reconnect: z
      .object({
        graceMs: z.number().int().min(0).max(30_000),
        windowMs: z.number().int().min(1_000).max(120_000),
      })
      .strict(),
    room: z
      .object({
        capacity: z.literal(2),
      })
      .strict(),
  })
  .strict()
  .superRefine((config, context) => {
    if (config.network.tickRate % config.network.snapshotRate !== 0) {
      context.addIssue({
        code: 'custom',
        path: ['network', 'snapshotRate'],
        message: 'Snapshot rate must divide tick rate exactly',
      });
    }
    if (config.reconnect.windowMs < config.reconnect.graceMs) {
      context.addIssue({
        code: 'custom',
        path: ['reconnect', 'windowMs'],
        message: 'Reconnect window must be at least the grace period',
      });
    }
  });

export type GameConfig = z.infer<typeof gameConfigSchema>;

export const defaultGameConfig: GameConfig = gameConfigSchema.parse({
  identity: 'mk004-v1',
  network: {
    tickRate: 60,
    snapshotRate: 20,
    interpolationMs: 100,
    maxMessageBytes: 16_384,
    inputRatePerSecond: 60,
    inputBurst: 30,
    inputQueueLimit: 120,
    controlRatePerSecond: 10,
  },
  movement: {
    speed: 6,
  },
  arena: {
    halfWidth: 8,
    halfDepth: 5,
  },
  reconnect: {
    graceMs: 5_000,
    windowMs: 30_000,
  },
  room: {
    capacity: 2,
  },
});
