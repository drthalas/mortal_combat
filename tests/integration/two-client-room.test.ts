import { once } from 'node:events';

import { afterEach, describe, expect, it } from 'vitest';
import WebSocket from 'ws';

import {
  PROTOCOL_VERSION,
  decodeServerMessage,
  encodeMessage,
  type ServerMessage,
} from '@mk/protocol';

import { createGameServer, type GameServer } from '../../apps/game-server/src/server.js';

let running: GameServer | undefined;

afterEach(async () => {
  await running?.stop();
  running = undefined;
});

async function nextMessage(socket: WebSocket): Promise<ServerMessage> {
  const [data] = (await once(socket, 'message')) as [WebSocket.RawData];
  return decodeServerMessage(data.toString());
}

async function nextMessages(socket: WebSocket, count: number): Promise<ServerMessage[]> {
  return await new Promise((resolve, reject) => {
    const messages: ServerMessage[] = [];
    const onError = (error: Error): void => reject(error);
    const onMessage = (data: WebSocket.RawData): void => {
      messages.push(decodeServerMessage(data.toString()));
      if (messages.length === count) {
        socket.off('message', onMessage);
        socket.off('error', onError);
        resolve(messages);
      }
    };
    socket.on('message', onMessage);
    socket.on('error', onError);
  });
}

function send(socket: WebSocket, message: Parameters<typeof encodeMessage>[0]): void {
  socket.send(encodeMessage(message));
}

describe('two-client room flow', () => {
  it('creates, lists, joins, and starts one primitive slice', async () => {
    running = createGameServer({ port: 0, host: '127.0.0.1', allowedOrigins: [] });
    const address = await running.start();
    const clientA = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
    const clientB = new WebSocket(`ws://127.0.0.1:${address.port}/ws`);
    await Promise.all([once(clientA, 'open'), once(clientB, 'open')]);

    send(clientA, {
      v: PROTOCOL_VERSION,
      type: 'hello',
      payload: { displayName: 'A', clientBuild: 'test' },
    });
    send(clientB, {
      v: PROTOCOL_VERSION,
      type: 'hello',
      payload: { displayName: 'B', clientBuild: 'test' },
    });
    expect((await nextMessage(clientA)).type).toBe('welcome');
    expect((await nextMessage(clientB)).type).toBe('welcome');

    send(clientA, { v: PROTOCOL_VERSION, type: 'create_room', payload: {} });
    const joinedA = await nextMessage(clientA);
    expect(joinedA.type).toBe('room_joined');
    if (joinedA.type !== 'room_joined') throw new Error('Expected room_joined');

    send(clientB, { v: PROTOCOL_VERSION, type: 'list_rooms', payload: {} });
    const list = await nextMessage(clientB);
    expect(list.type).toBe('room_list');

    const messagesFromA = nextMessages(clientA, 1);
    const messagesFromB = nextMessages(clientB, 2);
    send(clientB, {
      v: PROTOCOL_VERSION,
      type: 'join_room',
      payload: { roomId: joinedA.payload.room.roomId },
    });
    const messages = [...(await messagesFromA), ...(await messagesFromB)];
    expect(messages.some((message) => message.type === 'slice_started')).toBe(true);
    expect(messages.filter((message) => message.type === 'slice_started')).toHaveLength(2);

    clientA.close();
    clientB.close();
  });
});
