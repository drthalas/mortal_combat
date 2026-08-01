import type { AnimationGroup } from '@babylonjs/core/Animations/animationGroup';
import type { ParticipantSnapshot } from '@mk/protocol';

import type { FighterAssetManifest, FighterSemantic } from './fighter-definition.js';

export interface FighterPresentationCue {
  readonly semantic: 'blockedHit' | 'hit' | 'reset';
  readonly eventSequence: number;
  readonly expiresAtTick: number;
}

export interface FighterAnimationInput {
  readonly velocity: { readonly x: number; readonly z: number };
  readonly facing: { readonly x: number; readonly z: number };
  readonly angularVelocity: number;
  readonly action: ParticipantSnapshot['action'];
  readonly serverTick: number;
  readonly presentationCue?: FighterPresentationCue;
}

export function selectFighterCue(input: FighterAnimationInput): FighterSemantic {
  if (input.action.type === 'knocked_out') return 'knockout';
  if (
    input.presentationCue !== undefined &&
    input.presentationCue.expiresAtTick >= input.serverTick
  ) {
    return input.presentationCue.semantic;
  }
  if (input.action.type === 'guard_break') return 'blockedHit';
  if (input.action.type === 'attacking') return input.action.attack === 'heavy' ? 'heavy' : 'light';
  if (input.action.type === 'blocking') return 'block';

  const facingLength = Math.hypot(input.facing.x, input.facing.z);
  const forwardX = facingLength > 0.0001 ? input.facing.x / facingLength : 0;
  const forwardZ = facingLength > 0.0001 ? input.facing.z / facingLength : 1;
  const forwardSpeed = input.velocity.x * forwardX + input.velocity.z * forwardZ;
  const rightSpeed = input.velocity.x * forwardZ - input.velocity.z * forwardX;
  if (Math.abs(input.angularVelocity) >= 0.15) return 'turn';
  if (Math.hypot(input.velocity.x, input.velocity.z) >= 0.12) {
    if (Math.abs(forwardSpeed) >= Math.abs(rightSpeed)) {
      return forwardSpeed >= 0 ? 'forward' : 'backward';
    }
    return rightSpeed >= 0 ? 'strafeRight' : 'strafeLeft';
  }
  return 'idle';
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
  private semantic?: FighterSemantic;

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
      this.groups.set(semantic, group);
      this.weights.set(group, 0);
    }
  }

  public get activeSemantic(): FighterSemantic | undefined {
    return this.semantic;
  }

  public apply(input: FighterAnimationInput): void {
    const semantic = selectFighterCue(input);
    if (semantic === this.semantic) return;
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
  }

  public update(deltaSeconds: number): void {
    const transition = this.transition;
    if (transition === undefined) return;
    transition.elapsedSeconds += Math.max(0, Math.min(deltaSeconds, 0.1));
    const progress = Math.min(1, transition.elapsedSeconds / transition.durationSeconds);
    for (const group of new Set(this.groups.values())) {
      const start = transition.startingWeights.get(group) ?? 0;
      const target = group === transition.next ? 1 : 0;
      const weight = start + (target - start) * progress;
      group.setWeightForAllAnimatables(weight);
      this.weights.set(group, weight);
    }
    if (progress === 1) {
      for (const group of new Set(this.groups.values())) {
        if (group !== transition.next) group.stop();
      }
      this.transition = undefined;
    }
  }

  public dispose(): void {
    for (const group of this.groups.values()) group.stop();
    this.groups.clear();
    this.weights.clear();
    this.transition = undefined;
  }
}
