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

    first.send({
      v: PROTOCOL_VERSION,
      type: 'create_room',
      payload: { fighterId: 'aster-rime', paletteId: 'primary' },
    });
    const room = (await first.next('room_joined')).payload.room;
    const waitingFirst = await first.next('slice_started');
    const participantId = waitingFirst.payload.participantId;
    const initialX = waitingFirst.payload.snapshot.participants.find(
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
          participant.participantId === participantId &&
          participant.lastProcessedInput === 1 &&
          participant.position.x > initialX,
      ),
    );
    const movedParticipant = moved.payload.participants.find(
      (participant) => participant.participantId === participantId,
    )!;
    expect(movedParticipant.position.x).toBeGreaterThan(initialX);
    expect(movedParticipant.velocity.x).toBeGreaterThan(0);

    second.send({
      v: PROTOCOL_VERSION,
      type: 'join_room',
      payload: { roomId: room.roomId, fighterId: 'sena-gale', paletteId: 'alternate' },
    });
    await first.next('slice_started');
    await second.next('slice_started');
    await first.next('snapshot', (message) => message.payload.match.phase === 'fighting', 5_000);

    first.send({
      v: PROTOCOL_VERSION,
      type: 'input',
      payload: {
        sequence: 2,
        clientTime: 2,
        move: { x: 0, z: -1 },
        facing: { x: 1, z: 0 },
      },
    });
    const backward = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === participantId &&
          participant.lastProcessedInput === 2 &&
          participant.velocity.z < 0,
      ),
    );
    const backwardParticipant = backward.payload.participants.find(
      (participant) => participant.participantId === participantId,
    )!;
    const backwardZ = backwardParticipant.position.z;
    expect(backwardParticipant.facing.x).toBeGreaterThan(0.99);
    expect(Math.abs(backwardParticipant.facing.z)).toBeLessThan(0.01);

    const continuedBackward = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === participantId && participant.position.z < backwardZ,
      ),
    );
    expect(
      continuedBackward.payload.participants.find(
        (participant) => participant.participantId === participantId,
      )?.velocity.z,
    ).toBeLessThan(0);

    first.send({ v: PROTOCOL_VERSION, type: 'input', payload: input });
    expect((await first.next('error')).payload.code).toBe('STALE_INPUT');

    first.sendRaw({
      v: PROTOCOL_VERSION,
      type: 'input',
      payload: { ...input, sequence: 3, move: { x: 4, z: 0 } },
    });
    expect((await first.next('error')).payload.code).toBe('INVALID_MESSAGE');
    const afterInvalid = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === participantId && participant.lastProcessedInput >= 2,
      ),
    );
    expect(
      afterInvalid.payload.participants.find(
        (participant) => participant.participantId === participantId,
      )?.lastProcessedInput,
    ).toBe(2);
  });
});
