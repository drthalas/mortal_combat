import { afterEach, describe, expect, it } from 'vitest';

import { defaultGameConfig } from '@mk/game-config';
import { PROTOCOL_VERSION } from '@mk/protocol';

import { createGameServer, type GameServer } from '../../apps/game-server/src/server.js';
import { WsTestClient } from '../helpers/ws-test-client.js';

let running: GameServer | undefined;
const clients: WsTestClient[] = [];

afterEach(async () => {
  for (const client of clients.splice(0)) client.terminate();
  await running?.stop();
  running = undefined;
});

async function hello(url: string, name: string, reconnectClaim?: string) {
  const client = await WsTestClient.connect(url);
  clients.push(client);
  client.send({
    v: PROTOCOL_VERSION,
    type: 'hello',
    payload: {
      displayName: name,
      clientBuild: 'reconnect-test',
      ...(reconnectClaim === undefined ? {} : { reconnectClaim }),
    },
  });
  return { client, welcome: await client.next('welcome') };
}

async function activePair(url: string) {
  const first = await hello(url, 'A');
  const second = await hello(url, 'B');
  first.client.send({
    v: PROTOCOL_VERSION,
    type: 'create_room',
    payload: { fighterId: 'kestrel-vale', paletteId: 'primary' },
  });
  const room = (await first.client.next('room_joined')).payload.room;
  await first.client.next(
    'slice_started',
    (message) => message.payload.snapshot.match.phase === 'waiting',
  );
  second.client.send({
    v: PROTOCOL_VERSION,
    type: 'join_room',
    payload: { roomId: room.roomId, fighterId: 'sena-gale', paletteId: 'alternate' },
  });
  await second.client.next('room_joined');
  const [firstStarted, secondStarted] = await Promise.all([
    first.client.next(
      'slice_started',
      (message) => message.payload.snapshot.match.phase === 'countdown',
    ),
    second.client.next(
      'slice_started',
      (message) => message.payload.snapshot.match.phase === 'countdown',
    ),
  ]);
  return { first, second, room, firstStarted, secondStarted };
}

