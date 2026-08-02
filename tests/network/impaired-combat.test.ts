import { afterEach, describe, expect, it } from 'vitest';

import { defaultGameConfig } from '@mk/game-config';
import { PROTOCOL_VERSION } from '@mk/protocol';

import { createGameServer, type GameServer } from '../../apps/game-server/src/server.js';
import {
  expectedPeriodicDrops,
  ImpairedWebSocketProxy,
} from '../helpers/impaired-websocket-proxy.js';
import { WsTestClient } from '../helpers/ws-test-client.js';

let running: GameServer | undefined;
let proxy: ImpairedWebSocketProxy | undefined;
const clients: WsTestClient[] = [];

afterEach(async () => {
  for (const client of clients.splice(0)) client.terminate();
  await proxy?.stop();
  proxy = undefined;
  await running?.stop();
  running = undefined;
});

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function identified(url: string, name: string): Promise<WsTestClient> {
  const client = await WsTestClient.connect(url);
  clients.push(client);
  client.send({
    v: PROTOCOL_VERSION,
    type: 'hello',
    payload: { displayName: name, clientBuild: 'impaired-combat' },
  });
  await client.next('welcome');
  return client;
}

describe('seeded impaired combat path', () => {
  it('keeps backward movement, block, damage, and event order authoritative at 100 ms / 2% loss', async () => {
    const kestrel = defaultGameConfig.roster.profiles.find(
      (profile) => profile.fighterId === 'kestrel-vale',
    )!;
    running = createGameServer({
      port: 0,
      host: '127.0.0.1',
      allowedOrigins: [],
      config: {
        ...defaultGameConfig,
        round: {
          ...defaultGameConfig.round,
          countdownMs: 17,
          fightBannerMs: 17,
          durationMs: 10_000,
        },
      },
    });
    const address = await running.start();
    proxy = new ImpairedWebSocketProxy({
      upstreamUrl: `ws://127.0.0.1:${address.port}/ws`,
      seed: 339,
      oneWayDelayMs: 50,
      dropEvery: 50,
    });
    const proxyUrl = await proxy.start();
    const first = await identified(proxyUrl, 'Impaired A');
    const second = await identified(proxyUrl, 'Impaired B');

    first.send({
      v: PROTOCOL_VERSION,
      type: 'create_room',
      payload: { fighterId: 'kestrel-vale', paletteId: 'primary' },
    });
    const room = (await first.next('room_joined')).payload.room;
    await first.next(
      'slice_started',
      (message) => message.payload.snapshot.match.phase === 'waiting',
    );
    second.send({
      v: PROTOCOL_VERSION,
      type: 'join_room',
      payload: { roomId: room.roomId, fighterId: 'kestrel-vale', paletteId: 'alternate' },
    });
    await second.next('room_joined');
    const [firstStarted, secondStarted] = await Promise.all([
      first.next(
        'slice_started',
        (message) => message.payload.snapshot.match.phase === 'countdown',
      ),
      second.next(
        'slice_started',
        (message) => message.payload.snapshot.match.phase === 'countdown',
      ),
    ]);
    const firstId = firstStarted.payload.participantId;
    const secondId = secondStarted.payload.participantId;
    await first.next('snapshot', (message) => message.payload.match.phase === 'fighting');

    for (let sequence = 1; sequence <= 41; sequence += 1) {
      first.send({
        v: PROTOCOL_VERSION,
        type: 'input',
        payload: {
          sequence,
          clientTime: sequence,
          move: { x: 0, z: -1 },
          facing: { x: 1, z: 0 },
        },
      });
      await sleep(17);
    }
    const backward = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === firstId && participant.lastProcessedInput === 41,
      ),
    );
    const movingParticipant = backward.payload.participants.find(
      (participant) => participant.participantId === firstId,
    )!;
    expect(movingParticipant.position.z).toBeLessThan(-1);
    expect(movingParticipant.velocity.z).toBeLessThan(0);
    expect(movingParticipant.facing.x).toBeGreaterThan(0.99);
    expect(Math.abs(movingParticipant.facing.z)).toBeLessThan(0.01);

    for (let sequence = 42; sequence <= 101; sequence += 1) {
      first.send({
        v: PROTOCOL_VERSION,
        type: 'input',
        payload: {
          sequence,
          clientTime: sequence,
          move: { x: 0, z: 0 },
          facing: { x: 1, z: 0 },
        },
      });
      await sleep(17);
    }

    first.send({
      v: PROTOCOL_VERSION,
      type: 'input',
      payload: {
        sequence: 102,
        clientTime: 102,
        move: { x: 0, z: 0 },
        facing: { x: 1, z: 0 },
      },
    });
    await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === firstId &&
          participant.lastProcessedInput === 102 &&
          Math.abs(participant.velocity.z) < 0.01,
      ),
    );

    const authoritativeRoom = running.rooms.get(room.roomId)!;
    const attacker = authoritativeRoom.participants.find(
      (participant) => participant.participantId === firstId,
    )!;
    const target = authoritativeRoom.participants.find(
      (participant) => participant.participantId === secondId,
    )!;
    attacker.position = { x: -0.75, z: 0 };
    attacker.velocity = { x: 0, z: 0 };
    attacker.facing = { x: 1, z: 0 };
    target.position = { x: 0.75, z: 0 };
    target.velocity = { x: 0, z: 0 };
    target.facing = { x: -1, z: 0 };

    second.send({
      v: PROTOCOL_VERSION,
      type: 'combat_command',
      payload: { sequence: 1, clientTime: 1, action: 'block_start' },
    });
    await second.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === secondId && participant.action.type === 'blocking',
      ),
    );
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
    const blocked = await first.next('snapshot', (message) =>
      message.payload.participants.some(
        (participant) =>
          participant.participantId === secondId &&
          participant.health === kestrel.resources.health - kestrel.light.blockedHealthDamage &&
          participant.guard === kestrel.resources.guard - kestrel.light.guardDamage,
      ),
    );
    const blockedEvents = blocked.payload.match.recentEvents.filter(
      (event) => event.type === 'blocked' && event.targetParticipantId === secondId,
    );
    expect(blockedEvents).toHaveLength(1);
    expect(new Set(blocked.payload.match.recentEvents.map((event) => event.eventId)).size).toBe(
      blocked.payload.match.recentEvents.length,
    );
    expect(
      blocked.payload.match.recentEvents.every(
        (event, index, events) =>
          index === 0 || events[index - 1]!.eventSequence < event.eventSequence,
      ),
    ).toBe(true);

    target.action = { type: 'idle' };
    target.health = 8;
    target.guard = 100;
    attacker.action = { type: 'idle' };
    attacker.cooldownUntilTick = 0;
    first.send({
      v: PROTOCOL_VERSION,
      type: 'combat_command',
      payload: {
        sequence: 2,
        clientTime: 2,
        action: 'light',
        facing: { x: 1, z: 0 },
      },
    });
    const roundResult = await first.next(
      'snapshot',
      (message) =>
        message.payload.match.phase === 'round_result' &&
        message.payload.match.winnerParticipantId === firstId,
      3_000,
    );
    expect(roundResult.payload.match.resultReason).toBe('knockout');
    expect(
      roundResult.payload.match.recentEvents.filter((event) => event.type === 'round_ended'),
    ).toHaveLength(1);

    const pingStartedAt = performance.now();
    first.send({
      v: PROTOCOL_VERSION,
      type: 'ping',
      payload: { clientTime: pingStartedAt },
    });
    await first.next('pong', (message) => message.payload.clientTime === pingStartedAt);
    const impairedRttMs = performance.now() - pingStartedAt;

    while (proxy.metrics.serverToClient.lossEligibleFrames < 100) await sleep(25);
    const clientToServer = proxy.metrics.clientToServer;
    const serverToClient = proxy.metrics.serverToClient;
    expect(proxy.metrics.configuredLossRate).toBe(0.02);
    expect(proxy.metrics.oneWayDelayMs).toBe(50);
    expect(clientToServer.droppedFrames).toBe(
      expectedPeriodicDrops(
        clientToServer.lossEligibleFrames,
        proxy.metrics.dropSlotByDirection.clientToServer,
        proxy.metrics.dropEvery,
      ),
    );
    expect(serverToClient.droppedFrames).toBe(
      expectedPeriodicDrops(
        serverToClient.lossEligibleFrames,
        proxy.metrics.dropSlotByDirection.serverToClient,
        proxy.metrics.dropEvery,
      ),
    );
    expect(clientToServer.droppedFrames).toBeGreaterThan(0);
    expect(serverToClient.droppedFrames).toBeGreaterThan(0);
    expect(impairedRttMs).toBeGreaterThanOrEqual(90);
    expect(impairedRttMs).toBeLessThan(250);
    expect(clientToServer.observedDelayMinMs).toBeGreaterThanOrEqual(45);
    expect(serverToClient.observedDelayMinMs).toBeGreaterThanOrEqual(45);
    console.info(
      JSON.stringify({
        event: 'mk005.impairment.evidence',
        seed: proxy.metrics.seed,
        configuredOneWayDelayMs: proxy.metrics.oneWayDelayMs,
        configuredLossRate: proxy.metrics.configuredLossRate,
        observedRttMs: Number(impairedRttMs.toFixed(2)),
        clientToServer: {
          lossEligibleFrames: clientToServer.lossEligibleFrames,
          droppedFrames: clientToServer.droppedFrames,
          meanForwardedDelayMs: Number(
            (clientToServer.observedDelayTotalMs / clientToServer.forwardedFrames).toFixed(2),
          ),
        },
        serverToClient: {
          lossEligibleFrames: serverToClient.lossEligibleFrames,
          droppedFrames: serverToClient.droppedFrames,
          meanForwardedDelayMs: Number(
            (serverToClient.observedDelayTotalMs / serverToClient.forwardedFrames).toFixed(2),
          ),
        },
        latestEventSequence: blocked.payload.match.latestEventSequence,
        blockedEventCount: blockedEvents.length,
        roundResult: roundResult.payload.match.resultReason,
        roundWinnerMatchesAttacker: roundResult.payload.match.winnerParticipantId === firstId,
      }),
    );
  }, 15_000);
});
