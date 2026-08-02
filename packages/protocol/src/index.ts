import { z } from 'zod';

export const PROTOCOL_VERSION = 3 as const;

export const fighterIds = ['aster-rime', 'kestrel-vale', 'orun-coil', 'sena-gale'] as const;
export const paletteIds = ['primary', 'alternate'] as const;
export const fighterIdSchema = z.enum(fighterIds);
export const paletteIdSchema = z.enum(paletteIds);
export type FighterId = z.infer<typeof fighterIdSchema>;
export type PaletteId = z.infer<typeof paletteIdSchema>;
export interface FighterSelection {
  readonly fighterId: FighterId;
  readonly paletteId: PaletteId;
}

const idSchema = z.uuid();
const requestIdSchema = z.string().min(1).max(64);
const emptyPayloadSchema = z.object({}).strict();
const inputVectorSchema = z
  .object({
    x: z.number().finite().min(-1).max(1),
    z: z.number().finite().min(-1).max(1),
  })
  .strict();
const facingIntentSchema = inputVectorSchema.refine((vector) => {
  const length = Math.hypot(vector.x, vector.z);
  return length >= 0.99 && length <= 1.01;
}, 'Facing intent must be normalized');
const stateVectorSchema = z
  .object({
    x: z.number().finite().min(-100).max(100),
    z: z.number().finite().min(-100).max(100),
  })
  .strict();
const sequenceSchema = z.number().int().positive().max(2_147_483_647);
const tickSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

const envelope = <T extends string, S extends z.ZodType>(type: T, payload: S) =>
  z
    .object({
      v: z.literal(PROTOCOL_VERSION),
      type: z.literal(type),
      requestId: requestIdSchema.optional(),
      payload,
    })
    .strict();

export const helloMessageSchema = envelope(
  'hello',
  z
    .object({
      displayName: z
        .string()
        .trim()
        .refine(
          (value) => [...value].length >= 1 && [...value].length <= 24,
          'Name must be 1–24 code points',
        )
        .refine(
          (value) =>
            [...value].every((character) => {
              const code = character.codePointAt(0) ?? 0;
              return code > 31 && code !== 127;
            }),
          'Name contains control characters',
        ),
      reconnectClaim: z.string().min(32).max(512).optional(),
      clientBuild: z.string().min(1).max(64),
    })
    .strict(),
);

export const listRoomsMessageSchema = envelope('list_rooms', emptyPayloadSchema);
const fighterSelectionSchema = z
  .object({ fighterId: fighterIdSchema, paletteId: paletteIdSchema })
  .strict();
export const createRoomMessageSchema = envelope('create_room', fighterSelectionSchema);
export const joinRoomMessageSchema = envelope(
  'join_room',
  fighterSelectionSchema.extend({ roomId: idSchema }).strict(),
);
export const inputMessageSchema = envelope(
  'input',
  z
    .object({
      sequence: sequenceSchema,
      clientTime: z.number().finite().nonnegative(),
      move: inputVectorSchema,
      facing: inputVectorSchema,
    })
    .strict(),
);
export const combatCommandMessageSchema = envelope(
  'combat_command',
  z.discriminatedUnion('action', [
    z
      .object({
        sequence: sequenceSchema,
        clientTime: z.number().finite().nonnegative(),
        action: z.literal('light'),
        facing: facingIntentSchema,
      })
      .strict(),
    z
      .object({
        sequence: sequenceSchema,
        clientTime: z.number().finite().nonnegative(),
        action: z.literal('heavy'),
        facing: facingIntentSchema,
      })
      .strict(),
    z
      .object({
        sequence: sequenceSchema,
        clientTime: z.number().finite().nonnegative(),
        action: z.literal('block_start'),
      })
      .strict(),
    z
      .object({
        sequence: sequenceSchema,
        clientTime: z.number().finite().nonnegative(),
        action: z.literal('block_end'),
      })
      .strict(),
  ]),
);
export const requestRematchMessageSchema = envelope('request_rematch', emptyPayloadSchema);
export const pingMessageSchema = envelope(
  'ping',
  z.object({ clientTime: z.number().finite().nonnegative() }).strict(),
);
export const leaveRoomMessageSchema = envelope('leave_room', emptyPayloadSchema);

