import { describe, expect, it } from 'vitest';

import type { WorldSnapshot } from '@mk/protocol';

import { ClientReplica } from '../src/net/replica/client-replica.js';

const localId = '00000000-0000-4000-8000-000000000001';
const remoteId = '00000000-0000-4000-8000-000000000002';

function snapshot(
  serverTick: number,
  serverTime: number,
  localX: number,
  remoteX: number,
  ack: number,
): WorldSnapshot {
  return {
    roomId: '00000000-0000-4000-8000-000000000010',
    serverTick,
    serverTime,
    participants: [
      {
        participantId: localId,
        displayName: 'Local',
        avatar: 'amber',
        position: { x: localX, z: 0 },
        facing: { x: 1, z: 0 },
        connection: 'connected',
        lastProcessedInput: ack,
      },
      {
        participantId: remoteId,
        displayName: 'Remote',
        avatar: 'cyan',
        position: { x: remoteX, z: 0 },
        facing: { x: -1, z: 0 },
        connection: 'connected',
        lastProcessedInput: 0,
      },
    ],
  };
}

const config = {
  tickRate: 60,
  snapshotRate: 20,
  interpolationMs: 100,
  moveSpeed: 6,
  arenaHalfWidth: 8,
  arenaHalfDepth: 5,
};

describe('ClientReplica', () => {
  it('predicts local movement immediately', () => {
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), config);
    const command = replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_001);

    expect(command.sequence).toBe(1);
    expect(replica.localTransform.position.x).toBeCloseTo(-1.9, 6);
  });

  it('reconciles to authority and replays only unacknowledged inputs', () => {
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), config);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_001);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_002);

    replica.applySnapshot(snapshot(3, 1_050, -1.7, 1.5, 1));
    expect(replica.localTransform.position.x).toBeCloseTo(-1.6, 6);
    expect(replica.pendingCount).toBe(1);
    expect(replica.correctionCount).toBe(1);
    expect(replica.correctionP95).toBeCloseTo(0.2, 6);
    expect(replica.maxCorrection).toBeCloseTo(0.2, 6);
  });

  it('continues input sequence from the authoritative reconnect snapshot', () => {
    const replica = new ClientReplica(localId, snapshot(100, 1_000, -2, 2, 42), config);

    expect(replica.predict({ move: { x: 0, z: 0 }, facing: { x: 1, z: 0 } }, 1_001).sequence).toBe(
      43,
    );
  });

  it('interpolates remote state at the configured buffer time', () => {
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 0, 0), config);
    replica.applySnapshot(snapshot(3, 1_050, -2, 1, 0));
    replica.applySnapshot(snapshot(6, 1_100, -2, 2, 0));

    const rendered = replica.renderParticipants(1_175);
    expect(rendered.get(remoteId)?.position.x).toBeCloseTo(1.5, 6);
  });
});
