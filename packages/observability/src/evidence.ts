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
  readonly uniqueCombatEvents?: number;
  readonly eventOrderViolations?: number;
  readonly crossClientEventMismatches?: number;
  readonly backwardTravelM?: number;
  readonly backwardTailJitterM?: number;
  readonly macBackwardTravelM?: number;
  readonly windowsBackwardTravelM?: number;
  readonly macBackwardTailJitterM?: number;
  readonly windowsBackwardTailJitterM?: number;
  readonly macAssetReadyMs?: number;
  readonly windowsAssetReadyMs?: number;
  readonly macMinimumFps?: number;
  readonly windowsMinimumFps?: number;
  readonly macMaxBelow30Ms?: number;
  readonly windowsMaxBelow30Ms?: number;
  readonly maxHitStopMs?: number;
  readonly maxCameraShakeMeters?: number;
  readonly cameraShakeOffMaxMeters?: number;
  readonly sceneCacheLoadCount?: number;
  readonly physicalResourceEntries?: number;
  readonly automationEscapeFallbacks?: number;
}

export interface ControlsEvidence {
  readonly backwardHoldMs: number;
  readonly dominantAxis: 'x' | 'z';
  readonly travelDistanceM: number;
  readonly directionReversals: number;
  readonly tailJitterRangeM: number;
  readonly remoteMaxDeltaM: number;
  readonly reconciliationEnabled: boolean;
  readonly result: 'pass' | 'fail' | 'blocked';
}

export interface CombatEvidence {
  readonly blockedHealthDamage: number;
  readonly blockedGuardDamage: number;
  readonly roundsWon: number;
  readonly uniqueEvents: number;
  readonly matchEndedEvents: number;
  readonly eventOrderViolations: number;
  readonly crossClientEventMismatches: number;
  readonly result: 'pass' | 'fail' | 'blocked';
}

export interface PhaseEvidence {
  readonly seen: readonly (
    'waiting' | 'countdown' | 'fighting' | 'round_result' | 'match_result'
  )[];
  readonly fightBannerSeen: boolean;
  readonly mutualRematchStarted: boolean;
}

export interface ReconnectEvidence {
  readonly resumed: boolean;
  readonly eventSequenceBefore: number;
  readonly eventSequenceAfter: number;
  readonly duplicateEffectObserved: boolean;
}

export interface ImpairmentEvidence {
  readonly seed: number;
  readonly oneWayDelayMs: number;
  readonly configuredLossRate: number;
  readonly observedRttMs: number;
  readonly clientToServerEligibleFrames: number;
  readonly clientToServerDroppedFrames: number;
  readonly serverToClientEligibleFrames: number;
  readonly serverToClientDroppedFrames: number;
  readonly result: 'pass' | 'fail' | 'blocked';
}

export type FighterSemanticEvidence =
  | 'idle'
  | 'forward'
  | 'backward'
  | 'strafeLeft'
  | 'strafeRight'
  | 'turn'
  | 'light'
  | 'heavy'
  | 'block'
  | 'blockedHit'
  | 'guardBreak'
  | 'hit'
  | 'hitLeft'
  | 'hitRight'
  | 'knockout'
  | 'reset'
  | 'victory'
  | 'defeat';

export interface FighterAssetClientEvidence {
  readonly device: string;
  readonly status: 'ready' | 'fallback';
  readonly loadCount: number;
  readonly fetchCount: number;
  readonly transferredBytes: number;
  readonly instanceCount: number;
  readonly readyMs: number;
  readonly minimumFps: number;
  readonly maxBelow30Ms: number;
  readonly activeClipsSeen: readonly FighterSemanticEvidence[];
  readonly consoleErrors: readonly string[];
  readonly role?: 'mac-local' | 'windows-remote';
  readonly platformClass?: 'mac' | 'windows';
  readonly graphicsApi?: 'webgpu' | 'webgl2';
}

export interface PrototypeFighterAssetEvidence {
  readonly assetId: 'prototype-vanguard';
  readonly assetVersion: string;
  readonly pipelineVersion: 'mk006a-blender-1';
  readonly glbSha256: string;
  readonly glbBytes: number;
  readonly sourceBytes: number;
  readonly decodedTextureBytes: number;
  readonly clients: readonly FighterAssetClientEvidence[];
  readonly stateCoverage: readonly FighterSemanticEvidence[];
  readonly screenshots: readonly string[];
  readonly visualReview: {
    readonly silhouette: 'pass' | 'fail';
    readonly materials: 'pass' | 'fail';
    readonly deformation: 'pass' | 'fail';
    readonly groundContact: 'pass' | 'fail';
    readonly transitions: 'pass' | 'fail';
    readonly rootMotion: 'pass' | 'fail';
    readonly findings: readonly string[];
  };
  readonly fallbackSmoke: 'pass' | 'fail';
  readonly result: 'pass' | 'fail' | 'blocked';
}

