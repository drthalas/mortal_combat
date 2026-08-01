import { once } from 'node:events';

import WebSocket from 'ws';

import {
  decodeServerMessage,
  encodeMessage,
  type ClientMessage,
  type ServerMessage,
} from '@mk/protocol';

export class WsTestClient {
  private readonly messages: ServerMessage[] = [];
  private readonly waiters = new Set<() => void>();

  private constructor(public readonly socket: WebSocket) {
    socket.on('message', (data) => {
      this.messages.push(decodeServerMessage(data.toString()));
      for (const notify of this.waiters) notify();
    });
  }

  public static async connect(url: string): Promise<WsTestClient> {
    const socket = new WebSocket(url);
    const client = new WsTestClient(socket);
    await once(socket, 'open');
    return client;
  }

  public send(message: ClientMessage): void {
    this.socket.send(encodeMessage(message));
  }

  public sendRaw(value: unknown): void {
    this.socket.send(JSON.stringify(value));
  }

  public async next<T extends ServerMessage['type']>(
    type: T,
    predicate: (message: Extract<ServerMessage, { type: T }>) => boolean = () => true,
    timeoutMs = 2_000,
  ): Promise<Extract<ServerMessage, { type: T }>> {
    const find = (): Extract<ServerMessage, { type: T }> | undefined => {
      const index = this.messages.findIndex(
        (message) =>
          message.type === type && predicate(message as Extract<ServerMessage, { type: T }>),
      );
      if (index < 0) return undefined;
      return this.messages.splice(index, 1)[0] as Extract<ServerMessage, { type: T }>;
    };

    const available = find();
    if (available !== undefined) return available;
    return await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.waiters.delete(check);
        reject(new Error(`Timed out waiting for ${type}`));
      }, timeoutMs);
      const check = (): void => {
        const message = find();
        if (message === undefined) return;
        clearTimeout(timeout);
        this.waiters.delete(check);
        resolve(message);
      };
      this.waiters.add(check);
    });
  }

  public close(): void {
    this.socket.close();
  }

  public terminate(): void {
    this.socket.terminate();
  }
}
