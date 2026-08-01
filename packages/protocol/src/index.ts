import { z } from 'zod';

export const PROTOCOL_VERSION = 1 as const;

const idSchema = z.uuid();
const requestIdSchema = z.string().min(1).max(64);
const emptyPayloadSchema = z.object({}).strict();
const vectorSchema = z
  .object({
    x: z.number().finite().min(-1).max(1),
    z: z.number().finite().min(-1).max(1),
  })
  .strict();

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
export const createRoomMessageSchema = envelope('create_room', emptyPayloadSchema);
export const joinRoomMessageSchema = envelope('join_room', z.object({ roomId: idSchema }).strict());
export const inputMessageSchema = envelope(
  'input',
  z
    .object({
      sequence: z.number().int().positive().max(2_147_483_647),
      clientTime: z.number().finite().nonnegative(),
      move: vectorSchema,
      facing: vectorSchema,
    })
    .strict(),
);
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
  pingMessageSchema,
  leaveRoomMessageSchema,
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;
export type InputMessage = z.infer<typeof inputMessageSchema>;

export const roomSummarySchema = z
  .object({
    roomId: idSchema,
    creatorName: z.string(),
    mode: z.literal('primitive-1v1'),
    occupancy: z.number().int().min(0).max(2),
    capacity: z.literal(2),
    status: z.enum(['waiting', 'active']),
    joinable: z.boolean(),
    unavailableReason: z.string().optional(),
  })
  .strict();

export type RoomSummary = z.infer<typeof roomSummarySchema>;

export const participantSnapshotSchema = z
  .object({
    participantId: idSchema,
    displayName: z.string(),
    avatar: z.enum(['amber', 'cyan']),
    position: z.object({ x: z.number().finite(), z: z.number().finite() }).strict(),
    facing: z.object({ x: z.number().finite(), z: z.number().finite() }).strict(),
    connection: z.enum(['connected', 'reconnecting']),
    lastProcessedInput: z.number().int().nonnegative(),
  })
  .strict();

export type ParticipantSnapshot = z.infer<typeof participantSnapshotSchema>;

export const worldSnapshotSchema = z
  .object({
    roomId: idSchema,
    serverTick: z.number().int().nonnegative(),
    serverTime: z.number().finite().nonnegative(),
    participants: z.array(participantSnapshotSchema).max(2),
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
    participants: z.array(participantSnapshotSchema).max(2),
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
  'ROOM_NOT_FOUND',
  'ROOM_NOT_JOINABLE',
  'ROOM_FULL',
  'NOT_IN_ACTIVE_ROOM',
  'INVALID_INPUT',
  'STALE_INPUT',
  'INPUT_RATE_LIMITED',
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

export const serverMessageSchema = z.discriminatedUnion('type', [
  serverEnvelope(
    'welcome',
    z
      .object({
        sessionId: idSchema,
        reconnectClaim: z.string().min(32).max(512),
        reconnectExpiresAt: z.number().finite().nonnegative(),
        serverBuild: z.string(),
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
        config: z
          .object({
            tickRate: z.number().int().positive(),
            snapshotRate: z.number().int().positive(),
            interpolationMs: z.number().int().positive(),
            moveSpeed: z.number().positive(),
            arenaHalfWidth: z.number().positive(),
            arenaHalfDepth: z.number().positive(),
          })
          .strict(),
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
    throw new ProtocolDecodeError('Server message does not match the protocol schema');
  }
  return result.data;
}

export function encodeMessage(message: ClientMessage | ServerMessage): string {
  return JSON.stringify(message);
}
