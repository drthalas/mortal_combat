import { describe, expect, it } from 'vitest';

import {
  PROTOCOL_VERSION,
  ProtocolDecodeError,
  decodeClientMessage,
  decodeServerMessage,
  encodeMessage,
  type WorldSnapshot,
} from '../src/index.js';

const participantId = '00000000-0000-4000-8000-000000000001';
const roomId = '00000000-0000-4000-8000-000000000010';

function snapshot(): WorldSnapshot {
  return {
    roomId,
    serverTick: 30,
    serverTime: 500,
    participants: [
      {
        participantId,
        displayName: 'Kitana',
        avatar: 'amber',
        fighterId: 'kestrel-vale',
        paletteId: 'primary',
        position: { x: -2, z: 0 },
        velocity: { x: 0, z: 0 },
        facing: { x: 1, z: 0 },
        angularVelocity: 0,
        connection: 'connected',
        lastProcessedInput: 4,
        lastProcessedCombatCommand: 2,
        health: 100,
        guard: 100,
        action: { type: 'idle' },
        cooldownUntilTick: 0,
        roundWins: 0,
        rematchRequested: false,
      },
    ],
    match: {
      bestOf: 3,
      roundNumber: 1,
      phase: 'waiting',
      phaseStartedAtTick: 0,
      suddenDeath: false,
      latestEventSequence: 0,
      recentEvents: [],
    },
  };
}

describe('protocol contract', () => {
  it('round-trips version-3 hello, movement, and attack-facing commands', () => {
    const hello = encodeMessage({
      v: PROTOCOL_VERSION,
      type: 'hello',
      requestId: 'req-1',
      payload: { displayName: 'Kitana', clientBuild: 'test' },
    });
    expect(PROTOCOL_VERSION).toBe(3);
    expect(decodeClientMessage(hello).type).toBe('hello');

    expect(
      decodeClientMessage(
        encodeMessage({
          v: PROTOCOL_VERSION,
          type: 'combat_command',
          payload: {
            sequence: 1,
            clientTime: 10,
            action: 'heavy',
            facing: { x: 0, z: 1 },
          },
        }),
      ).type,
    ).toBe('combat_command');
  });

  it('requires strict fighter and palette selection for create and join', () => {
    expect(
      decodeClientMessage(
        encodeMessage({
          v: PROTOCOL_VERSION,
          type: 'create_room',
          payload: { fighterId: 'aster-rime', paletteId: 'alternate' },
        }),
      ),
    ).toMatchObject({ type: 'create_room' });
    expect(() =>
      decodeClientMessage(
        JSON.stringify({ v: PROTOCOL_VERSION, type: 'create_room', payload: {} }),
      ),
    ).toThrow(ProtocolDecodeError);
    expect(() =>
      decodeClientMessage(
        JSON.stringify({
          v: PROTOCOL_VERSION,
          type: 'join_room',
          payload: { roomId, fighterId: 'unknown', paletteId: 'primary' },
        }),
      ),
    ).toThrow(ProtocolDecodeError);
  });

  it('decodes a strict full-state snapshot with bounded match events', () => {
    const decoded = decodeServerMessage(
      encodeMessage({ v: PROTOCOL_VERSION, type: 'snapshot', payload: snapshot() }),
    );
    expect(decoded.type).toBe('snapshot');
    if (decoded.type === 'snapshot') {
      expect(decoded.payload.participants[0]?.velocity).toEqual({ x: 0, z: 0 });
      expect(decoded.payload.match.phase).toBe('waiting');
    }
  });

  it('rejects version 1, unknown types, extra fields, and invalid resources', () => {
    expect(() =>
      decodeClientMessage(JSON.stringify({ v: 1, type: 'list_rooms', payload: {} })),
    ).toThrow(ProtocolDecodeError);
    expect(() =>
      decodeClientMessage(JSON.stringify({ v: 3, type: 'teleport', payload: {} })),
    ).toThrow(ProtocolDecodeError);
    expect(() =>
      decodeClientMessage(
        JSON.stringify({
          v: 3,
          type: 'combat_command',
          payload: { sequence: 1, clientTime: 0, action: 'fatality' },
        }),
      ),
    ).toThrow(ProtocolDecodeError);

    const invalidSnapshot = snapshot();
    invalidSnapshot.participants[0]!.health = 101;
    expect(() =>
      decodeServerMessage(
        JSON.stringify({ v: 3, type: 'snapshot', payload: invalidSnapshot, extra: true }),
      ),
    ).toThrow(ProtocolDecodeError);
  });

  it('rejects invalid vectors and over-size messages', () => {
    const invalid = JSON.stringify({
      v: 3,
      type: 'input',
      payload: {
        sequence: 1,
        clientTime: 0,
        move: { x: 2, z: 0 },
        facing: { x: 1, z: 0 },
      },
    });
    expect(() => decodeClientMessage(invalid)).toThrow(ProtocolDecodeError);
    expect(() => decodeClientMessage('x'.repeat(20_000), 16_384)).toThrow(/large/i);
  });

  it('requires normalized facing only for light/heavy and rejects protocol v2', () => {
    for (const payload of [
      { sequence: 1, clientTime: 0, action: 'light' },
      { sequence: 1, clientTime: 0, action: 'heavy', facing: { x: 0, z: 0 } },
      { sequence: 1, clientTime: 0, action: 'block_start', facing: { x: 0, z: 1 } },
    ]) {
      expect(() =>
        decodeClientMessage(
          JSON.stringify({ v: PROTOCOL_VERSION, type: 'combat_command', payload }),
        ),
      ).toThrow(ProtocolDecodeError);
    }
    expect(() =>
      decodeClientMessage(
        JSON.stringify({
          v: 2,
          type: 'combat_command',
          payload: {
            sequence: 1,
            clientTime: 0,
            action: 'light',
            facing: { x: 0, z: 1 },
          },
        }),
      ),
    ).toThrow(/incompatible/i);
  });
});
