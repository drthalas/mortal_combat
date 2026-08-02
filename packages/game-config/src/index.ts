import { z } from 'zod';

const positiveFinite = z.number().finite().positive();
const nonNegativeFinite = z.number().finite().nonnegative();
const positiveInteger = z.number().int().positive();

export const fighterIds = ['aster-rime', 'kestrel-vale', 'orun-coil', 'sena-gale'] as const;
export type FighterId = (typeof fighterIds)[number];
const fighterIdSchema = z.enum(fighterIds);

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

const fighterMovementSchema = z
  .object({
    speed: positiveFinite.min(4).max(8),
    acceleration: positiveFinite.min(20).max(60),
    deceleration: positiveFinite.min(20).max(70),
    turnSpeedDegrees: positiveFinite.min(180).max(540),
    angularAccelerationDegrees: positiveFinite.min(600).max(3_000),
    angularDecelerationDegrees: positiveFinite.min(600).max(3_600),
  })
  .strict();

export const fighterGameplayProfileSchema = z
  .object({
    fighterId: fighterIdSchema,
    profileId: z.string().min(1).max(64),
    movement: fighterMovementSchema,
    resources: z.object({ health: z.literal(100), guard: z.literal(100) }).strict(),
    attackStartupTurnDegrees: positiveFinite.min(4).max(18),
    light: attackSchema,
    heavy: attackSchema,
  })
  .strict();

export type FighterGameplayProfile = z.infer<typeof fighterGameplayProfileSchema>;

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
    camera: z
      .object({
        sensitivity: positiveFinite.min(0.25).max(2),
        minSensitivity: positiveFinite.min(0.1).max(2),
        maxSensitivity: positiveFinite.min(0.25).max(4),
        sensitivityStep: positiveFinite.min(0.01).max(0.5),
        yawRadiansPerPixel: positiveFinite.min(0.001).max(0.004),
        pitchRadiansPerPixel: positiveFinite.min(0.0008).max(0.003),
        maxYawSpeedDegrees: positiveFinite.min(240).max(720),
        maxPitchSpeedDegrees: positiveFinite.min(120).max(420),
        yawAccelerationDegrees: positiveFinite.max(10_000),
        yawDecelerationDegrees: positiveFinite.max(10_000),
        pitchAccelerationDegrees: positiveFinite.max(10_000),
        pitchDecelerationDegrees: positiveFinite.max(10_000),
        minPitchDegrees: z.number().finite().min(-89).max(0),
        maxPitchDegrees: z.number().finite().min(0).max(89),
        boomDistance: positiveFinite.min(4.5).max(8),
        targetHeight: positiveFinite.min(0.8).max(1.5),
        verticalOffset: positiveFinite.min(0.5).max(2),
        shoulderOffset: nonNegativeFinite.max(1),
        lookAhead: nonNegativeFinite.max(2),
        minimumObstructionDistance: positiveFinite.min(0.75).max(2),
        obstructionPadding: positiveFinite.min(0.1).max(0.5),
        obstructionRestoreSpeed: positiveFinite.min(1).max(30),
        maxStepSeconds: positiveFinite.min(0.001).max(0.1),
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
        attackStartupTurnDegrees: positiveFinite.max(180),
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
    roster: z
      .object({
        configVersion: z.literal('mk006c-roster-v1'),
        profiles: z.array(fighterGameplayProfileSchema).length(4),
      })
      .strict()
      .superRefine((roster, context) => {
        const ids = roster.profiles.map((profile) => profile.fighterId);
        if (new Set(ids).size !== fighterIds.length || fighterIds.some((id) => !ids.includes(id))) {
          context.addIssue({
            code: 'custom',
            path: ['profiles'],
            message: 'Roster must contain each MK-006C fighter exactly once',
          });
        }
      }),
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
    if (
      config.camera.minSensitivity > config.camera.sensitivity ||
      config.camera.sensitivity > config.camera.maxSensitivity
    ) {
      context.addIssue({
        code: 'custom',
        path: ['camera', 'sensitivity'],
        message: 'Camera sensitivity must stay inside its configured range',
      });
    }
    if (config.camera.minPitchDegrees >= config.camera.maxPitchDegrees) {
      context.addIssue({
        code: 'custom',
        path: ['camera', 'maxPitchDegrees'],
        message: 'Camera pitch maximum must exceed its minimum',
      });
    }
    if (config.camera.minimumObstructionDistance >= config.camera.boomDistance) {
      context.addIssue({
        code: 'custom',
        path: ['camera', 'minimumObstructionDistance'],
        message: 'Camera obstruction minimum must be shorter than the boom',
      });
    }
  });

export type GameConfig = z.infer<typeof gameConfigSchema>;
export type AttackConfig = GameConfig['combat']['light'];

export function fighterProfileFor(
  config: GameConfig,
  fighterId: FighterId,
): FighterGameplayProfile {
  const profile = config.roster.profiles.find((candidate) => candidate.fighterId === fighterId);
  if (profile === undefined) throw new Error(`Missing authoritative fighter profile: ${fighterId}`);
  return profile;
}

