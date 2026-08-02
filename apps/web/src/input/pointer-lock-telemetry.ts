export type PointerLockElementIdentity = 'canvas' | 'none' | 'other';

export type PointerEnvironmentSignal = 'blur' | 'visibilitychange' | 'pointerleave' | 'mouseleave';

export type PointerLockExitReason =
  | 'none'
  | 'escape'
  | 'arena_dispose'
  | 'browser_or_system'
  | `browser_or_system_after_${PointerEnvironmentSignal}`;

export interface RelativePointerSample {
  readonly movementX: number;
  readonly movementY: number;
  readonly at: number;
}

export interface PointerLockTelemetrySnapshot {
  readonly elementIdentity: PointerLockElementIdentity;
  readonly pointerLockChangeCount: number;
  readonly lastPointerLockChangeAt?: number;
  readonly pointerLockErrorCount: number;
  readonly lastPointerLockErrorAt?: number;
  readonly movementHistory: readonly RelativePointerSample[];
  readonly yaw: number;
  readonly pitch: number;
  readonly lastExitReason: PointerLockExitReason;
  readonly lastExplicitExitReason: 'none' | 'arena_dispose';
  readonly lastEvent: string;
  readonly clientCoordinatesAffectCamera: false;
  readonly environment: Readonly<Record<PointerEnvironmentSignal, number>>;
}

const MOVEMENT_HISTORY_LIMIT = 20;

export class DevPointerLockTelemetry {
  private elementIdentity: PointerLockElementIdentity = 'none';
  private pointerLockChangeCount = 0;
  private lastPointerLockChangeAt: number | undefined;
  private pointerLockErrorCount = 0;
  private lastPointerLockErrorAt: number | undefined;
  private readonly movementHistory: RelativePointerSample[] = [];
  private yaw = 0;
  private pitch = 0;
  private lastExitReason: PointerLockExitReason = 'none';
  private lastExplicitExitReason: 'none' | 'arena_dispose' = 'none';
  private pendingExitReason: PointerLockExitReason | undefined;
  private lastEnvironmentSignal:
    { readonly type: PointerEnvironmentSignal; readonly at: number } | undefined;
  private lastEvent = 'initialized';
  private readonly environment: Record<PointerEnvironmentSignal, number> = {
    blur: 0,
    visibilitychange: 0,
    pointerleave: 0,
    mouseleave: 0,
  };

  public get snapshot(): PointerLockTelemetrySnapshot {
    return {
      elementIdentity: this.elementIdentity,
      pointerLockChangeCount: this.pointerLockChangeCount,
      ...(this.lastPointerLockChangeAt === undefined
        ? {}
        : { lastPointerLockChangeAt: this.lastPointerLockChangeAt }),
      pointerLockErrorCount: this.pointerLockErrorCount,
      ...(this.lastPointerLockErrorAt === undefined
        ? {}
        : { lastPointerLockErrorAt: this.lastPointerLockErrorAt }),
      movementHistory: this.movementHistory.map((sample) => ({ ...sample })),
      yaw: this.yaw,
      pitch: this.pitch,
      lastExitReason: this.lastExitReason,
      lastExplicitExitReason: this.lastExplicitExitReason,
      lastEvent: this.lastEvent,
      clientCoordinatesAffectCamera: false,
      environment: { ...this.environment },
    };
  }

  public observeElement(identity: PointerLockElementIdentity): void {
    this.elementIdentity = identity;
  }

  public recordPointerLockChange(identity: PointerLockElementIdentity, at: number): void {
    const wasCaptured = this.elementIdentity === 'canvas';
    this.pointerLockChangeCount += 1;
    this.lastPointerLockChangeAt = at;
    this.elementIdentity = identity;
    this.lastEvent = `pointerlockchange:${identity}`;
    if (identity === 'canvas') {
      this.pendingExitReason = undefined;
      this.lastExitReason = 'none';
      return;
    }
    if (!wasCaptured) return;
    this.lastExitReason = this.pendingExitReason ?? this.inferBrowserExitReason(at);
    this.pendingExitReason = undefined;
  }

  public recordPointerLockError(at: number): void {
    this.pointerLockErrorCount += 1;
    this.lastPointerLockErrorAt = at;
    this.lastEvent = 'pointerlockerror';
  }

  public recordMovement(movementX: number, movementY: number, at: number): void {
    if (!Number.isFinite(movementX) || !Number.isFinite(movementY)) return;
    this.movementHistory.push({ movementX, movementY, at });
    if (this.movementHistory.length > MOVEMENT_HISTORY_LIMIT) {
      this.movementHistory.splice(0, this.movementHistory.length - MOVEMENT_HISTORY_LIMIT);
    }
    this.lastEvent = 'mousemove:relative';
  }

  public recordAngles(yaw: number, pitch: number): void {
    if (Number.isFinite(yaw)) this.yaw = yaw;
    if (Number.isFinite(pitch)) this.pitch = pitch;
  }

  public recordEnvironment(type: PointerEnvironmentSignal, at: number): void {
    this.environment[type] += 1;
    this.lastEnvironmentSignal = { type, at };
    this.lastEvent = type;
  }

  public recordEscapeIntent(at: number): void {
    this.pendingExitReason = 'escape';
    this.lastEvent = `escape:${at}`;
  }

  public recordExplicitExit(reason: 'arena_dispose', at: number): void {
    this.pendingExitReason = reason;
    this.lastExplicitExitReason = reason;
    this.lastEvent = `${reason}:${at}`;
  }

  private inferBrowserExitReason(at: number): PointerLockExitReason {
    if (
      this.lastEnvironmentSignal !== undefined &&
      at - this.lastEnvironmentSignal.at >= 0 &&
      at - this.lastEnvironmentSignal.at <= 1_000
    ) {
      return `browser_or_system_after_${this.lastEnvironmentSignal.type}`;
    }
    return 'browser_or_system';
  }
}