export interface RosterFighterAssetEvidence {
  readonly assetId: 'kestrel-vale';
  readonly assetVersion: string;
  readonly pipelineVersion: 'mk006b-blender-1';
  readonly glbSha256: string;
  readonly manifestSha256: string;
  readonly glbBytes: number;
  readonly sourceBytes: number;
  readonly decodedTextureBytes: number;
  readonly clients: readonly FighterAssetClientEvidence[];
  readonly stateCoverage: readonly FighterSemanticEvidence[];
  readonly screenshots: readonly string[];
  readonly palettes: {
    readonly sharedGlb: boolean;
    readonly valueSeparated: boolean;
    readonly nonColorMarkers: readonly ['solid-chevron', 'double-bars'];
    readonly result: 'pass' | 'fail';
  };
  readonly presentation: {
    readonly duplicateCues: number;
    readonly suppressedRepeatedSnapshots: number;
    readonly maxHitStopMs: number;
    readonly maxCameraShakeMeters: number;
    readonly cameraShakeOffMaxMeters: number;
    readonly audioHooksSeen: readonly string[];
    readonly result: 'pass' | 'fail';
  };
  readonly authority: {
    readonly eventMismatch: number;
    readonly resourceMismatch: number;
    readonly resultMismatch: number;
    readonly result: 'pass' | 'fail';
  };
  readonly visualReview: PrototypeFighterAssetEvidence['visualReview'];
  readonly fallbackSmoke: 'pass' | 'fail';
  readonly result: 'pass' | 'fail' | 'blocked';
}

export type FighterAssetEvidence = PrototypeFighterAssetEvidence | RosterFighterAssetEvidence;

export interface WindowsEvidenceRoute {
  readonly physicalAttempted: boolean;
  readonly physicalResult: 'available' | 'unavailable';
  readonly used: 'physical' | 'vm-fallback';
  readonly note: string;
}

export interface PointerLockEvidence {
  readonly exactCanvas: boolean;
  readonly cursorHidden: boolean;
  readonly relativeDeltasOnly: boolean;
  readonly nativeEscapeOnly: boolean;
  readonly captureClickSuppressed: boolean;
  readonly continuousSecondsPerDirection: number;
  readonly directions: readonly ['up', 'down', 'left', 'right'];
  readonly unexpectedExits: number;
  readonly result: 'pass' | 'fail' | 'blocked';
}

export interface RosterMvpEvidence {
  readonly rosterVersion: 'mk006c-roster-v1';
  readonly fighters: readonly ['aster-rime', 'kestrel-vale', 'orun-coil', 'sena-gale'];
  readonly palettesPerFighter: 2;
  readonly previewedFighters: readonly string[];
  readonly selectedPair: readonly [string, string];
  readonly profilesObserved: readonly string[];
  readonly selection: {
    readonly confirmedBeforeRoomAction: boolean;
    readonly serverLocked: boolean;
    readonly reconnectPreserved: boolean;
    readonly rematchPreserved: boolean;
    readonly returnPreserved: boolean;
    readonly invalidSelectionRejected: boolean;
    readonly result: 'pass' | 'fail';
  };
  readonly mirror: {
    readonly fighterId: string;
    readonly paletteIds: readonly [string, string];
    readonly distinctMarkerFallback: boolean;
    readonly result: 'pass' | 'fail';
  };
  readonly locomotion: {
    readonly authoritativePlayback: boolean;
    readonly oneShotRestarts: number;
    readonly rootMotionObserved: boolean;
    readonly result: 'pass' | 'fail';
  };
  readonly storage: {
    readonly policyVersion: 'mk006c-local-v1';
    readonly primaryValid: boolean;
    readonly backupValid: boolean;
    readonly declaredEntries: 2;
    readonly unexpectedHeavyFiles: number;
    readonly trackedNewHeavyBytes: 0;
    readonly result: 'pass' | 'fail';
  };
  readonly externalScreenshots: readonly string[];
  readonly result: 'pass' | 'fail' | 'blocked';
}

