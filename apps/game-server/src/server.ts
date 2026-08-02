import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';

import Fastify from 'fastify';
import WebSocket, { WebSocketServer } from 'ws';

import { defaultGameConfig, fighterProfileFor, type GameConfig } from '@mk/game-config';
import { millisecondsToTicks } from '@mk/game-core';
import { createJsonLogger, type StructuredLogger } from '@mk/observability';
import {
  PROTOCOL_VERSION,
  ProtocolDecodeError,
  decodeClientMessage,
  encodeMessage,
  type ClientMessage,
  type ErrorCode,
  type ServerMessage,
  type WorldSnapshot,
} from '@mk/protocol';

import { RoomError, RoomRegistry } from './lobby/room-registry.js';
import { CombatCommandError } from './match/combat-system.js';
import { MatchInputError, MatchScheduler } from './match/match-scheduler.js';
import { SessionError, SessionRegistry, type GuestSession } from './session/session-registry.js';

export interface GameServerOptions {
  readonly port?: number;
  readonly host?: string;
  readonly allowedOrigins?: readonly string[];
  readonly build?: string;
  readonly config?: GameConfig;
  readonly logger?: StructuredLogger;
}

export interface StartedAddress {
  readonly host: string;
  readonly port: number;
}

export interface GameServer {
  readonly rooms: RoomRegistry;
  readonly sessions: SessionRegistry;
  readonly scheduler: MatchScheduler;
  start(): Promise<StartedAddress>;
  stop(): Promise<void>;
}

interface ConnectionContext {
  readonly connectionId: string;
  sessionId: string | undefined;
  controlTimes: number[];
}

interface TrafficMetrics {
  inboundMessages: number;
  outboundMessages: number;
  inboundBytes: number;
  outboundBytes: number;
  rejectedMessages: number;
  rejectedByCode: Partial<Record<ErrorCode, number>>;
}