export const clientMessageSchema = z.discriminatedUnion('type', [
  helloMessageSchema,
  listRoomsMessageSchema,
  createRoomMessageSchema,
  joinRoomMessageSchema,
  inputMessageSchema,
  combatCommandMessageSchema,
  requestRematchMessageSchema,
  pingMessageSchema,
  leaveRoomMessageSchema,
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;
export type InputMessage = z.infer<typeof inputMessageSchema>;
export type CombatCommandMessage = z.infer<typeof combatCommandMessageSchema>;

export const roomSummarySchema = z
  .object({
    roomId: idSchema,
    creatorName: z.string().min(1).max(24),
    fighterId: fighterIdSchema,
    paletteId: paletteIdSchema,
    mode: z.literal('primitive-1v1'),
    occupancy: z.number().int().min(0).max(2),
    capacity: z.literal(2),
    status: z.enum(['waiting', 'active']),
    joinable: z.boolean(),
    unavailableReason: z.string().max(128).optional(),
  })
  .strict();

export type RoomSummary = z.infer<typeof roomSummarySchema>;

export const participantActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('idle') }).strict(),
  z.object({ type: z.literal('blocking'), startedAtTick: tickSchema }).strict(),
  z
    .object({
      type: z.literal('attacking'),
      attack: z.enum(['light', 'heavy']),
      startedAtTick: tickSchema,
      phase: z.enum(['windup', 'active', 'recovery']),
      resolved: z.boolean(),
    })
    .strict(),
  z.object({ type: z.literal('guard_break'), endsAtTick: tickSchema }).strict(),
  z.object({ type: z.literal('knocked_out'), atTick: tickSchema }).strict(),
]);

export type ParticipantAction = z.infer<typeof participantActionSchema>;

export const combatEventSchema = z
  .object({
    eventId: idSchema,
    eventSequence: sequenceSchema,
    serverTick: tickSchema,
    type: z.enum([
      'attack_started',
      'blocked',
      'hit',
      'guard_broken',
      'knockout',
      'round_started',
      'round_ended',
      'match_ended',
      'rematch_started',
    ]),
    actorParticipantId: idSchema.optional(),
    targetParticipantId: idSchema.optional(),
    attack: z.enum(['light', 'heavy']).optional(),
    healthDelta: z.number().finite().max(0).optional(),
    guardDelta: z.number().finite().max(0).optional(),
    roundWinnerParticipantId: idSchema.optional(),
  })
  .strict();

export type CombatEvent = z.infer<typeof combatEventSchema>;

export const matchSnapshotSchema = z
  .object({
    bestOf: z.literal(3),
    roundNumber: z.number().int().positive().max(99),
    phase: z.enum(['waiting', 'countdown', 'fighting', 'round_result', 'match_result']),
    phaseStartedAtTick: tickSchema,
    countdownEndsAtTick: tickSchema.optional(),
    fightBannerEndsAtTick: tickSchema.optional(),
    roundEndsAtTick: tickSchema.optional(),
    suddenDeath: z.boolean(),
    winnerParticipantId: idSchema.optional(),
    resultReason: z.enum(['knockout', 'timeout', 'double_ko', 'tie_replay']).optional(),
    latestEventSequence: tickSchema,
    recentEvents: z.array(combatEventSchema).max(128),
  })
  .strict();

export type MatchSnapshot = z.infer<typeof matchSnapshotSchema>;

export const participantSnapshotSchema = z
  .object({
    participantId: idSchema,
    displayName: z.string().min(1).max(24),
    avatar: z.enum(['amber', 'cyan']),
    fighterId: fighterIdSchema,
    paletteId: paletteIdSchema,
    position: stateVectorSchema,
    velocity: stateVectorSchema,
    facing: stateVectorSchema,
    angularVelocity: z.number().finite().min(-100).max(100),
    connection: z.enum(['connected', 'reconnecting']),
    lastProcessedInput: tickSchema,
    lastProcessedCombatCommand: tickSchema,
    health: z.number().finite().min(0).max(100),
    guard: z.number().finite().min(0).max(100),
    action: participantActionSchema,
    cooldownUntilTick: tickSchema,
    roundWins: z.number().int().min(0).max(2),
    rematchRequested: z.boolean(),
  })
  .strict();

export type ParticipantSnapshot = z.infer<typeof participantSnapshotSchema>;

export const worldSnapshotSchema = z
  .object({
    roomId: idSchema,
    serverTick: tickSchema,
    serverTime: z.number().finite().nonnegative(),
    participants: z.array(participantSnapshotSchema).min(1).max(2),
    match: matchSnapshotSchema,
  })
  .strict();

export type WorldSnapshot = z.infer<typeof worldSnapshotSchema>;

export const roomDetailSchema = z
  .object({
    roomId: idSchema,
    creatorParticipantId: idSchema,
    mode: z.literal('primitive-1v1'),
    capacity: z.literal(2),
    status: z.enum(['waiting', 'active']),
    participants: z.array(participantSnapshotSchema).min(1).max(2),
  })
  .strict();