export interface LocalMvpEvidence {
  readonly arena: {
    readonly arenaId: 'broken-meridian';
    readonly version: string;
    readonly manifestSha256: string;
    readonly runtimeBytes: 0;
    readonly meshCount: number;
    readonly materialCount: number;
    readonly drawCalls: number;
    readonly triangles: number;
    readonly estimatedGpuBytes: number;
    readonly boundaryMismatches: 0;
    readonly decorativeCollisions: 0;
    readonly fallbackSmoke: 'pass' | 'fail';
  };
  readonly presentation: {
    readonly version: string;
    readonly requiredRolesSeen: readonly string[];
    readonly authoritativeIdentities: number;
    readonly duplicateEmissions: 0;
    readonly suppressedRepeats: number;
    readonly maxHitStopMs: number;
    readonly maxCameraShakeMeters: number;
    readonly maxConcurrentEffects: number;
    readonly result: 'pass' | 'fail';
  };
  readonly audio: {
    readonly packageId: 'broken-meridian-original-audio';
    readonly version: string;
    readonly cueCount: 15;
    readonly encodedGitBytes: 0;
    readonly decodedBytes: number;
    readonly unlockState: 'ready' | 'locked' | 'suspended' | 'failed';
    readonly played: number;
    readonly duplicateEmissions: 0;
    readonly fallbackSmoke: 'pass' | 'fail';
    readonly result: 'pass' | 'fail';
  };
  readonly settings: {
    readonly sensitivity: boolean;
    readonly cameraShake: boolean;
    readonly masterVolume: boolean;
    readonly musicVolume: boolean;
    readonly sfxVolume: boolean;
    readonly mute: boolean;
    readonly malformedValuesClamped: boolean;
    readonly result: 'pass' | 'fail';
  };
  readonly performance: readonly {
    readonly device: string;
    readonly medianFps: number;
    readonly minimumFps: number;
    readonly frameTimeP95Ms: number;
    readonly frameTimeP99Ms: number;
    readonly longestBelow30Ms: number;
    readonly loadMs: number;
    readonly graphicsPath: 'webgpu' | 'webgl2';
  }[];
  readonly physicalRoutes: {
    readonly macBook: {
      readonly directPhysical: boolean;
      readonly browser: string;
      readonly remoteDesktop: false;
      readonly result: 'pass' | 'fail' | 'blocked';
    };
    readonly windows: {
      readonly directPhysical: boolean;
      readonly browser: string;
      readonly remoteDesktop: false;
      readonly result: 'pass' | 'fail' | 'blocked';
    };
  };
  readonly lifecycle: {
    readonly allFourFighters: boolean;
    readonly bothPaletteFamilies: boolean;
    readonly mirror: boolean;
    readonly bestOfThree: boolean;
    readonly rematch: boolean;
    readonly reconnect: boolean;
    readonly returnToSelect: boolean;
    readonly eventMismatch: 0;
    readonly resourceMismatch: 0;
    readonly resultMismatch: 0;
    readonly result: 'pass' | 'fail' | 'blocked';
  };
  readonly storage: {
    readonly inheritedPolicyVersion: 'mk006c-local-v1';
    readonly primaryValid: boolean;
    readonly backupValid: boolean;
    readonly newHeavyEntries: 0;
    readonly newRegularGitBinaryBytes: 0;
    readonly result: 'pass' | 'fail';
  };
  readonly ownerVerdict: {
    readonly verdict: 'accepted' | 'needs-fix' | 'blocked' | 'pending';
    readonly findings: readonly string[];
  };
  readonly externalScreenshots: readonly string[];
  readonly result: 'pass' | 'fail' | 'blocked';
}

export interface EvidenceRecord {
  readonly feature: 'MK-004' | 'MK-005' | 'MK-006A' | 'MK-006B' | 'MK-006C' | 'MK-006D';
  readonly build: string;
  readonly protocolVersion: number;
  readonly configIdentity: string;
  readonly environment: readonly EvidenceEnvironment[];
  readonly scenario: readonly string[];
  readonly metrics: EvidenceMetrics;
  readonly controls?: ControlsEvidence;
  readonly combat?: CombatEvidence;
  readonly phases?: PhaseEvidence;
  readonly reconnect?: ReconnectEvidence;
  readonly impairment?: ImpairmentEvidence;
  readonly fighterAsset?: FighterAssetEvidence;
  readonly pointerLock?: PointerLockEvidence;
  readonly rosterMvp?: RosterMvpEvidence;
  readonly localMvp?: LocalMvpEvidence;
  readonly windowsRoute?: WindowsEvidenceRoute;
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
