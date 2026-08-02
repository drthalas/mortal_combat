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

async function identified(url: string, name: string): Promise<WsTestClient> {
  const client = await WsTestClient.connect(url);
  clients.push(client);
  client.send({
    v: PROTOCOL_VERSION,
    type: 'hello',
    payload: { displayName: name, clientBuild: 'combat-integration' },
  });
  await client.next('welcome');
  return client;
}

describe('two-client combat match', () => {
  it('applies sequenced combat once, completes first-to-two, and requires mutual rematch', async () => {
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
    const first = await identified(url, 'A');
    const second = await identified(url, 'B');

    first.send({
      v: PROTOCOL_VERSION,
      type: 'create_room',
      payload: { fighterId: 'kestrel-vale', paletteId: 'primary' },
    });
    const room = (await first.next('room_joined')).payload.room;
    await first.next('slice_started');
    second.send({
      v: PROTOCOL_VERSION,
      type: 'join_room',
      payload: { roomId: room.roomId, fighterId: 'kestrel-vale', paletteId: 'primary' },
    });
    await second.next('room_joined');
    const [firstStarted, secondStarted] = await Promise.all([
      first.next(
        'slice_started',
        (message) => message.payload.snapshot.match.phase === 'countdown',
      ),
      second.next('slice_started'),
    ]);
    const firstId = firstStarted.payload.participantId;
    const secondId = secondStarted.payload.participantId;
    await first.next('snapshot', (message) => message.payload.match.phase === 'fighting');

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
    placeInRange();

    first.send({
      v: PROTOCOL_VERSION,
      type: 'combat_command',
      payload: {
        sequence: 1,
        clientTime: 1,
        action: 'light',
        facing: { x: 1, z: 0 },
      },
    });
    const hit = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) => participant.participantId === secondId && participant.health === 92,
      ),
    );
    expect(hit.payload.match.recentEvents.filter((event) => event.type === 'hit')).toHaveLength(1);

    first.send({
      v: PROTOCOL_VERSION,
      type: 'combat_command',
      payload: {
        sequence: 1,
        clientTime: 2,
        action: 'light',
        facing: { x: 1, z: 0 },
      },
    });
    expect((await first.next('error')).payload.code).toBe('STALE_COMBAT_COMMAND');
    await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === firstId &&
          participant.action.type === 'idle' &&
          participant.cooldownUntilTick <= message.payload.serverTick,
      ),
    );

    for (let round = 0; round < 2; round += 1) {
      if (round > 0) {
        await first.next('snapshot', (message) => message.payload.match.phase === 'fighting');
        placeInRange();
      }
      target.health = 8;
      first.send({
        v: PROTOCOL_VERSION,
        type: 'combat_command',
        payload: {
          sequence: round + 2,
          clientTime: round + 10,
          action: 'light',
          facing: { x: 1, z: 0 },
        },
      });
      if (round === 0) {
        await first.next('snapshot', (message) =>
          message.payload.participants.some(
            (participant) => participant.participantId === firstId && participant.roundWins === 1,
          ),
        );
      }
    }

    const result = await first.next(
      'snapshot',
      (message) => message.payload.match.phase === 'match_result',
    );
    expect(result.payload.match.winnerParticipantId).toBe(firstId);
    expect(
      result.payload.match.recentEvents.filter((event) => event.type === 'match_ended'),
    ).toHaveLength(1);

    first.send({ v: PROTOCOL_VERSION, type: 'request_rematch', payload: {} });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(authoritativeRoom.match.phase).toBe('match_result');
    expect(attacker.rematchRequested).toBe(true);
    expect(target.rematchRequested).toBe(false);
    second.send({ v: PROTOCOL_VERSION, type: 'request_rematch', payload: {} });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(authoritativeRoom.match.phase).toBe('fighting');
    expect(authoritativeRoom.participants.every((participant) => participant.roundWins === 0)).toBe(
      true,
    );
    expect(
      authoritativeRoom.match.recentEvents.some((event) => event.type === 'rematch_started'),
    ).toBe(true);
  });
});