export type RoomDetail = z.infer<typeof roomDetailSchema>;

export const errorCodeSchema = z.enum([
  'INVALID_MESSAGE',
  'MESSAGE_TOO_LARGE',
  'INCOMPATIBLE_PROTOCOL',
  'HELLO_REQUIRED',
  'ALREADY_IDENTIFIED',
  'INVALID_GUEST_NAME',
  'ALREADY_IN_ROOM',
  'INVALID_SELECTION',
  'ROSTER_CONFIG_MISMATCH',
  'ROOM_NOT_FOUND',
  'ROOM_NOT_JOINABLE',
  'ROOM_FULL',
  'NOT_IN_ACTIVE_ROOM',
  'INVALID_INPUT',
  'STALE_INPUT',
  'INPUT_RATE_LIMITED',
  'INVALID_COMBAT_COMMAND',
  'STALE_COMBAT_COMMAND',
  'COMBAT_RATE_LIMITED',
  'COMBAT_NOT_ACTIVE',
  'COMBAT_ACTION_BLOCKED',
  'REMATCH_NOT_AVAILABLE',
  'RECONNECT_INVALID',
  'RECONNECT_EXPIRED',
  'ORIGIN_NOT_ALLOWED',
  'INTERNAL_ERROR',
]);

export type ErrorCode = z.infer<typeof errorCodeSchema>;

const serverEnvelope = <T extends string, S extends z.ZodType>(type: T, payload: S) =>
  z
    .object({
      v: z.literal(PROTOCOL_VERSION),
      type: z.literal(type),
      payload,
    })
    .strict();

const profileAttackSchema = z
  .object({
    windupMs: z.number().int().positive(),
    activeMs: z.number().int().positive(),
    recoveryMs: z.number().int().nonnegative(),
    cooldownMs: z.number().int().positive(),
    range: z.number().positive(),
    arcDegrees: z.number().positive().max(180),
    healthDamage: z.number().positive().max(100),
    blockedHealthDamage: z.number().nonnegative().max(100),
    guardDamage: z.number().positive().max(100),
  })
  .strict();

const fighterProfileSchema = z
  .object({
    fighterId: fighterIdSchema,
    profileId: z.string().min(1).max(64),
    movement: z
      .object({
        speed: z.number().positive(),
        acceleration: z.number().positive(),
        deceleration: z.number().positive(),
        turnSpeedDegrees: z.number().positive(),
        angularAccelerationDegrees: z.number().positive(),
        angularDecelerationDegrees: z.number().positive(),
      })
      .strict(),
    resources: z.object({ health: z.literal(100), guard: z.literal(100) }).strict(),
    attackStartupTurnDegrees: z.number().positive().max(180),
    light: profileAttackSchema,
    heavy: profileAttackSchema,
  })
  .strict();

const sliceConfigSchema = z
  .object({
    configIdentity: z.string().min(1).max(64),
    rosterConfigVersion: z.literal('mk006c-roster-v1'),
    profileId: z.string().min(1).max(64),
    fighterProfiles: z.array(fighterProfileSchema).length(4),
    tickRate: z.number().int().positive(),
    snapshotRate: z.number().int().positive(),
    interpolationMs: z.number().int().positive(),
    moveSpeed: z.number().positive(),
    acceleration: z.number().positive(),
    deceleration: z.number().positive(),
    turnSpeed: z.number().positive(),
    angularAcceleration: z.number().positive(),
    angularDeceleration: z.number().positive(),
    arenaHalfWidth: z.number().positive(),
    arenaHalfDepth: z.number().positive(),
    maxPendingInputs: z.number().int().positive().max(1_000),
    attackStartupTurnRadians: z.number().positive().max(Math.PI),
    camera: z
      .object({
        sensitivity: z.number().positive(),
        minSensitivity: z.number().positive(),
        maxSensitivity: z.number().positive(),
        sensitivityStep: z.number().positive(),
        yawRadiansPerPixel: z.number().positive(),
        pitchRadiansPerPixel: z.number().positive(),
        maxYawSpeedDegrees: z.number().positive(),
        maxPitchSpeedDegrees: z.number().positive(),
        yawAccelerationDegrees: z.number().positive(),
        yawDecelerationDegrees: z.number().positive(),
        pitchAccelerationDegrees: z.number().positive(),
        pitchDecelerationDegrees: z.number().positive(),
        minPitchDegrees: z.number().finite(),
        maxPitchDegrees: z.number().finite(),
        boomDistance: z.number().positive(),
        targetHeight: z.number().positive(),
        verticalOffset: z.number().positive(),
        shoulderOffset: z.number().nonnegative(),
        lookAhead: z.number().nonnegative(),
        minimumObstructionDistance: z.number().positive(),
        obstructionPadding: z.number().positive(),
        obstructionRestoreSpeed: z.number().positive(),
        maxStepSeconds: z.number().positive().max(0.1),
      })
      .strict(),
    countdownTicks: z.number().int().positive(),
    fightBannerTicks: z.number().int().positive(),
    roundDurationTicks: z.number().int().positive(),
    suddenDeathTicks: z.number().int().positive(),
    resultTicks: z.number().int().positive(),
  })
  .strict();

