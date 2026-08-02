import type { AnimationGroup } from '@babylonjs/core/Animations/animationGroup';
import type { ParticipantSnapshot } from '@mk/protocol';

import type { FighterAssetManifest, FighterSemantic } from './fighter-definition.js';

export interface FighterPresentationCue {
  readonly semantic: 'blockedHit' | 'guardBreakHit' | 'hitLeft' | 'hitRight' | 'reset';
  readonly eventSequence: number;
  readonly expiresAtTick: number;
  readonly actorParticipantId?: string;
  readonly attack?: 'light' | 'heavy';
}

export type FighterTerminalOutcome = 'victory' | 'defeat';

export interface FighterAnimationInput {
  readonly velocity: { readonly x: number; readonly z: number };
  readonly facing: { readonly x: number; readonly z: number };
  readonly angularVelocity: number;
  readonly action: ParticipantSnapshot['action'];
  readonly serverTick: number;
  readonly moveSpeed?: number;
  readonly presentationCue?: FighterPresentationCue;
  readonly outcome?: FighterTerminalOutcome;
}

const translationalSemantics = new Set<FighterSemantic>([
  'forward',
  'backward',
  'strafeLeft',
  'strafeRight',
]);

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function locomotionPlaybackRate(
  semantic: FighterSemantic,
  velocity: FighterAnimationInput['velocity'],
  moveSpeed = 6,
): number {
  if (!translationalSemantics.has(semantic)) return 1;
  const normalizedSpeed = clamp(
    Math.hypot(velocity.x, velocity.z) / Math.max(0.1, moveSpeed),
    0,
    1,
  );
  return 0.72 + normalizedSpeed * 0.53;
}

function activePresentationCue(input: FighterAnimationInput): FighterPresentationCue | undefined {
  return input.presentationCue !== undefined &&
    input.presentationCue.expiresAtTick >= input.serverTick
    ? input.presentationCue
    : undefined;
}

export function selectFighterCue(
  input: FighterAnimationInput,
  previous?: FighterSemantic,
): FighterSemantic {
  const presentationCue = activePresentationCue(input);
  if (presentationCue?.semantic === 'reset') return 'reset';
  if (input.action.type === 'knocked_out') return 'knockout';
  if (input.outcome !== undefined) return input.outcome;
  if (input.action.type === 'guard_break' || presentationCue?.semantic === 'guardBreakHit')
    return 'guardBreak';
  if (presentationCue !== undefined) return presentationCue.semantic;
  if (input.action.type === 'attacking') return input.action.attack === 'heavy' ? 'heavy' : 'light';
  if (input.action.type === 'blocking') return 'block';

  const facingLength = Math.hypot(input.facing.x, input.facing.z);
  const forwardX = facingLength > 0.0001 ? input.facing.x / facingLength : 0;
  const forwardZ = facingLength > 0.0001 ? input.facing.z / facingLength : 1;
  const forwardSpeed = input.velocity.x * forwardX + input.velocity.z * forwardZ;
  const rightSpeed = input.velocity.x * forwardZ - input.velocity.z * forwardX;
  const translationSpeed = Math.hypot(input.velocity.x, input.velocity.z);
  if (translationSpeed >= (translationalSemantics.has(previous ?? 'idle') ? 0.08 : 0.12)) {
    const forwardMagnitude = Math.abs(forwardSpeed);
    const rightMagnitude = Math.abs(rightSpeed);
    if (
      (previous === 'forward' || previous === 'backward') &&
      Math.sign(forwardSpeed) === (previous === 'forward' ? 1 : -1) &&
      forwardMagnitude >= rightMagnitude * 0.82
    ) {
      return previous;
    }
    if (
      (previous === 'strafeLeft' || previous === 'strafeRight') &&
      Math.sign(rightSpeed) === (previous === 'strafeRight' ? 1 : -1) &&
      rightMagnitude >= forwardMagnitude * 0.82
    ) {
      return previous;
    }
    if (forwardMagnitude >= rightMagnitude) {
      return forwardSpeed >= 0 ? 'forward' : 'backward';
    }
    return rightSpeed >= 0 ? 'strafeRight' : 'strafeLeft';
  }
  if (Math.abs(input.angularVelocity) >= 0.15) return 'turn';
  return 'idle';
}

function oneShotIdentity(
  input: FighterAnimationInput,
  semantic: FighterSemantic,
): number | undefined {
  const cue = activePresentationCue(input);
  if (cue?.semantic === 'guardBreakHit' && semantic === 'guardBreak') return cue.eventSequence;
  if (cue?.semantic === semantic) return cue.eventSequence;
  if (input.action.type === 'attacking' && semantic === input.action.attack) {
    return input.action.startedAtTick;
  }
  if (input.action.type === 'guard_break' && semantic === 'guardBreak')
    return input.action.endsAtTick;
  if (input.action.type === 'knocked_out' && semantic === 'knockout') return input.action.atTick;
  return undefined;
}

interface Transition {
  readonly next: AnimationGroup;
  readonly startingWeights: ReadonlyMap<AnimationGroup, number>;
  readonly durationSeconds: number;
  elapsedSeconds: number;
}

export class FighterAnimationController {
  private readonly groups = new Map<FighterSemantic, AnimationGroup>();
  private readonly weights = new Map<AnimationGroup, number>();
  private transition: Transition | undefined;
  private semantic: FighterSemantic | undefined;
  private cueSequence: number | undefined;
  private desiredPlaybackRate = 1;
  private currentPlaybackRate = 1;
  private holdUntilMs = 0;
  private playbackHeld = false;
  private knockoutStartedAtTick: number | undefined;

