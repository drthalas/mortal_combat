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

async function identified(url: string, displayName: string): Promise<WsTestClient> {
  const client = await WsTestClient.connect(url);
  clients.push(client);
  client.send({
    v: PROTOCOL_VERSION,
    type: 'hello',
    payload: { displayName, clientBuild: 'room-test' },
  });
  await client.next('welcome');
  return client;
}

describe('two-client room flow', () => {
  it('enters a waiting arena immediately, stays listed, and starts one countdown on join', async () => {
    running = createGameServer({
      port: 0,
      host: '127.0.0.1',
      allowedOrigins: [],
      config: {
        ...defaultGameConfig,
        round: { ...defaultGameConfig.round, countdownMs: 100, fightBannerMs: 50 },
      },
    });
    const address = await running.start();
    const url = `ws://127.0.0.1:${address.port}/ws`;
    const host = await identified(url, 'Host');
    const guest = await identified(url, 'Guest');

    host.send({
      v: PROTOCOL_VERSION,
      type: 'create_room',
      payload: { fighterId: 'orun-coil', paletteId: 'alternate' },
    });
    const room = (await host.next('room_joined')).payload.room;
    const waiting = await host.next('slice_started');
    expect(waiting.payload.snapshot.match.phase).toBe('waiting');
    expect(waiting.payload.snapshot.participants).toHaveLength(1);

    host.send({
      v: PROTOCOL_VERSION,
      type: 'input',
      payload: {
        sequence: 1,
        clientTime: 1,
        move: { x: 0, z: 1 },
        facing: { x: 1, z: 0 },
      },
    });
    await host.next('snapshot', (message) => message.payload.participants[0]!.position.z > 0);

    guest.send({ v: PROTOCOL_VERSION, type: 'list_rooms', payload: {} });
    expect((await guest.next('room_list')).payload.rooms[0]).toMatchObject({
      roomId: room.roomId,
      status: 'waiting',
      joinable: true,
    });

    guest.send({
      v: PROTOCOL_VERSION,
      type: 'join_room',
      payload: { roomId: room.roomId, fighterId: 'aster-rime', paletteId: 'primary' },
    });
    await guest.next('room_joined');
    const [hostStarted, guestStarted] = await Promise.all([
      host.next('slice_started', (message) => message.payload.snapshot.match.phase === 'countdown'),
      guest.next('slice_started'),
    ]);
    expect(hostStarted.payload.snapshot.match.countdownEndsAtTick).toBe(
      guestStarted.payload.snapshot.match.countdownEndsAtTick,
    );
    expect(hostStarted.payload.snapshot.participants.map((entry) => entry.position.x)).toEqual([
      -2, 2,
    ]);

    const fighting = await host.next(
      'snapshot',
      (message) => message.payload.match.phase === 'fighting',
    );
    expect(fighting.payload.match.roundEndsAtTick).toBeGreaterThan(fighting.payload.serverTick);
  });
});
