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
  first.client.send({ v: PROTOCOL_VERSION, type: 'create_room', payload: {} });
  const room = (await first.client.next('room_joined')).payload.room;
  second.client.send({
    v: PROTOCOL_VERSION,
    type: 'join_room',
    payload: { roomId: room.roomId },
  });
  await first.client.next('slice_started');
  await second.client.next('slice_started');
  return { first, second };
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
});
