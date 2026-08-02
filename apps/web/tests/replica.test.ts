import { describe, expect, it } from 'vitest';

import { defaultGameConfig } from '@mk/game-config';
import type { CombatEvent, MatchSnapshot, ParticipantSnapshot, WorldSnapshot } from '@mk/protocol';

import { ClientReplica, directionalHitSemantic } from '../src/net/replica/client-replica.js';

const localId = '00000000-0000-4000-8000-000000000001';
const remoteId = '00000000-0000-4000-8000-000000000002';

function participant(
  participantId: string,
  avatar: 'amber' | 'cyan',
  x: number,
  ack: number,
  overrides: Partial<ParticipantSnapshot> = {},
): ParticipantSnapshot {
  return {
    participantId,
    displayName: participantId === localId ? 'Local' : 'Remote',
    avatar,
    fighterId: 'kestrel-vale',
    paletteId: 'primary',
    position: { x, z: 0 },
    velocity: { x: 0, z: 0 },
    facing: { x: avatar === 'amber' ? 1 : -1, z: 0 },
    angularVelocity: 0,
    connection: 'connected',
    lastProcessedInput: ack,
    lastProcessedCombatCommand: 0,
    health: 100,
    guard: 100,
    action: { type: 'idle' },
    cooldownUntilTick: 0,
    roundWins: 0,
    rematchRequested: false,
    ...overrides,
  };
}

function snapshot(
  serverTick: number,
  serverTime: number,
  localX: number,
  remoteX: number,
  ack: number,
  localOverrides: Partial<ParticipantSnapshot> = {},
  remoteOverrides: Partial<ParticipantSnapshot> = {},
  matchOverrides: Partial<MatchSnapshot> = {},
): WorldSnapshot {
  return {
    roomId: '00000000-0000-4000-8000-000000000010',
    serverTick,
    serverTime,
    participants: [
      participant(localId, 'amber', localX, ack, localOverrides),
      participant(remoteId, 'cyan', remoteX, 0, remoteOverrides),
    ],
    match: {
      bestOf: 3,
      roundNumber: 1,
      phase: 'fighting',
      phaseStartedAtTick: 0,
      roundEndsAtTick: 5_400,
      suddenDeath: false,
      latestEventSequence: 0,
      recentEvents: [],
      ...matchOverrides,
    },
  };
}

const config = {
  configIdentity: 'mk006c-test',
  rosterConfigVersion: 'mk006c-roster-v1' as const,
  profileId: 'kestrel-vale-mk006c-v1',
  fighterProfiles: defaultGameConfig.roster.profiles.map((profile) =>
    profile.fighterId === 'kestrel-vale'
      ? {
          ...profile,
          movement: {
            speed: 6,
            acceleration: 30,
            deceleration: 36,
            turnSpeedDegrees: 300,
            angularAccelerationDegrees: 1_440,
            angularDecelerationDegrees: 1_800,
          },
        }
      : profile,
  ),
  tickRate: 60,
  snapshotRate: 20,
  interpolationMs: 100,
  moveSpeed: 6,
  acceleration: 30,
  deceleration: 36,
  turnSpeed: (300 * Math.PI) / 180,
  angularAcceleration: (1_440 * Math.PI) / 180,
  angularDeceleration: (1_800 * Math.PI) / 180,
  arenaHalfWidth: 8,
  arenaHalfDepth: 100,
  maxPendingInputs: 30,
  attackStartupTurnRadians: (defaultGameConfig.combat.attackStartupTurnDegrees * Math.PI) / 180,
  camera: { ...defaultGameConfig.camera },
  countdownTicks: 180,
  fightBannerTicks: 42,
  roundDurationTicks: 5_400,
  suddenDeathTicks: 900,
  resultTicks: 120,
};

