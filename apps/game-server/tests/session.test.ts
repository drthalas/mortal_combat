import { describe, expect, it } from 'vitest';

import { SessionError, SessionRegistry } from '../src/session/session-registry.js';

describe('SessionRegistry', () => {
  it('creates a session and rotates a one-use claim on resume', () => {
    const sessions = new SessionRegistry(30_000);
    const created = sessions.create('Raiden', 'connection-a', 1_000);

    sessions.disconnect(created.session.sessionId, 2_000);
    const resumed = sessions.resume(created.reconnectClaim, 'connection-b', 3_000);

    expect(resumed.session.sessionId).toBe(created.session.sessionId);
    expect(resumed.reconnectClaim).not.toBe(created.reconnectClaim);
    expect(() => sessions.resume(created.reconnectClaim, 'connection-c', 3_001)).toThrow(
      SessionError,
    );
  });

  it('rejects an expired claim', () => {
    const sessions = new SessionRegistry(30_000);
    const created = sessions.create('Kitana', 'connection-a', 1_000);
    sessions.disconnect(created.session.sessionId, 2_000);

    expect(() => sessions.resume(created.reconnectClaim, 'connection-b', 32_001)).toThrow(
      /expired/i,
    );
  });
});