export const defaultGameConfig: GameConfig = gameConfigSchema.parse({
  identity: 'mk006c-v2',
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
  camera: {
    sensitivity: 0.85,
    minSensitivity: 0.25,
    maxSensitivity: 2,
    sensitivityStep: 0.05,
    yawRadiansPerPixel: 0.0022,
    pitchRadiansPerPixel: 0.0018,
    maxYawSpeedDegrees: 540,
    maxPitchSpeedDegrees: 300,
    yawAccelerationDegrees: 4_800,
    yawDecelerationDegrees: 6_000,
    pitchAccelerationDegrees: 3_000,
    pitchDecelerationDegrees: 4_200,
    minPitchDegrees: -18,
    maxPitchDegrees: 42,
    boomDistance: 6.2,
    targetHeight: 1.15,
    verticalOffset: 1.25,
    shoulderOffset: 0.55,
    lookAhead: 1.15,
    minimumObstructionDistance: 1.25,
    obstructionPadding: 0.2,
    obstructionRestoreSpeed: 8,
    maxStepSeconds: 0.05,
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
    attackStartupTurnDegrees: 12,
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
  roster: {
    configVersion: 'mk006c-roster-v1',
    profiles: [
      {
        fighterId: 'aster-rime',
        profileId: 'aster-rime-mk006c-v1',
        movement: {
          speed: 5.4,
          acceleration: 26,
          deceleration: 32,
          turnSpeedDegrees: 260,
          angularAccelerationDegrees: 1_200,
          angularDecelerationDegrees: 1_500,
        },
        resources: { health: 100, guard: 100 },
        attackStartupTurnDegrees: 12,
        light: {
          windupMs: 110,
          activeMs: 67,
          recoveryMs: 270,
          cooldownMs: 447,
          range: 2.15,
          arcDegrees: 95,
          healthDamage: 7,
          blockedHealthDamage: 2,
          guardDamage: 11,
        },
        heavy: {
          windupMs: 330,
          activeMs: 100,
          recoveryMs: 520,
          cooldownMs: 950,
          range: 2.55,
          arcDegrees: 82,
          healthDamage: 17,
          blockedHealthDamage: 5,
          guardDamage: 26,
        },
      },
      {
        fighterId: 'kestrel-vale',
        profileId: 'kestrel-vale-mk006c-v1',
        movement: {
          speed: 6.1,
          acceleration: 34,
          deceleration: 40,
          turnSpeedDegrees: 320,
          angularAccelerationDegrees: 1_560,
          angularDecelerationDegrees: 1_920,
        },
        resources: { health: 100, guard: 100 },
        attackStartupTurnDegrees: 12,
        light: {
          windupMs: 95,
          activeMs: 67,
          recoveryMs: 230,
          cooldownMs: 392,
          range: 2,
          arcDegrees: 90,
          healthDamage: 8,
          blockedHealthDamage: 2,
          guardDamage: 11,
        },
        heavy: {
          windupMs: 270,
          activeMs: 100,
          recoveryMs: 460,
          cooldownMs: 830,
          range: 2.3,
          arcDegrees: 78,
          healthDamage: 18,
          blockedHealthDamage: 5,
          guardDamage: 25,
        },
      },
      {
        fighterId: 'orun-coil',
        profileId: 'orun-coil-mk006c-v1',
        movement: {
          speed: 5.6,
          acceleration: 28,
          deceleration: 34,
          turnSpeedDegrees: 280,
          angularAccelerationDegrees: 1_260,
          angularDecelerationDegrees: 1_600,
        },
        resources: { health: 100, guard: 100 },
        attackStartupTurnDegrees: 12,
        light: {
          windupMs: 115,
          activeMs: 67,
          recoveryMs: 260,
          cooldownMs: 442,
          range: 2.25,
          arcDegrees: 85,
          healthDamage: 7,
          blockedHealthDamage: 2,
          guardDamage: 10,
        },
        heavy: {
          windupMs: 350,
          activeMs: 100,
          recoveryMs: 540,
          cooldownMs: 990,
          range: 2.7,
          arcDegrees: 65,
          healthDamage: 16,
          blockedHealthDamage: 4,
          guardDamage: 22,
        },
      },
      {
        fighterId: 'sena-gale',
        profileId: 'sena-gale-mk006c-v1',
        movement: {
          speed: 6.8,
          acceleration: 38,
          deceleration: 44,
          turnSpeedDegrees: 360,
          angularAccelerationDegrees: 1_800,
          angularDecelerationDegrees: 2_160,
        },
        resources: { health: 100, guard: 100 },
        attackStartupTurnDegrees: 12,
        light: {
          windupMs: 85,
          activeMs: 67,
          recoveryMs: 210,
          cooldownMs: 362,
          range: 2.05,
          arcDegrees: 100,
          healthDamage: 7,
          blockedHealthDamage: 2,
          guardDamage: 9,
        },
        heavy: {
          windupMs: 240,
          activeMs: 100,
          recoveryMs: 420,
          cooldownMs: 760,
          range: 2.4,
          arcDegrees: 85,
          healthDamage: 15,
          blockedHealthDamage: 4,
          guardDamage: 20,
        },
      },
    ],
  },
});
