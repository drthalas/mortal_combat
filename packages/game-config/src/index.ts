import { z } from 'zod';

const positiveFinite = z.number().finite().positive();
const nonNegativeFinite = z.number().finite().nonnegative();
const positiveInteger = z.number().int().positive();

const attackSchema = z
  .object({
    windupMs: positiveInteger.max(5_000),
    activeMs: positiveInteger.max(5_000),
    recoveryMs: z.number().int().nonnegative().max(5_000),
    cooldownMs: positiveInteger.max(10_000),
    range: positiveFinite.max(10),
    arcDegrees: positiveFinite.max(180),
    healthDamage: positiveFinite.max(100),
    blockedHealthDamage: nonNegativeFinite.max(100),
    guardDamage: positiveFinite.max(100),
  })
  .strict()
  .superRefine((attack, context) => {
    if (attack.cooldownMs < attack.windupMs + attack.activeMs + attack.recoveryMs) {
      context.addIssue({
        code: 'custom',
        path: ['cooldownMs'],
        message: 'Attack cooldown must cover windup, active, and recovery',
      });
    }
    if (attack.blockedHealthDamage > attack.healthDamage) {
      context.addIssue({
        code: 'custom',
        path: ['blockedHealthDamage'],
        message: 'Blocked Health damage cannot exceed full damage',
      });
    }
  });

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
        combatRatePerSecond: positiveInteger.max(60),
        combatBurst: positiveInteger.max(60),
        combatQueueLimit: positiveInteger.max(240),
        controlRatePerSecond: positiveInteger.max(60),
      })
      .strict(),
    movement: z
      .object({
        speed: positiveFinite.max(30),
        acceleration: positiveFinite.max(200),
        deceleration: positiveFinite.max(200),
        turnSpeedDegrees: positiveFinite.max(1_440),
        angularAccelerationDegrees: positiveFinite.max(10_000),
        angularDecelerationDegrees: positiveFinite.max(10_000),
      })
      .strict(),
    arena: z
      .object({
        halfWidth: positiveFinite.max(100),
        halfDepth: positiveFinite.max(100),
      })
      .strict(),
    combat: z
      .object({
        light: attackSchema,
        heavy: attackSchema,
        blockArcDegrees: positiveFinite.max(180),
        guardBreakMs: positiveInteger.max(10_000),
        recentEventLimit: positiveInteger.max(128),
      })
      .strict(),
    round: z
      .object({
        countdownMs: positiveInteger.max(10_000),
        fightBannerMs: positiveInteger.max(5_000),
        durationMs: positiveInteger.max(10 * 60_000),
        suddenDeathMs: positiveInteger.max(120_000),
        resultMs: positiveInteger.max(30_000),
        bestOf: z.literal(3),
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
export type AttackConfig = GameConfig['combat']['light'];

export const defaultGameConfig: GameConfig = gameConfigSchema.parse({
  identity: 'mk005-v1',
  network: {
    tickRate: 60,
    snapshotRate: 20,
    interpolationMs: 100,
    maxMessageBytes: 16_384,
    inputRatePerSecond: 60,
    inputBurst: 30,
    inputQueueLimit: 120,
    combatRatePerSecond: 12,
    combatBurst: 6,
    combatQueueLimit: 24,
    controlRatePerSecond: 10,
  },
  movement: {
    speed: 6,
    acceleration: 30,
    deceleration: 36,
    turnSpeedDegrees: 300,
    angularAccelerationDegrees: 1_440,
    angularDecelerationDegrees: 1_800,
  },
  arena: {
    halfWidth: 8,
    halfDepth: 5,
  },
  combat: {
    light: {
      windupMs: 100,
      activeMs: 67,
      recoveryMs: 250,
      cooldownMs: 417,
      range: 2,
      arcDegrees: 90,
      healthDamage: 8,
      blockedHealthDamage: 2,
      guardDamage: 10,
    },
    heavy: {
      windupMs: 300,
      activeMs: 100,
      recoveryMs: 500,
      cooldownMs: 900,
      range: 2.35,
      arcDegrees: 75,
      healthDamage: 18,
      blockedHealthDamage: 5,
      guardDamage: 24,
    },
    blockArcDegrees: 120,
    guardBreakMs: 750,
    recentEventLimit: 32,
  },
  round: {
    countdownMs: 3_000,
    fightBannerMs: 700,
    durationMs: 90_000,
    suddenDeathMs: 15_000,
    resultMs: 2_000,
    bestOf: 3,
  },
  reconnect: {
    graceMs: 5_000,
    windowMs: 30_000,
  },
  room: {
    capacity: 2,
  },
});
