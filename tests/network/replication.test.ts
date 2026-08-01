import { afterEach, describe, expect, it } from 'vitest';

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
    payload: { displayName, clientBuild: 'network-test' },
  });
  await client.next('welcome');
  return client;
}

describe('authoritative replication', () => {
  it('moves on valid sequenced input and rejects duplicate and malformed input', async () => {
    running = createGameServer({ port: 0, host: '127.0.0.1', allowedOrigins: [] });
    const address = await running.start();
    const url = `ws://127.0.0.1:${address.port}/ws`;
    const first = await identified(url, 'A');
    const second = await identified(url, 'B');

    first.send({ v: PROTOCOL_VERSION, type: 'create_room', payload: {} });
    const room = (await first.next('room_joined')).payload.room;
    second.send({
      v: PROTOCOL_VERSION,
      type: 'join_room',
      payload: { roomId: room.roomId },
    });
    const startedFirst = await first.next('slice_started');
    await second.next('slice_started');
    const participantId = startedFirst.payload.participantId;
    const initialX = startedFirst.payload.snapshot.participants.find(
      (participant) => participant.participantId === participantId,
    )!.position.x;

    const input = {
      sequence: 1,
      clientTime: 1,
      move: { x: 1, z: 0 },
      facing: { x: 1, z: 0 },
    } as const;
    first.send({ v: PROTOCOL_VERSION, type: 'input', payload: input });
    const moved = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === participantId && participant.lastProcessedInput === 1,
      ),
    );
    const movedParticipant = moved.payload.participants.find(
      (participant) => participant.participantId === participantId,
    )!;
    expect(movedParticipant.position.x).toBeGreaterThan(initialX);

    first.send({ v: PROTOCOL_VERSION, type: 'input', payload: input });
    expect((await first.next('error')).payload.code).toBe('STALE_INPUT');

    first.sendRaw({
      v: PROTOCOL_VERSION,
      type: 'input',
      payload: { ...input, sequence: 2, move: { x: 4, z: 0 } },
    });
    expect((await first.next('error')).payload.code).toBe('INVALID_MESSAGE');
    const afterInvalid = await first.next('snapshot');
    expect(
      afterInvalid.payload.participants.find(
        (participant) => participant.participantId === participantId,
      )?.lastProcessedInput,
    ).toBe(1);
  });
});
