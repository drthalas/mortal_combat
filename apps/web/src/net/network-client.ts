import {
  PROTOCOL_VERSION,
  decodeServerMessage,
  encodeMessage,
  type CombatCommandMessage,
  type FighterSelection,
  type InputMessage,
  type ServerMessage,
} from '@mk/protocol';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'closed';

export interface NetworkObserver {
  onMessage(message: ServerMessage): void;
  onStatus(status: ConnectionStatus): void;
  onLatency(rttMs: number): void;
  onClockOffset(offsetMs: number): void;
}

export function updateGameplayReady(current: boolean, messageType: ServerMessage['type']): boolean {
  if (messageType === 'slice_started') return true;
  if (messageType === 'room_closed') return false;
  return current;
}

const CLAIM_KEY = 'mk004.reconnect-claim';

export function createRequestId(
  fill: (bytes: Uint8Array<ArrayBuffer>) => void = (bytes) => {
    crypto.getRandomValues(bytes);
  },
): string {
  const bytes = new Uint8Array(new ArrayBuffer(16));
  fill(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export class NetworkClient {
  private socket: WebSocket | undefined;
  private displayName = '';
  private stopped = false;
  private reconnectTimer: number | undefined;
  private pingTimer: number | undefined;
  private _status: ConnectionStatus = 'idle';
  private _rttMs = 0;
  private gameplayReady = false;

  public constructor(
    private readonly url: string,
    private readonly observer: NetworkObserver,
  ) {}

  public get status(): ConnectionStatus {
    return this._status;
  }

  public get rttMs(): number {
    return this._rttMs;
  }

  public get gameplayAvailable(): boolean {
    return this.gameplayReady && this.socket?.readyState === WebSocket.OPEN;
  }

  public connect(displayName: string): void {
    this.displayName = displayName;
    this.stopped = false;
    this.open(sessionStorage.getItem(CLAIM_KEY) ?? undefined);
  }

  public stop(): void {
    this.stopped = true;
    if (this.reconnectTimer !== undefined) window.clearTimeout(this.reconnectTimer);
    if (this.pingTimer !== undefined) window.clearInterval(this.pingTimer);
    this.socket?.close(1000, 'Client stopped');
    this.setStatus('closed');
  }

  public forceReconnect(): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.close(4000, 'Reconnect test');
  }

  public listRooms(): void {
    this.send('list_rooms', {});
  }

  public createRoom(selection: FighterSelection): void {
    this.send('create_room', selection);
  }

  public joinRoom(roomId: string, selection: FighterSelection): void {
    this.send('join_room', { roomId, ...selection });
  }

  public leaveRoom(): void {
    this.gameplayReady = false;
    this.send('leave_room', {});
  }

  public sendInput(payload: InputMessage['payload']): void {
    if (!this.gameplayReady) return;
    this.send('input', payload, false);
  }

  public sendCombat(payload: CombatCommandMessage['payload']): void {
    if (!this.gameplayReady) return;
    this.send('combat_command', payload, false);
  }

  public requestRematch(): void {
    if (!this.gameplayReady) return;
    this.send('request_rematch', {});
  }

  private open(reconnectClaim?: string): void {
    if (
      this.socket?.readyState === WebSocket.OPEN ||
      this.socket?.readyState === WebSocket.CONNECTING
    ) {
      return;
    }
    this.setStatus(reconnectClaim === undefined ? 'connecting' : 'reconnecting');
    this.gameplayReady = false;
    const socket = new WebSocket(this.url);
    this.socket = socket;
    socket.addEventListener('open', () => {
      socket.send(
        encodeMessage({
          v: PROTOCOL_VERSION,
          type: 'hello',
          payload: {
            displayName: this.displayName,
            clientBuild: import.meta.env.VITE_BUILD_SHA ?? 'development',
            ...(reconnectClaim === undefined ? {} : { reconnectClaim }),
          },
        }),
      );
    });
    socket.addEventListener('message', (event) => {
      try {
        const message = decodeServerMessage(String(event.data));
        this.gameplayReady = updateGameplayReady(this.gameplayReady, message.type);
        if (message.type === 'welcome') {
          sessionStorage.setItem(CLAIM_KEY, message.payload.reconnectClaim);
          this.setStatus('connected');
          this.startPing();
        } else if (message.type === 'pong') {
          const receivedAt = Date.now();
          this._rttMs = Math.max(0, receivedAt - message.payload.clientTime);
          this.observer.onLatency(this._rttMs);
          this.observer.onClockOffset(
            message.payload.serverTime - (message.payload.clientTime + this._rttMs / 2),
          );
        }
        this.observer.onMessage(message);
      } catch {
        this.observer.onMessage({
          v: PROTOCOL_VERSION,
          type: 'error',
          payload: {
            code: 'INVALID_MESSAGE',
            message: 'Сервер прислал неподдерживаемый ответ.',
            recoverable: true,
          },
        });
      }
    });
    socket.addEventListener('close', (event) => {
      this.gameplayReady = false;
      if (this.pingTimer !== undefined) window.clearInterval(this.pingTimer);
      this.pingTimer = undefined;
      if (this.stopped || event.code === 1000) {
        this.setStatus('closed');
        return;
      }
      this.setStatus('reconnecting');
      this.reconnectTimer = window.setTimeout(
        () => this.open(sessionStorage.getItem(CLAIM_KEY) ?? undefined),
        600,
      );
    });
    socket.addEventListener('error', () => this.setStatus('reconnecting'));
  }

  private startPing(): void {
    if (this.pingTimer !== undefined) window.clearInterval(this.pingTimer);
    this.pingTimer = window.setInterval(() => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.send('ping', { clientTime: Date.now() }, false);
      }
    }, 1_000);
  }

  private send<
    T extends
      | 'list_rooms'
      | 'create_room'
      | 'join_room'
      | 'input'
      | 'combat_command'
      | 'request_rematch'
      | 'ping'
      | 'leave_room',
  >(
    type: T,
    payload: Extract<Parameters<typeof encodeMessage>[0], { type: T }>['payload'],
    request = true,
  ): void {
    if (this.socket?.readyState !== WebSocket.OPEN) return;
    this.socket.send(
      encodeMessage({
        v: PROTOCOL_VERSION,
        type,
        payload,
        ...(request ? { requestId: createRequestId() } : {}),
      } as Parameters<typeof encodeMessage>[0]),
    );
  }

  private setStatus(status: ConnectionStatus): void {
    this._status = status;
    this.observer.onStatus(status);
  }
}

export function resolveServerUrl(): string {
  const configured = import.meta.env.VITE_GAME_SERVER_URL as string | undefined;
  if (configured !== undefined && configured.length > 0) {
    return configured.replace(/^http/u, 'ws').replace(/\/$/u, '') + '/ws';
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const port = (import.meta.env.VITE_GAME_SERVER_PORT as string | undefined) ?? '3001';
  return `${protocol}//${window.location.hostname}:${port}/ws`;
}
