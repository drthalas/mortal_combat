import { once } from 'node:events';
import type { AddressInfo } from 'node:net';

import WebSocket, { WebSocketServer } from 'ws';

type Direction = 'clientToServer' | 'serverToClient';

export interface DirectionImpairmentMetrics {
  delayedFrames: number;
  lossEligibleFrames: number;
  droppedFrames: number;
  forwardedFrames: number;
  observedDelayTotalMs: number;
  observedDelayMinMs: number | undefined;
  observedDelayMaxMs: number;
}

export interface ImpairmentMetrics {
  readonly seed: number;
  readonly oneWayDelayMs: number;
  readonly dropEvery: number;
  readonly configuredLossRate: number;
  readonly dropSlotByDirection: Readonly<Record<Direction, number>>;
  readonly clientToServer: DirectionImpairmentMetrics;
  readonly serverToClient: DirectionImpairmentMetrics;
}

export interface ImpairedWebSocketProxyOptions {
  readonly upstreamUrl: string;
  readonly seed: number;
  readonly oneWayDelayMs?: number;
  readonly dropEvery?: number;
}

interface ProxyPair {
  readonly downstream: WebSocket;
  readonly upstream: WebSocket;
}

const lossEligibleTypes: Readonly<Record<Direction, ReadonlySet<string>>> = {
  clientToServer: new Set(['input', 'combat_command', 'request_rematch']),
  serverToClient: new Set(['snapshot']),
};

const delayedTypes: Readonly<Record<Direction, ReadonlySet<string>>> = {
  clientToServer: new Set([...lossEligibleTypes.clientToServer, 'ping']),
  serverToClient: new Set([...lossEligibleTypes.serverToClient, 'pong']),
};

function messageType(raw: string): string | undefined {
  try {
    const value = JSON.parse(raw) as { type?: unknown };
    return typeof value.type === 'string' ? value.type : undefined;
  } catch {
    return undefined;
  }
}

function directionSeed(seed: number, direction: Direction): number {
  const mixed = direction === 'clientToServer' ? seed : seed ^ 0x9e3779b9;
  return Math.abs(mixed | 0);
}

function metrics(): DirectionImpairmentMetrics {
  return {
    delayedFrames: 0,
    lossEligibleFrames: 0,
    droppedFrames: 0,
    forwardedFrames: 0,
    observedDelayTotalMs: 0,
    observedDelayMinMs: undefined,
    observedDelayMaxMs: 0,
  };
}

export function expectedPeriodicDrops(
  eligibleFrames: number,
  dropSlot: number,
  dropEvery: number,
): number {
  if (eligibleFrames < dropSlot) return 0;
  return 1 + Math.floor((eligibleFrames - dropSlot) / dropEvery);
}

export class ImpairedWebSocketProxy {
  private readonly server = new WebSocketServer({ host: '127.0.0.1', port: 0 });
  private readonly pairs = new Set<ProxyPair>();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly counters: Record<Direction, number> = {
    clientToServer: 0,
    serverToClient: 0,
  };
  public readonly metrics: ImpairmentMetrics;

  public constructor(private readonly options: ImpairedWebSocketProxyOptions) {
    const oneWayDelayMs = options.oneWayDelayMs ?? 50;
    const dropEvery = options.dropEvery ?? 50;
    if (oneWayDelayMs < 0) throw new Error('oneWayDelayMs must be non-negative');
    if (dropEvery < 2) throw new Error('dropEvery must be at least 2');
    this.metrics = {
      seed: options.seed,
      oneWayDelayMs,
      dropEvery,
      configuredLossRate: 1 / dropEvery,
      dropSlotByDirection: {
        clientToServer: (directionSeed(options.seed, 'clientToServer') % dropEvery) + 1,
        serverToClient: (directionSeed(options.seed, 'serverToClient') % dropEvery) + 1,
      },
      clientToServer: metrics(),
      serverToClient: metrics(),
    };
    this.server.on('connection', (downstream) => this.connectPair(downstream));
  }

  public async start(): Promise<string> {
    if (this.server.address() === null) await once(this.server, 'listening');
    const address = this.server.address() as AddressInfo;
    return `ws://127.0.0.1:${address.port}`;
  }

  public async stop(): Promise<void> {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    for (const pair of this.pairs) {
      pair.downstream.terminate();
      pair.upstream.terminate();
    }
    this.pairs.clear();
    await new Promise<void>((resolve) => this.server.close(() => resolve()));
  }

  private connectPair(downstream: WebSocket): void {
    const upstream = new WebSocket(this.options.upstreamUrl);
    const pair = { downstream, upstream };
    const pending: string[] = [];
    this.pairs.add(pair);

    downstream.on('message', (data) => {
      const raw = data.toString();
      if (upstream.readyState === WebSocket.OPEN) {
        this.route(raw, upstream, 'clientToServer');
      } else if (upstream.readyState === WebSocket.CONNECTING) {
        pending.push(raw);
      }
    });
    upstream.on('open', () => {
      for (const raw of pending.splice(0)) this.route(raw, upstream, 'clientToServer');
    });
    upstream.on('message', (data) => this.route(data.toString(), downstream, 'serverToClient'));
    downstream.on('close', () => upstream.close());
    upstream.on('close', () => downstream.close());
    const forget = (): void => {
      if (downstream.readyState === WebSocket.CLOSED && upstream.readyState === WebSocket.CLOSED) {
        this.pairs.delete(pair);
      }
    };
    downstream.on('close', forget);
    upstream.on('close', forget);
  }

  private route(raw: string, target: WebSocket, direction: Direction): void {
    const type = messageType(raw);
    if (type === undefined || !delayedTypes[direction].has(type)) {
      if (target.readyState === WebSocket.OPEN) target.send(raw);
      return;
    }

    const directionMetrics = this.metrics[direction];
    directionMetrics.delayedFrames += 1;
    if (lossEligibleTypes[direction].has(type)) {
      directionMetrics.lossEligibleFrames += 1;
      this.counters[direction] += 1;
      const slot = this.metrics.dropSlotByDirection[direction];
      if ((this.counters[direction] - slot) % this.metrics.dropEvery === 0) {
        directionMetrics.droppedFrames += 1;
        return;
      }
    }

    const scheduledAt = performance.now();
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (target.readyState !== WebSocket.OPEN) return;
      target.send(raw);
      const observedDelay = performance.now() - scheduledAt;
      directionMetrics.forwardedFrames += 1;
      directionMetrics.observedDelayTotalMs += observedDelay;
      directionMetrics.observedDelayMinMs = Math.min(
        directionMetrics.observedDelayMinMs ?? observedDelay,
        observedDelay,
      );
      directionMetrics.observedDelayMaxMs = Math.max(
        directionMetrics.observedDelayMaxMs,
        observedDelay,
      );
    }, this.metrics.oneWayDelayMs);
    this.timers.add(timer);
  }
}
