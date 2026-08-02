import { describe, expect, it } from 'vitest';

import { FramePerformanceTracker } from '../src/game/performance-telemetry.js';

describe('FramePerformanceTracker', () => {
  it('records median/minimum/p95/p99 and the longest continuous sub-30 interval', () => {
    const tracker = new FramePerformanceTracker();
    let now = 0;
    tracker.recordFrame(now);
    for (let index = 0; index < 100; index += 1) {
      now += 16;
      tracker.recordFrame(now);
    }
    for (let index = 0; index < 4; index += 1) {
      now += 40;
      tracker.recordFrame(now);
    }
    now += 16;
    tracker.recordFrame(now);
    const telemetry = tracker.telemetry;
    expect(telemetry.sampleCount).toBe(105);
    expect(telemetry.medianFps).toBeCloseTo(62.5);
    expect(telemetry.minimumFps).toBe(25);
    expect(telemetry.frameTimeP95Ms).toBe(16);
    expect(telemetry.frameTimeP99Ms).toBe(40);
    expect(telemetry.longestBelow30Ms).toBe(160);
  });

  it('bounds stored samples and ignores invalid timestamps', () => {
    const tracker = new FramePerformanceTracker(2);
    tracker.recordFrame(Number.NaN);
    tracker.recordFrame(0);
    tracker.recordFrame(10);
    tracker.recordFrame(20);
    tracker.recordFrame(30);
    expect(tracker.telemetry.sampleCount).toBe(2);
  });
});