  public constructor(
    animationGroups: readonly AnimationGroup[],
    private readonly clips: FighterAssetManifest['clips'],
  ) {
    const byName = new Map(animationGroups.map((group) => [group.name, group]));
    for (const [semantic, clip] of Object.entries(clips) as [
      FighterSemantic,
      FighterAssetManifest['clips'][FighterSemantic],
    ][]) {
      const group = byName.get(clip.action);
      if (group === undefined) throw new Error(`Missing fighter animation ${clip.action}`);
      group.enableBlending = true;
      group.blendingSpeed = clip.blendInSeconds > 0 ? 1 / (60 * clip.blendInSeconds) : 1;
      group.speedRatio = 1;
      this.groups.set(semantic, group);
      this.weights.set(group, 0);
    }
  }

  public get activeSemantic(): FighterSemantic | undefined {
    return this.semantic;
  }

  public get playbackRate(): number {
    return this.currentPlaybackRate;
  }

  public get isTransitioning(): boolean {
    return this.transition !== undefined;
  }

  public apply(input: FighterAnimationInput): void {
    let semantic = selectFighterCue(input, this.semantic);
    if (input.action.type === 'knocked_out') {
      this.knockoutStartedAtTick ??= input.serverTick;
      if (input.outcome !== undefined && input.serverTick - this.knockoutStartedAtTick >= 30) {
        semantic = input.outcome;
      }
    } else {
      this.knockoutStartedAtTick = undefined;
    }
    const selectedCueSequence = oneShotIdentity(input, semantic);
    this.desiredPlaybackRate = locomotionPlaybackRate(semantic, input.velocity, input.moveSpeed);
    if (!translationalSemantics.has(semantic)) this.currentPlaybackRate = 1;
    if (semantic === this.semantic && selectedCueSequence === this.cueSequence) return;
    const next = this.groups.get(semantic);
    if (next === undefined) throw new Error(`Missing fighter animation semantic ${semantic}`);
    const durationSeconds = this.clips[semantic].blendInSeconds;
    const startingWeights = new Map(this.weights);
    next.stop();
    next.start(this.clips[semantic].loop, 1);
    next.setWeightForAllAnimatables(startingWeights.get(next) ?? 0);
    if (durationSeconds === 0 || this.semantic === undefined) {
      for (const group of new Set(this.groups.values())) {
        const weight = group === next ? 1 : 0;
        group.setWeightForAllAnimatables(weight);
        this.weights.set(group, weight);
        if (group !== next) group.stop();
      }
      this.transition = undefined;
    } else {
      this.transition = { next, startingWeights, durationSeconds, elapsedSeconds: 0 };
    }
    this.semantic = semantic;
    this.cueSequence = selectedCueSequence;
    if (this.transition === undefined) this.currentPlaybackRate = this.desiredPlaybackRate;
  }

  public holdVisuals(durationMs: number, nowMs = performance.now()): void {
    if (!Number.isFinite(durationMs) || durationMs <= 0) return;
    this.holdUntilMs = Math.max(this.holdUntilMs, nowMs + Math.min(durationMs, 70));
  }

  public visualHoldRemainingMs(nowMs = performance.now()): number {
    return Math.max(0, this.holdUntilMs - nowMs);
  }

  public update(deltaSeconds: number, nowMs = performance.now()): void {
    const shouldHold = nowMs < this.holdUntilMs;
    if (shouldHold !== this.playbackHeld) {
      this.playbackHeld = shouldHold;
      for (const group of new Set(this.groups.values())) {
        group.speedRatio = shouldHold ? 0 : this.currentPlaybackRate;
      }
    }
    if (shouldHold) return;

    const clampedDelta = Math.max(0, Math.min(deltaSeconds, 0.1));
    const playbackBlend = 1 - Math.exp(-10 * clampedDelta);
    this.currentPlaybackRate +=
      (this.desiredPlaybackRate - this.currentPlaybackRate) * playbackBlend;
    for (const group of new Set(this.groups.values())) group.speedRatio = this.currentPlaybackRate;

    const transition = this.transition;
    if (transition === undefined) return;
    transition.elapsedSeconds += clampedDelta;
    const linearProgress = Math.min(1, transition.elapsedSeconds / transition.durationSeconds);
    const progress = linearProgress * linearProgress * (3 - 2 * linearProgress);
    for (const group of new Set(this.groups.values())) {
      const start = transition.startingWeights.get(group) ?? 0;
      const target = group === transition.next ? 1 : 0;
      const weight = start + (target - start) * progress;
      group.setWeightForAllAnimatables(weight);
      this.weights.set(group, weight);
    }
    if (linearProgress === 1) {
      for (const group of new Set(this.groups.values())) {
        if (group !== transition.next) group.stop();
      }
      this.transition = undefined;
    }
  }

  public dispose(): void {
    for (const group of this.groups.values()) {
      group.speedRatio = 1;
      group.stop();
    }
    this.groups.clear();
    this.weights.clear();
    this.transition = undefined;
    this.holdUntilMs = 0;
    this.playbackHeld = false;
    this.desiredPlaybackRate = 1;
    this.currentPlaybackRate = 1;
    this.knockoutStartedAtTick = undefined;
  }
}
