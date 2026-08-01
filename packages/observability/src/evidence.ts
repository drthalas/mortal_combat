export interface EvidenceEnvironment {
  readonly device: string;
  readonly operatingSystem: string;
  readonly browser: string;
  readonly graphicsPath: 'webgpu' | 'webgl2' | 'headless';
  readonly address: string;
}

export interface EvidenceMetrics {
  readonly macFps?: number;
  readonly windowsFps?: number;
  readonly frameTimeMs?: number;
  readonly macRttMs?: number;
  readonly windowsRttMs?: number;
  readonly serverTickHz?: number;
  readonly snapshotHz?: number;
  readonly inboundBytes?: number;
  readonly outboundBytes?: number;
  readonly reconciliationCorrections?: number;
  readonly macCorrectionP95M?: number;
  readonly windowsCorrectionP95M?: number;
  readonly rejectedMessages?: number;
  readonly maxTickDurationMs?: number;
  readonly startupMs?: number;
  readonly observationMs?: number;
}

export interface EvidenceRecord {
  readonly feature: 'MK-004';
  readonly build: string;
  readonly protocolVersion: number;
  readonly configIdentity: string;
  readonly environment: readonly EvidenceEnvironment[];
  readonly scenario: readonly string[];
  readonly metrics: EvidenceMetrics;
  readonly result: 'pass' | 'fail' | 'blocked';
  readonly deviations: readonly string[];
  readonly recordedAt: string;
}

export function observedRate(count: number, elapsedMs: number): number {
  if (!Number.isFinite(count) || !Number.isFinite(elapsedMs) || count < 0 || elapsedMs <= 0) {
    throw new Error('Count and elapsed time must describe a finite positive observation');
  }
  return count / (elapsedMs / 1_000);
}

export function frameTimeFromFps(fps: number): number {
  if (!Number.isFinite(fps) || fps <= 0) throw new Error('FPS must be finite and positive');
  return 1_000 / fps;
}