describe('ClientReplica', () => {
  it('rejects flattened prediction facts that do not match the authoritative selected profile', () => {
    expect(
      () =>
        new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), {
          ...config,
          moveSpeed: config.moveSpeed + 1,
        }),
    ).toThrow(/ROSTER_CONFIG_MISMATCH/);
  });

  it('predicts full local locomotion state immediately', () => {
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), config);
    const command = replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_001);

    expect(command.sequence).toBe(1);
    expect(replica.localMotion.velocity.x).toBeCloseTo(0.5, 6);
    expect(replica.localTransform.position.x).toBeCloseTo(-2 + 0.5 / 60, 6);
  });

  it('reconciles velocity/angular state and replays only unacknowledged inputs', () => {
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), config);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_001);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_002);

    replica.applySnapshot(
      snapshot(3, 1_050, -1.9, 1.5, 1, {
        velocity: { x: 0.5, z: 0 },
        angularVelocity: 0.2,
      }),
    );
    expect(replica.localMotion.position.x).toBeCloseTo(-1.9 + 1 / 60, 6);
    expect(replica.localMotion.velocity.x).toBeCloseTo(1, 6);
    expect(replica.pendingCount).toBe(1);
    expect(replica.correctionCount).toBe(1);
    expect(replica.correctionP95).toBeLessThan(0.15);
  });

  it('retains the last server motion separately from shared-math prediction and replay', () => {
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), config);
    replica.predict({ move: { x: 0, z: 1 }, facing: { x: 0, z: 1 } }, 1_001);

    expect(replica.localMotion.velocity.z).toBeGreaterThan(0);
    expect(replica.authoritativeMotion.velocity).toEqual({ x: 0, z: 0 });

    replica.applySnapshot(
      snapshot(3, 1_050, -2, 2, 0, {
        velocity: { x: 0, z: 0.25 },
        facing: { x: 0, z: 1 },
      }),
    );
    expect(replica.authoritativeMotion.velocity).toEqual({ x: 0, z: 0.25 });
    expect(replica.localMotion.velocity.z).toBeGreaterThan(0.25);
  });

  it('holds backward for ten simulated seconds without sign oscillation or facing flip', () => {
    const replica = new ClientReplica(
      localId,
      snapshot(0, 1_000, 0, 2, 0, { facing: { x: 0, z: 1 } }),
      config,
    );
    const deltas: number[] = [];
    for (let frame = 0; frame < 600; frame += 1) {
      const before = replica.localMotion.position.z;
      replica.predict({ move: { x: 0, z: -1 }, facing: { x: 0, z: 1 } }, frame);
      deltas.push(replica.localMotion.position.z - before);
    }

    expect(deltas.filter((delta) => Math.abs(delta) > 1e-8).every((delta) => delta < 0)).toBe(true);
    expect(replica.localMotion.facing).toEqual({ x: 0, z: 1 });
  });

  it('continues input sequence from the authoritative reconnect snapshot', () => {
    const replica = new ClientReplica(localId, snapshot(100, 1_000, -2, 2, 42), config);

    expect(replica.predict({ move: { x: 0, z: 0 }, facing: { x: 1, z: 0 } }, 1_001).sequence).toBe(
      43,
    );
  });

  it('keeps a monotonic local sequence when an active replica consumes a resumed slice', () => {
    const replica = new ClientReplica(localId, snapshot(100, 1_000, -2, 2, 40), config);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_001);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_002);

    replica.applySnapshot(snapshot(103, 1_050, -1.9, 2, 41));

    expect(replica.predict({ move: { x: 0, z: 0 }, facing: { x: 1, z: 0 } }, 1_003).sequence).toBe(
      43,
    );
  });

  it('treats an authoritative countdown spawn as a lifecycle reset, not reconciliation drift', () => {
    const replica = new ClientReplica(localId, snapshot(100, 1_000, 6, 2, 40), config);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_001);
    replica.predict({ move: { x: 1, z: 0 }, facing: { x: 1, z: 0 } }, 1_002);

    replica.applySnapshot(
      snapshot(
        103,
        1_050,
        -2,
        2,
        40,
        {},
        {},
        {
          phase: 'countdown',
          countdownEndsAtTick: 280,
          roundEndsAtTick: undefined,
        },
      ),
    );

    expect(replica.localTransform.position).toEqual({ x: -2, z: 0 });
    expect(replica.pendingCount).toBe(0);
    expect(replica.correctionCount).toBe(0);
    expect(replica.correctionP95).toBe(0);
    expect(replica.maxCorrection).toBe(0);
    expect(replica.predict({ move: { x: 0, z: 0 }, facing: { x: 1, z: 0 } }, 1_003).sequence).toBe(
      43,
    );
  });

  it('interpolates remote position and facing through the shortest ±180° arc', () => {
    const facing = (degrees: number) => {
      const angle = (degrees * Math.PI) / 180;
      return { x: Math.sin(angle), z: Math.cos(angle) };
    };
    const replica = new ClientReplica(
      localId,
      snapshot(0, 1_000, -2, 0, 0, {}, { facing: facing(170) }),
      config,
    );
    replica.applySnapshot(snapshot(3, 1_050, -2, 1, 0, {}, { facing: facing(180) }));
    replica.applySnapshot(snapshot(6, 1_100, -2, 2, 0, {}, { facing: facing(-170) }));

    const rendered = replica.renderParticipants(1_175);
    expect(rendered.get(remoteId)?.position.x).toBeCloseTo(1.5, 6);
    const remoteFacing = rendered.get(remoteId)?.facing;
    expect(remoteFacing).toBeDefined();
    expect(Math.abs(Math.atan2(remoteFacing!.x, remoteFacing!.z))).toBeCloseTo(
      Math.PI - Math.PI / 36,
      5,
    );
  });

  it('continues combat sequence and deduplicates repeated authoritative events', () => {
    const event = (eventSequence: number): CombatEvent => ({
      eventId: `00000000-0000-4000-8000-${String(eventSequence).padStart(12, '0')}`,
      eventSequence,
      serverTick: eventSequence,
      type: 'hit',
      actorParticipantId: localId,
      targetParticipantId: remoteId,
      attack: 'light',
      healthDelta: -8,
    });
    const replica = new ClientReplica(
      localId,
      snapshot(
        1,
        1_000,
        -2,
        2,
        0,
        { lastProcessedCombatCommand: 7 },
        {},
        { latestEventSequence: 1, recentEvents: [event(1)] },
      ),
      config,
    );

    expect(replica.createCombatCommand('heavy', { x: 0, z: 1 }, 1_010)).toEqual({
      sequence: 8,
      clientTime: 1_010,
      action: 'heavy',
      facing: { x: 0, z: 1 },
    });
    const next = snapshot(
      2,
      1_050,
      -2,
      2,
      0,
      { lastProcessedCombatCommand: 8 },
      {},
      { latestEventSequence: 2, recentEvents: [event(1), event(2)] },
    );
    expect(replica.applySnapshot(next).map((entry) => entry.eventSequence)).toEqual([2]);
    expect(replica.applySnapshot(next)).toEqual([]);
    expect(replica.drainPresentationEvents().map((entry) => entry.eventSequence)).toEqual([2]);
    expect(replica.drainPresentationEvents()).toEqual([]);
    expect(replica.renderParticipants(1_150).get(remoteId)?.presentationCue).toMatchObject({
      semantic: 'hitLeft',
      eventSequence: 2,
    });
  });

  it('keeps Guard break presentation distinct from an ordinary block', () => {
    const guardBreak: CombatEvent = {
      eventId: '00000000-0000-4000-8000-000000000014',
      eventSequence: 14,
      serverTick: 20,
      type: 'guard_broken',
      actorParticipantId: localId,
      targetParticipantId: remoteId,
      guardDelta: -20,
    };
    const replica = new ClientReplica(localId, snapshot(0, 900, -2, 2, 0), config);
    replica.applySnapshot(
      snapshot(
        20,
        1_000,
        -2,
        2,
        0,
        {},
        { action: { type: 'guard_break', endsAtTick: 65 }, guard: 0 },
        { latestEventSequence: 14, recentEvents: [guardBreak] },
      ),
    );
    expect(replica.renderParticipants(1_050).get(remoteId)?.presentationCue?.semantic).toBe(
      'guardBreakHit',
    );
    expect(replica.drainPresentationEvents()).toEqual([guardBreak]);
  });

  it('expires deduplicated hit cues and adds a bounded reset cue on countdown transition', () => {
    const hit: CombatEvent = {
      eventId: '00000000-0000-4000-8000-000000000001',
      eventSequence: 1,
      serverTick: 10,
      type: 'hit',
      actorParticipantId: localId,
      targetParticipantId: remoteId,
      attack: 'light',
      healthDelta: -8,
    };
    const replica = new ClientReplica(localId, snapshot(0, 1_000, -2, 2, 0), config);
    const hitSnapshot = snapshot(
      10,
      1_050,
      -2,
      2,
      0,
      {},
      {},
      {
        latestEventSequence: 1,
        recentEvents: [hit],
      },
    );

    expect(replica.applySnapshot(hitSnapshot)).toEqual([hit]);
    expect(replica.applySnapshot(hitSnapshot)).toEqual([]);
    expect(replica.renderParticipants(1_100).get(remoteId)?.presentationCue?.semantic).toBe(
      'hitRight',
    );

    replica.applySnapshot(
      snapshot(
        50,
        1_100,
        -2,
        2,
        0,
        {},
        {},
        {
          latestEventSequence: 1,
          recentEvents: [hit],
        },
      ),
    );
    expect(replica.renderParticipants(1_150).get(remoteId)?.presentationCue).toBeUndefined();

    replica.applySnapshot(
      snapshot(
        51,
        1_150,
        -2,
        2,
        0,
        {},
        {},
        {
          phase: 'countdown',
          countdownEndsAtTick: 231,
          roundEndsAtTick: undefined,
          latestEventSequence: 1,
          recentEvents: [hit],
        },
      ),
    );
    expect(replica.renderParticipants(1_200).get(remoteId)?.presentationCue).toMatchObject({
      semantic: 'reset',
      eventSequence: 1,
    });
  });

  it('derives directional reactions and terminal outcomes from replicated facts only', () => {
    const event: CombatEvent = {
      eventId: '00000000-0000-4000-8000-000000000009',
      eventSequence: 9,
      serverTick: 10,
      type: 'hit',
      actorParticipantId: localId,
      targetParticipantId: remoteId,
      attack: 'heavy',
      healthDelta: -18,
    };
    const fromLeft = snapshot(
      10,
      1_000,
      -1,
      0,
      0,
      { position: { x: -1, z: 0 } },
      { position: { x: 0, z: 0 }, facing: { x: 0, z: 1 } },
    );
    const fromRight = snapshot(
      10,
      1_000,
      1,
      0,
      0,
      { position: { x: 1, z: 0 } },
      { position: { x: 0, z: 0 }, facing: { x: 0, z: 1 } },
    );
    expect(directionalHitSemantic(event, fromLeft)).toBe('hitLeft');
    expect(directionalHitSemantic(event, fromRight)).toBe('hitRight');

    const replica = new ClientReplica(localId, snapshot(0, 900, -2, 2, 0), config);
    replica.applySnapshot(
      snapshot(
        20,
        1_000,
        -2,
        2,
        0,
        {},
        {},
        { phase: 'match_result', winnerParticipantId: localId, resultReason: 'knockout' },
      ),
    );
    const rendered = replica.renderParticipants(1_050);
    expect(rendered.get(localId)?.outcome).toBe('victory');
    expect(rendered.get(remoteId)?.outcome).toBe('defeat');
  });
});