describe('active-session reconnect', () => {
  it('resumes with a rotated one-use claim, rejects replay, and returns both to lobby', async () => {
    running = createGameServer({ port: 0, host: '127.0.0.1', allowedOrigins: [] });
    const address = await running.start();
    const url = `ws://127.0.0.1:${address.port}/ws`;
    const { first, second } = await activePair(url);
    const originalClaim = first.welcome.payload.reconnectClaim;

    first.client.terminate();
    expect((await second.client.next('session_status')).payload.status).toBe('reconnecting');

    const resumed = await hello(url, 'A', originalClaim);
    expect(resumed.welcome.payload.resumed).toBe(true);
    expect(resumed.welcome.payload.reconnectClaim).not.toBe(originalClaim);
    await resumed.client.next('slice_started');
    expect((await second.client.next('session_status')).payload.status).toBe('connected');

    const replay = await WsTestClient.connect(url);
    clients.push(replay);
    replay.send({
      v: PROTOCOL_VERSION,
      type: 'hello',
      payload: { displayName: 'A', clientBuild: 'reconnect-test', reconnectClaim: originalClaim },
    });
    expect((await replay.next('error')).payload.code).toBe('RECONNECT_INVALID');

    resumed.client.send({ v: PROTOCOL_VERSION, type: 'leave_room', payload: {} });
    expect((await resumed.client.next('room_closed')).payload.reason).toBe('participant_left');
    expect((await second.client.next('room_closed')).payload.reason).toBe('participant_left');
  });

  it('closes the active room after the reconnect window expires', async () => {
    running = createGameServer({
      port: 0,
      host: '127.0.0.1',
      allowedOrigins: [],
      config: {
        ...defaultGameConfig,
        reconnect: { graceMs: 100, windowMs: 1_000 },
      },
    });
    const address = await running.start();
    const url = `ws://127.0.0.1:${address.port}/ws`;
    const { first, second } = await activePair(url);

    first.client.terminate();
    await second.client.next(
      'session_status',
      (message) => message.payload.status === 'reconnecting',
    );
    await second.client.next(
      'session_status',
      (message) => message.payload.status === 'grace_elapsed',
    );
    expect((await second.client.next('room_closed', () => true, 2_500)).payload.reason).toBe(
      'session_expired',
    );
  });

  it('restores combat state and event watermark without duplicating damage or match result', async () => {
    running = createGameServer({
      port: 0,
      host: '127.0.0.1',
      allowedOrigins: [],
      config: {
        ...defaultGameConfig,
        combat: {
          ...defaultGameConfig.combat,
          light: {
            ...defaultGameConfig.combat.light,
            windupMs: 17,
            activeMs: 17,
            recoveryMs: 17,
            cooldownMs: 51,
          },
        },
        round: {
          ...defaultGameConfig.round,
          countdownMs: 17,
          fightBannerMs: 17,
          durationMs: 10_000,
          resultMs: 17,
        },
      },
    });
    const address = await running.start();
    const url = `ws://127.0.0.1:${address.port}/ws`;
    const { first, second, room, firstStarted, secondStarted } = await activePair(url);
    const firstId = firstStarted.payload.participantId;
    const secondId = secondStarted.payload.participantId;
    const authoritativeRoom = running.rooms.get(room.roomId)!;
    const attacker = authoritativeRoom.participants.find(
      (participant) => participant.participantId === firstId,
    )!;
    const target = authoritativeRoom.participants.find(
      (participant) => participant.participantId === secondId,
    )!;
    const placeInRange = (): void => {
      attacker.position = { x: -0.75, z: 0 };
      attacker.facing = { x: 1, z: 0 };
      target.position = { x: 0.75, z: 0 };
      target.facing = { x: -1, z: 0 };
    };

    await first.client.next('snapshot', (message) => message.payload.match.phase === 'fighting');
    placeInRange();
    first.client.send({
      v: PROTOCOL_VERSION,
      type: 'combat_command',
      payload: {
        sequence: 1,
        clientTime: 1,
        action: 'light',
        facing: { x: 1, z: 0 },
      },
    });
    await first.client.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) => participant.participantId === secondId && participant.health === 92,
      ),
    );
    await first.client.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === firstId &&
          participant.action.type === 'idle' &&
          participant.cooldownUntilTick <= message.payload.serverTick,
      ),
    );

    attacker.roundWins = 1;
    target.health = 8;
    placeInRange();
    first.client.send({
      v: PROTOCOL_VERSION,
      type: 'combat_command',
      payload: {
        sequence: 2,
        clientTime: 2,
        action: 'light',
        facing: { x: 1, z: 0 },
      },
    });
    const completed = await first.client.next(
      'snapshot',
      (message) => message.payload.match.phase === 'match_result',
    );
    const completedWatermark = completed.payload.match.latestEventSequence;
    const completedEventIds = completed.payload.match.recentEvents.map((event) => event.eventId);
    expect(
      completed.payload.match.recentEvents.filter((event) => event.type === 'match_ended'),
    ).toHaveLength(1);
    expect(
      completed.payload.match.recentEvents.filter(
        (event) => event.type === 'hit' && event.targetParticipantId === secondId,
      ),
    ).toHaveLength(2);

    const originalClaim = first.welcome.payload.reconnectClaim;
    first.client.terminate();
    await second.client.next(
      'session_status',
      (message) => message.payload.status === 'reconnecting',
    );
    const resumed = await hello(url, 'A', originalClaim);
    expect(resumed.welcome.payload.resumed).toBe(true);
    const restored = await resumed.client.next('slice_started');
    const restoredAttacker = restored.payload.snapshot.participants.find(
      (participant) => participant.participantId === firstId,
    )!;
    const restoredTarget = restored.payload.snapshot.participants.find(
      (participant) => participant.participantId === secondId,
    )!;
    expect(restored.payload.snapshot.match.phase).toBe('match_result');
    expect(restored.payload.snapshot.match.latestEventSequence).toBe(completedWatermark);
    expect(restored.payload.snapshot.match.recentEvents.map((event) => event.eventId)).toEqual(
      completedEventIds,
    );
    expect(
      restored.payload.snapshot.match.recentEvents.filter((event) => event.type === 'match_ended'),
    ).toHaveLength(1);
    expect(restoredAttacker.roundWins).toBe(2);
    expect(restoredTarget.health).toBe(0);

    const later = await resumed.client.next('snapshot');
    expect(later.payload.match.latestEventSequence).toBe(completedWatermark);
    expect(later.payload.match.recentEvents.map((event) => event.eventId)).toEqual(
      completedEventIds,
    );
    expect(
      later.payload.participants.find((participant) => participant.participantId === secondId)
        ?.health,
    ).toBe(0);
  });
});