export function createGameServer(options: GameServerOptions = {}): GameServer {
  const config = options.config ?? defaultGameConfig;
  const logger = options.logger ?? createJsonLogger();
  const allowedOrigins = new Set(options.allowedOrigins ?? ['http://localhost:5173']);
  const build = options.build ?? 'development';
  const app = Fastify({ logger: false });
  const wss = new WebSocketServer({ noServer: true, maxPayload: config.network.maxMessageBytes });
  const rooms = new RoomRegistry(config);
  const sessions = new SessionRegistry(config.reconnect.windowMs);
  const socketsBySession = new Map<string, WebSocket>();
  const contexts = new Map<WebSocket, ConnectionContext>();
  const traffic: TrafficMetrics = {
    inboundMessages: 0,
    outboundMessages: 0,
    inboundBytes: 0,
    outboundBytes: 0,
    rejectedMessages: 0,
    rejectedByCode: {},
  };
  let ready = false;
  let sweepTimer: ReturnType<typeof setInterval> | undefined;

  const send = (socket: WebSocket, message: ServerMessage): void => {
    if (socket.readyState !== WebSocket.OPEN) return;
    const encoded = encodeMessage(message);
    traffic.outboundMessages += 1;
    traffic.outboundBytes += Buffer.byteLength(encoded);
    socket.send(encoded);
  };

  const broadcastRoom = (roomId: string, message: ServerMessage): void => {
    const room = rooms.get(roomId);
    if (room === undefined) return;
    for (const participant of room.participants) {
      const socket = socketsBySession.get(participant.sessionId);
      if (socket !== undefined) send(socket, message);
    }
  };

  const scheduler = new MatchScheduler(rooms, config, (snapshot) => {
    broadcastRoom(snapshot.roomId, {
      v: PROTOCOL_VERSION,
      type: 'snapshot',
      payload: snapshot,
    });
  });

  app.get('/health/live', async () => ({
    status: 'live',
    build,
    protocolVersion: PROTOCOL_VERSION,
    configIdentity: config.identity,
  }));

  app.get('/health/ready', async (_request, reply) => {
    if (!ready) reply.code(503);
    return { status: ready ? 'ready' : 'not_ready' };
  });

  app.get('/diagnostics', async () => {
    const elapsedSeconds = Math.max(1, (Date.now() - scheduler.metrics.startedAt) / 1_000);
    return {
      build,
      protocolVersion: PROTOCOL_VERSION,
      configIdentity: config.identity,
      connections: contexts.size,
      sessions: sessions.count(),
      rooms: rooms.count(),
      scheduler: {
        tickRateObserved: scheduler.metrics.ticks / elapsedSeconds,
        snapshotRateObserved: scheduler.metrics.snapshots / elapsedSeconds,
        ticks: scheduler.metrics.ticks,
        snapshots: scheduler.metrics.snapshots,
        lastTickDurationMs: scheduler.metrics.lastTickDurationMs,
        maxTickDurationMs: scheduler.metrics.maxTickDurationMs,
      },
      inputs: rooms.playableRooms().flatMap((room) =>
        room.participants.map((participant) => ({
          avatar: participant.avatar,
          fighterId: participant.fighterId,
          paletteId: participant.paletteId,
          accepted: participant.acceptedInputs,
          rejected: participant.rejectedInputs,
          lastEnqueued: participant.lastEnqueuedInput,
          lastProcessed: participant.lastProcessedInput,
          availableRateTokens: participant.inputRateTokens,
          acceptedCombatCommands: participant.acceptedCombatCommands,
          rejectedCombatCommands: participant.rejectedCombatCommands,
          lastProcessedCombatCommand: participant.lastProcessedCombatCommand,
        })),
      ),
      traffic: { ...traffic },
    };
  });

  const sendError = (
    socket: WebSocket,
    code: ErrorCode,
    message: string,
    recoverable: boolean,
    requestId?: string,
  ): void => {
    traffic.rejectedMessages += 1;
    traffic.rejectedByCode[code] = (traffic.rejectedByCode[code] ?? 0) + 1;
    send(socket, {
      v: PROTOCOL_VERSION,
      type: 'error',
      payload: {
        code,
        message,
        recoverable,
        ...(requestId === undefined ? {} : { requestId }),
      },
    });
  };

  const requireSession = (context: ConnectionContext): GuestSession => {
    const session = context.sessionId === undefined ? undefined : sessions.get(context.sessionId);
    if (session === undefined)
      throw new ProtocolDecodeError('Identify with hello first', 'HELLO_REQUIRED');
    return session;
  };

  const sliceStarted = (
    session: GuestSession,
    snapshot?: WorldSnapshot,
  ): ServerMessage | undefined => {
    if (session.roomId === undefined || session.participantId === undefined) return undefined;
    const room = rooms.get(session.roomId);
    if (room === undefined || room.status === 'closed') return undefined;
    const localParticipant = room.participants.find(
      (participant) => participant.participantId === session.participantId,
    );
    if (localParticipant === undefined) return undefined;
    const profile = fighterProfileFor(config, localParticipant.fighterId);
    return {
      v: PROTOCOL_VERSION,
      type: 'slice_started',
      payload: {
        room: rooms.detail(room),
        participantId: session.participantId,
        snapshot: snapshot ?? scheduler.snapshot(room.roomId),
        config: {
          configIdentity: config.identity,
          rosterConfigVersion: config.roster.configVersion,
          profileId: profile.profileId,
          fighterProfiles: config.roster.profiles.map((entry) => ({
            ...entry,
            movement: { ...entry.movement },
            resources: { ...entry.resources },
            light: { ...entry.light },
            heavy: { ...entry.heavy },
          })),
          tickRate: config.network.tickRate,
          snapshotRate: config.network.snapshotRate,
          interpolationMs: config.network.interpolationMs,
          moveSpeed: profile.movement.speed,
          acceleration: profile.movement.acceleration,
          deceleration: profile.movement.deceleration,
          turnSpeed: (profile.movement.turnSpeedDegrees * Math.PI) / 180,
          angularAcceleration: (profile.movement.angularAccelerationDegrees * Math.PI) / 180,
          angularDeceleration: (profile.movement.angularDecelerationDegrees * Math.PI) / 180,
          arenaHalfWidth: config.arena.halfWidth,
          arenaHalfDepth: config.arena.halfDepth,
          maxPendingInputs: config.network.inputBurst,
          attackStartupTurnRadians: (profile.attackStartupTurnDegrees * Math.PI) / 180,
          camera: { ...config.camera },
          countdownTicks: millisecondsToTicks(config.round.countdownMs, config.network.tickRate),
          fightBannerTicks: millisecondsToTicks(
            config.round.fightBannerMs,
            config.network.tickRate,
          ),
          roundDurationTicks: millisecondsToTicks(config.round.durationMs, config.network.tickRate),
          suddenDeathTicks: millisecondsToTicks(
            config.round.suddenDeathMs,
            config.network.tickRate,
          ),
          resultTicks: millisecondsToTicks(config.round.resultMs, config.network.tickRate),
        },
      },
    };
  };

  const closeRoom = (
    roomId: string,
    reason: 'participant_left' | 'session_expired' | 'server_shutdown',
  ): void => {
    const room = rooms.get(roomId);
    if (room === undefined) return;
    const participants = [...room.participants];
    const message: ServerMessage = {
      v: PROTOCOL_VERSION,
      type: 'room_closed',
      payload: { reason },
    };
    for (const participant of participants) {
      const socket = socketsBySession.get(participant.sessionId);
      if (socket !== undefined) send(socket, message);
      sessions.clearRoom(participant.sessionId);
    }
    rooms.close(roomId, reason);
  };

  const enforceControlRate = (context: ConnectionContext, now: number): void => {
    context.controlTimes = context.controlTimes.filter((timestamp) => timestamp > now - 1_000);
    if (context.controlTimes.length >= config.network.controlRatePerSecond) {
      throw new ProtocolDecodeError('Control message rate exceeded', 'INPUT_RATE_LIMITED');
    }
    context.controlTimes.push(now);
  };

  const handleHello = (
    socket: WebSocket,
    context: ConnectionContext,
    message: Extract<ClientMessage, { type: 'hello' }>,
  ): void => {
    if (context.sessionId !== undefined) {
      sendError(
        socket,
        'ALREADY_IDENTIFIED',
        'Session is already identified',
        true,
        message.requestId,
      );
      return;
    }
    const now = Date.now();
    const result =
      message.payload.reconnectClaim === undefined
        ? sessions.create(message.payload.displayName, context.connectionId, now)
        : sessions.resume(message.payload.reconnectClaim, context.connectionId, now);
    context.sessionId = result.session.sessionId;
    socketsBySession.set(result.session.sessionId, socket);
    send(socket, {
      v: PROTOCOL_VERSION,
      type: 'welcome',
      payload: {
        sessionId: result.session.sessionId,
        reconnectClaim: result.reconnectClaim,
        reconnectExpiresAt: result.session.claimExpiresAt,
        serverBuild: build,
        protocolVersion: PROTOCOL_VERSION,
        resumed: message.payload.reconnectClaim !== undefined,
      },
    });

    const found = rooms.findBySession(result.session.sessionId);
    if (found !== undefined) {
      found.participant.connection = 'connected';
      const started = sliceStarted(result.session);
      if (started !== undefined) send(socket, started);
      broadcastRoom(found.room.roomId, {
        v: PROTOCOL_VERSION,
        type: 'session_status',
        payload: { status: 'connected', participantId: found.participant.participantId },
      });
    }
  };

  const handleMessage = (
    socket: WebSocket,
    context: ConnectionContext,
    message: ClientMessage,
  ): void => {
    if (message.type === 'hello') {
      handleHello(socket, context, message);
      return;
    }
    const session = requireSession(context);
    if (message.type !== 'input' && message.type !== 'combat_command' && message.type !== 'ping')
      enforceControlRate(context, Date.now());

    switch (message.type) {
      case 'list_rooms':
        send(socket, {
          v: PROTOCOL_VERSION,
          type: 'room_list',
          payload: { rooms: rooms.list() },
        });
        break;
      case 'create_room': {
        const created = rooms.create(session, message.payload);
        sessions.bindParticipant(
          session.sessionId,
          created.participant.participantId,
          created.room.roomId,
        );
        send(socket, {
          v: PROTOCOL_VERSION,
          type: 'room_joined',
          payload: {
            room: rooms.detail(created.room),
            participantId: created.participant.participantId,
          },
        });
        const started = sliceStarted(session, scheduler.snapshot(created.room.roomId));
        if (started !== undefined) send(socket, started);
        logger.info('room.created', { roomId: created.room.roomId, sessionId: session.sessionId });
        break;
      }
      case 'join_room': {
        const joined = rooms.join(message.payload.roomId, session, message.payload);
        scheduler.activate(joined.room.roomId);
        sessions.bindParticipant(
          session.sessionId,
          joined.participant.participantId,
          joined.room.roomId,
        );
        send(socket, {
          v: PROTOCOL_VERSION,
          type: 'room_joined',
          payload: {
            room: rooms.detail(joined.room),
            participantId: joined.participant.participantId,
          },
        });
        const snapshot = scheduler.snapshot(joined.room.roomId);
        for (const participant of joined.room.participants) {
          const participantSession = sessions.get(participant.sessionId);
          const participantSocket = socketsBySession.get(participant.sessionId);
          if (participantSession !== undefined && participantSocket !== undefined) {
            const started = sliceStarted(participantSession, snapshot);
            if (started !== undefined) send(participantSocket, started);
          }
        }
        logger.info('room.activated', { roomId: joined.room.roomId });
        break;
      }
      case 'input':
        if (session.participantId === undefined) {
          throw new MatchInputError('Session has no active participant', 'NOT_IN_ACTIVE_ROOM');
        }
        scheduler.enqueue(session.participantId, message.payload);
        break;
      case 'combat_command':
        if (session.participantId === undefined) {
          throw new CombatCommandError('Combat is not active', 'COMBAT_NOT_ACTIVE');
        }
        scheduler.enqueueCombat(session.participantId, message.payload);
        break;
      case 'request_rematch':
        if (session.participantId === undefined) {
          throw new CombatCommandError('Rematch is not available', 'REMATCH_NOT_AVAILABLE');
        }
        scheduler.requestRematch(session.participantId);
        break;
      case 'ping':
        send(socket, {
          v: PROTOCOL_VERSION,
          type: 'pong',
          payload: { clientTime: message.payload.clientTime, serverTime: Date.now() },
        });
        break;
      case 'leave_room':
        if (session.roomId !== undefined) closeRoom(session.roomId, 'participant_left');
        break;
    }
  };

  app.server.on('upgrade', (request, socket, head) => {
    const requestUrl = new URL(request.url ?? '/', 'http://localhost');
    const origin = request.headers.origin;
    if (
      requestUrl.pathname !== '/ws' ||
      (allowedOrigins.size > 0 && (origin === undefined || !allowedOrigins.has(origin)))
    ) {
      socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      socket.destroy();
      return;
    }
    wss.handleUpgrade(request, socket, head, (webSocket) =>
      wss.emit('connection', webSocket, request),
    );
  });

  wss.on('connection', (socket) => {
    const context: ConnectionContext = {
      connectionId: randomUUID(),
      sessionId: undefined,
      controlTimes: [],
    };
    contexts.set(socket, context);

    socket.on('message', (data, isBinary) => {
      const raw = data.toString();
      traffic.inboundMessages += 1;
      traffic.inboundBytes += Buffer.byteLength(raw);
      try {
        if (isBinary) throw new ProtocolDecodeError('Binary messages are not supported');
        const message = decodeClientMessage(raw, config.network.maxMessageBytes);
        handleMessage(socket, context, message);
      } catch (error) {
        const requestId = (() => {
          try {
            const candidate = JSON.parse(raw) as { requestId?: unknown };
            return typeof candidate.requestId === 'string' ? candidate.requestId : undefined;
          } catch {
            return undefined;
          }
        })();
        if (
          error instanceof RoomError ||
          error instanceof SessionError ||
          error instanceof MatchInputError ||
          error instanceof CombatCommandError
        ) {
          sendError(socket, error.code, error.message, true, requestId);
        } else if (error instanceof ProtocolDecodeError) {
          sendError(
            socket,
            error.code,
            error.message,
            error.code !== 'INCOMPATIBLE_PROTOCOL',
            requestId,
          );
          if (error.code === 'INCOMPATIBLE_PROTOCOL') socket.close(1002, 'Incompatible protocol');
        } else {
          logger.error('message.unhandled_error', {
            error: error instanceof Error ? error.message : 'unknown',
          });
          sendError(
            socket,
            'INTERNAL_ERROR',
            'The server could not process the message',
            true,
            requestId,
          );
        }
      }
    });

    socket.on('close', () => {
      contexts.delete(socket);
      if (context.sessionId === undefined) return;
      socketsBySession.delete(context.sessionId);
      const session = sessions.disconnect(context.sessionId);
      if (session?.participantId !== undefined && session.roomId !== undefined) {
        const found = rooms.findParticipant(session.participantId);
        if (found !== undefined) {
          found.participant.connection = 'reconnecting';
          found.participant.inputQueue.length = 0;
          found.participant.combatQueue.length = 0;
          found.participant.movementIntent = {
            move: { x: 0, z: 0 },
            facing: { ...found.participant.facing },
          };
          found.participant.lastEnqueuedInput = found.participant.lastProcessedInput;
          found.participant.lastEnqueuedCombatCommand =
            found.participant.lastProcessedCombatCommand;
          broadcastRoom(found.room.roomId, {
            v: PROTOCOL_VERSION,
            type: 'session_status',
            payload: {
              status: 'reconnecting',
              participantId: found.participant.participantId,
              deadline: session.claimExpiresAt,
            },
          });
          setTimeout(() => {
            const current = sessions.get(session.sessionId);
            if (current?.status === 'reconnecting' && current.roomId !== undefined) {
              broadcastRoom(current.roomId, {
                v: PROTOCOL_VERSION,
                type: 'session_status',
                payload: {
                  status: 'grace_elapsed',
                  participantId: current.participantId,
                  deadline: current.claimExpiresAt,
                },
              });
            }
          }, config.reconnect.graceMs).unref();
        }
      }
    });
  });

  return {
    rooms,
    sessions,
    scheduler,
    async start(): Promise<StartedAddress> {
      await app.listen({ port: options.port ?? 3001, host: options.host ?? '0.0.0.0' });
      ready = true;
      scheduler.start();
      sweepTimer = setInterval(() => {
        for (const expired of sessions.sweep()) {
          if (expired.roomId !== undefined) closeRoom(expired.roomId, 'session_expired');
        }
      }, 1_000);
      sweepTimer.unref();
      const address = app.server.address() as AddressInfo;
      logger.info('server.started', {
        host: address.address,
        port: address.port,
        build,
        protocolVersion: PROTOCOL_VERSION,
        configIdentity: config.identity,
      });
      return { host: address.address, port: address.port };
    },
    async stop(): Promise<void> {
      ready = false;
      if (sweepTimer !== undefined) clearInterval(sweepTimer);
      scheduler.stop();
      for (const room of [...rooms.playableRooms()]) closeRoom(room.roomId, 'server_shutdown');
      for (const socket of contexts.keys()) socket.close(1001, 'Server shutdown');
      await new Promise<void>((resolve) => wss.close(() => resolve()));
      await app.close();
    },
  };
}
