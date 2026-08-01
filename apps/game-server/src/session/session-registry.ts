import { createHash, randomBytes, randomUUID } from 'node:crypto';

export interface GuestSession {
  readonly sessionId: string;
  readonly displayName: string;
  connectionId: string | undefined;
  status: 'connected' | 'reconnecting' | 'closed';
  participantId: string | undefined;
  roomId: string | undefined;
  claimDigest: string;
  claimExpiresAt: number;
  disconnectedAt: number | undefined;
}

export class SessionError extends Error {
  public constructor(
    message: string,
    public readonly code: 'RECONNECT_INVALID' | 'RECONNECT_EXPIRED',
  ) {
    super(message);
    this.name = 'SessionError';
  }
}

export interface SessionResult {
  readonly session: GuestSession;
  readonly reconnectClaim: string;
}

export class SessionRegistry {
  private readonly sessions = new Map<string, GuestSession>();
  private readonly claimIndex = new Map<string, string>();
  private readonly connectionIndex = new Map<string, string>();

  public constructor(private readonly reconnectWindowMs: number) {}

  public create(displayName: string, connectionId: string, now = Date.now()): SessionResult {
    const sessionId = randomUUID();
    const reconnectClaim = this.generateClaim();
    const session: GuestSession = {
      sessionId,
      displayName,
      connectionId,
      status: 'connected',
      participantId: undefined,
      roomId: undefined,
      claimDigest: this.digest(reconnectClaim),
      claimExpiresAt: now + this.reconnectWindowMs,
      disconnectedAt: undefined,
    };
    this.sessions.set(sessionId, session);
    this.claimIndex.set(session.claimDigest, sessionId);
    this.connectionIndex.set(connectionId, sessionId);
    return { session, reconnectClaim };
  }

  public resume(claim: string, connectionId: string, now = Date.now()): SessionResult {
    const digest = this.digest(claim);
    const sessionId = this.claimIndex.get(digest);
    const session = sessionId === undefined ? undefined : this.sessions.get(sessionId);
    if (
      session === undefined ||
      session.claimDigest !== digest ||
      session.status !== 'reconnecting'
    ) {
      throw new SessionError('Reconnect claim is invalid or already used', 'RECONNECT_INVALID');
    }
    if (now > session.claimExpiresAt) {
      this.claimIndex.delete(digest);
      throw new SessionError('Reconnect claim has expired', 'RECONNECT_EXPIRED');
    }

    this.claimIndex.delete(digest);
    const reconnectClaim = this.generateClaim();
    session.claimDigest = this.digest(reconnectClaim);
    session.claimExpiresAt = now + this.reconnectWindowMs;
    session.connectionId = connectionId;
    session.disconnectedAt = undefined;
    session.status = 'connected';
    this.claimIndex.set(session.claimDigest, session.sessionId);
    this.connectionIndex.set(connectionId, session.sessionId);
    return { session, reconnectClaim };
  }

  public disconnect(sessionId: string, now = Date.now()): GuestSession | undefined {
    const session = this.sessions.get(sessionId);
    if (session === undefined || session.status === 'closed') return undefined;
    if (session.connectionId !== undefined) this.connectionIndex.delete(session.connectionId);
    session.connectionId = undefined;
    session.status = 'reconnecting';
    session.disconnectedAt = now;
    session.claimExpiresAt = now + this.reconnectWindowMs;
    return session;
  }

  public bindParticipant(sessionId: string, participantId: string, roomId: string): void {
    const session = this.require(sessionId);
    session.participantId = participantId;
    session.roomId = roomId;
  }

  public clearRoom(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session === undefined) return;
    session.participantId = undefined;
    session.roomId = undefined;
  }

  public close(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session === undefined) return;
    if (session.connectionId !== undefined) this.connectionIndex.delete(session.connectionId);
    this.claimIndex.delete(session.claimDigest);
    session.status = 'closed';
    this.sessions.delete(sessionId);
  }

  public get(sessionId: string): GuestSession | undefined {
    return this.sessions.get(sessionId);
  }

  public getByConnection(connectionId: string): GuestSession | undefined {
    const sessionId = this.connectionIndex.get(connectionId);
    return sessionId === undefined ? undefined : this.sessions.get(sessionId);
  }

  public sweep(now = Date.now()): GuestSession[] {
    const expired: GuestSession[] = [];
    for (const session of this.sessions.values()) {
      if (session.status === 'reconnecting' && now > session.claimExpiresAt) {
        expired.push(session);
        this.close(session.sessionId);
      }
    }
    return expired;
  }

  public count(): number {
    return this.sessions.size;
  }

  private require(sessionId: string): GuestSession {
    const session = this.sessions.get(sessionId);
    if (session === undefined) throw new Error(`Unknown session ${sessionId}`);
    return session;
  }

  private generateClaim(): string {
    return randomBytes(32).toString('base64url');
  }

  private digest(claim: string): string {
    return createHash('sha256').update(claim).digest('hex');
  }
}
