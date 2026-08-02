export interface FramePerformanceTelemetry {
  readonly sampleCount: number;
  readonly medianFps: number;
  readonly minimumFps: number;
  readonly frameTimeP95Ms: number;
  readonly frameTimeP99Ms: number;
  readonly longestBelow30Ms: number;
}

function percentile(values: readonly number[], probability: number): number {
  if (values.length === 0) return 0;
  const ordered = [...values].sort((left, right) => left - right);
  return ordered[Math.max(0, Math.ceil(ordered.length * probability) - 1)] ?? 0;
}

export class FramePerformanceTracker {
  private previousAtMs: number | undefined;
  private readonly frameTimes: number[] = [];
  private currentBelow30Ms = 0;
  private maximumBelow30Ms = 0;

  public constructor(private readonly maximumSamples = 3_600) {}

  public recordFrame(nowMs: number): void {
    if (!Number.isFinite(nowMs)) return;
    const previous = this.previousAtMs;
    this.previousAtMs = nowMs;
    if (previous === undefined) return;
    const duration = nowMs - previous;
    if (!Number.isFinite(duration) || duration <= 0) return;
    this.frameTimes.push(duration);
    if (this.frameTimes.length > this.maximumSamples) this.frameTimes.shift();
    if (duration > 1_000 / 30) {
      this.currentBelow30Ms += duration;
      this.maximumBelow30Ms = Math.max(this.maximumBelow30Ms, this.currentBelow30Ms);
    } else {
      this.currentBelow30Ms = 0;
    }
  }

  public get telemetry(): FramePerformanceTelemetry {
    const medianFrame = percentile(this.frameTimes, 0.5);
    const maximumFrame = Math.max(0, ...this.frameTimes);
    return {
      sampleCount: this.frameTimes.length,
      medianFps: medianFrame === 0 ? 0 : 1_000 / medianFrame,
      minimumFps: maximumFrame === 0 ? 0 : 1_000 / maximumFrame,
      frameTimeP95Ms: percentile(this.frameTimes, 0.95),
      frameTimeP99Ms: percentile(this.frameTimes, 0.99),
      longestBelow30Ms: this.maximumBelow30Ms,
    };
  }
}