export type SliceConfig = z.infer<typeof sliceConfigSchema>;

export const serverMessageSchema = z.discriminatedUnion('type', [
  serverEnvelope(
    'welcome',
    z
      .object({
        sessionId: idSchema,
        reconnectClaim: z.string().min(32).max(512),
        reconnectExpiresAt: z.number().finite().nonnegative(),
        serverBuild: z.string().min(1).max(64),
        protocolVersion: z.literal(PROTOCOL_VERSION),
        resumed: z.boolean(),
      })
      .strict(),
  ),
  serverEnvelope('room_list', z.object({ rooms: z.array(roomSummarySchema) }).strict()),
  serverEnvelope(
    'room_joined',
    z.object({ room: roomDetailSchema, participantId: idSchema }).strict(),
  ),
  serverEnvelope(
    'slice_started',
    z
      .object({
        room: roomDetailSchema,
        participantId: idSchema,
        snapshot: worldSnapshotSchema,
        config: sliceConfigSchema,
      })
      .strict(),
  ),
  serverEnvelope('snapshot', worldSnapshotSchema),
  serverEnvelope(
    'session_status',
    z
      .object({
        status: z.enum(['connected', 'reconnecting', 'grace_elapsed']),
        participantId: idSchema.optional(),
        deadline: z.number().finite().optional(),
      })
      .strict(),
  ),
  serverEnvelope(
    'room_closed',
    z
      .object({ reason: z.enum(['participant_left', 'session_expired', 'server_shutdown']) })
      .strict(),
  ),
  serverEnvelope(
    'pong',
    z.object({ clientTime: z.number().finite(), serverTime: z.number().finite() }).strict(),
  ),
  serverEnvelope(
    'error',
    z
      .object({
        code: errorCodeSchema,
        message: z.string().min(1).max(256),
        recoverable: z.boolean(),
        requestId: requestIdSchema.optional(),
      })
      .strict(),
  ),
]);

export type ServerMessage = z.infer<typeof serverMessageSchema>;

export class ProtocolDecodeError extends Error {
  public constructor(
    message: string,
    public readonly code: ErrorCode = 'INVALID_MESSAGE',
  ) {
    super(message);
    this.name = 'ProtocolDecodeError';
  }
}

export function decodeClientMessage(raw: string, maxBytes = 16_384): ClientMessage {
  if (new TextEncoder().encode(raw).byteLength > maxBytes) {
    throw new ProtocolDecodeError('Message is too large', 'MESSAGE_TOO_LARGE');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ProtocolDecodeError('Message is not valid JSON');
  }
  const result = clientMessageSchema.safeParse(parsed);
  if (!result.success) {
    const version = z.object({ v: z.number().optional() }).passthrough().safeParse(parsed);
    if (version.success && version.data.v !== undefined && version.data.v !== PROTOCOL_VERSION) {
      throw new ProtocolDecodeError('Protocol version is incompatible', 'INCOMPATIBLE_PROTOCOL');
    }
    throw new ProtocolDecodeError('Message does not match the protocol schema');
  }
  return result.data;
}

export function decodeServerMessage(raw: string): ServerMessage {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ProtocolDecodeError('Server message is not valid JSON');
  }
  const result = serverMessageSchema.safeParse(parsed);
  if (!result.success) {
    const version = z.object({ v: z.number().optional() }).passthrough().safeParse(parsed);
    if (version.success && version.data.v !== undefined && version.data.v !== PROTOCOL_VERSION) {
      throw new ProtocolDecodeError('Protocol version is incompatible', 'INCOMPATIBLE_PROTOCOL');
    }
    throw new ProtocolDecodeError('Server message does not match the protocol schema');
  }
  return result.data;
}

export function encodeMessage(message: ClientMessage | ServerMessage): string {
  return JSON.stringify(message);
}
