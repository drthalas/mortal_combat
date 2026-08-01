import { describe, expect, it } from 'vitest';

import {
  PROTOCOL_VERSION,
  ProtocolDecodeError,
  decodeClientMessage,
  encodeMessage,
} from '../src/index.js';

describe('protocol contract', () => {
  it('round-trips a valid hello envelope', () => {
    const encoded = encodeMessage({
      v: PROTOCOL_VERSION,
      type: 'hello',
      requestId: 'req-1',
      payload: { displayName: 'Kitana', clientBuild: 'test' },
    });
    expect(decodeClientMessage(encoded)).toEqual({
      v: PROTOCOL_VERSION,
      type: 'hello',
      requestId: 'req-1',
      payload: { displayName: 'Kitana', clientBuild: 'test' },
    });
  });

  it('rejects incompatible versions and unknown message types', () => {
    expect(() =>
      decodeClientMessage(JSON.stringify({ v: 2, type: 'list_rooms', payload: {} })),
    ).toThrow(ProtocolDecodeError);
    expect(() =>
      decodeClientMessage(JSON.stringify({ v: 1, type: 'teleport', payload: {} })),
    ).toThrow(ProtocolDecodeError);
  });

  it('rejects invalid input values and over-size messages', () => {
    const invalid = JSON.stringify({
      v: 1,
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
});
