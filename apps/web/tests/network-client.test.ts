import { describe, expect, it } from 'vitest';

import { createRequestId } from '../src/net/network-client.js';

describe('browser request IDs', () => {
  it('uses getRandomValues-compatible bytes without requiring crypto.randomUUID', () => {
    const requestId = createRequestId((bytes) => {
      bytes.fill(0xab);
    });

    expect(requestId).toBe('abababababababababababababababab');
  });
});
