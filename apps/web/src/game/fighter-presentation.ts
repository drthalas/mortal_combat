import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import type { Scene } from '@babylonjs/core/scene';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';

import type { RenderParticipant } from '../net/replica/client-replica.js';
import type {
  FighterPresentationCue,
  FighterAnimationController,
} from './fighter-animation-controller.js';
import type {
  FighterPresentationProfile,
  FighterVariant,
  FighterVariantMarker,
} from './fighter-definition.js';

export interface PresentationCueIdentity {
  readonly semantic: FighterPresentationCue['semantic'];
  readonly eventSequence: number;
}

export class PresentationCueLedger {
  private readonly lastSequence = new Map<string, number>();
  private readonly resetKeys = new Set<string>();
  private duplicates = 0;

  public get duplicateCount(): number {
    return this.duplicates;
  }

  public accept(participantId: string, cue: PresentationCueIdentity): boolean {
    const previous = this.lastSequence.get(participantId) ?? -1;
    if (cue.semantic === 'reset') {
      const resetKey = `${participantId}:${cue.eventSequence}`;
      if (this.resetKeys.has(resetKey)) {
        this.duplicates += 1;
        return false;
      }
      this.resetKeys.add(resetKey);
      this.lastSequence.set(participantId, Math.max(previous, cue.eventSequence));
      return true;
    }
    if (cue.eventSequence <= previous) {
      this.duplicates += 1;
      return false;
    }
    this.lastSequence.set(participantId, cue.eventSequence);
    return true;
  }

  public remove(participantId: string): void {
    this.lastSequence.delete(participantId);
    for (const key of this.resetKeys) {
      if (key.startsWith(`${participantId}:`)) this.resetKeys.delete(key);
    }
  }

  public clear(): void {
    this.lastSequence.clear();
    this.resetKeys.clear();
    this.duplicates = 0;
  }
}

interface CameraImpulse {
  readonly startedAtMs: number;
  readonly endsAtMs: number;
  readonly meters: number;
  readonly seed: number;
}

export class BoundedCameraShake {
  private impulse: CameraImpulse | undefined;
  private enabled: boolean;
  private maxTriggered = 0;
  private maxDisabled = 0;

  public constructor(
    private readonly maxMeters: number,
    private readonly maxDurationMs: number,
    enabled: boolean,
  ) {
    this.enabled = enabled;
  }

  public get maximumTriggeredMeters(): number {
    return this.maxTriggered;
  }

  public get maximumDisabledOffsetMeters(): number {
    return this.maxDisabled;
  }

  public get isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) this.impulse = undefined;
  }

  public trigger(meters: number, durationMs: number, nowMs: number, seed: number): void {
    if (!this.enabled) return;
    const boundedMeters = Math.max(0, Math.min(meters, this.maxMeters));
    const boundedDuration = Math.max(0, Math.min(durationMs, this.maxDurationMs));
    if (boundedMeters === 0 || boundedDuration === 0) return;
    const current = this.impulse;
    this.impulse = {
      startedAtMs: nowMs,
      endsAtMs: Math.max(nowMs + boundedDuration, current?.endsAtMs ?? 0),
      meters: Math.min(this.maxMeters, Math.max(boundedMeters, current?.meters ?? 0)),
      seed,
    };
    this.maxTriggered = Math.max(this.maxTriggered, this.impulse.meters);
  }

  public sample(nowMs: number): { readonly x: number; readonly y: number; readonly z: number } {
    if (!this.enabled) {
      this.maxDisabled = Math.max(this.maxDisabled, 0);
      return { x: 0, y: 0, z: 0 };
    }
    const impulse = this.impulse;
    if (impulse === undefined || nowMs >= impulse.endsAtMs) {
      this.impulse = undefined;
      return { x: 0, y: 0, z: 0 };
    }
    const duration = Math.max(1, impulse.endsAtMs - impulse.startedAtMs);
    const elapsed = Math.max(0, nowMs - impulse.startedAtMs);
    const progress = Math.min(1, elapsed / duration);
    const envelope = (1 - progress) ** 2;
    const phase = impulse.seed * 1.618 + elapsed * 0.19;
    const direction = {
      x: Math.sin(phase),
      y: Math.sin(phase * 1.31) * 0.32,
      z: Math.cos(phase * 0.83),
    };
    const length = Math.max(0.0001, Math.hypot(direction.x, direction.y, direction.z));
    const magnitude = impulse.meters * envelope;
    return {
      x: (direction.x / length) * magnitude,
      y: (direction.y / length) * magnitude,
      z: (direction.z / length) * magnitude,
    };
  }
}

export interface PresentationInstruction {
  readonly effect: 'hit-spark' | 'block-ring';
  readonly hitStopMs: number;
  readonly shakeMeters: number;
  readonly shakeMs: number;
  readonly audioCueId: string;
}

export function presentationInstruction(
  cue: Pick<FighterPresentationCue, 'semantic' | 'attack'>,
  profile: FighterPresentationProfile,
): PresentationInstruction | undefined {
  if (cue.semantic === 'reset') return undefined;
  if (cue.semantic === 'blockedHit') {
    return {
      effect: 'block-ring',
      hitStopMs: Math.min(45, profile.maxHitStopMs),
      shakeMeters: Math.min(0.04, profile.maxCameraShakeMeters),
      shakeMs: Math.min(60, profile.maxCameraShakeMs),
      audioCueId: profile.audioHooks.blocked,
    };
  }
  const heavy = cue.attack === 'heavy';
  return {
    effect: 'hit-spark',
    hitStopMs: Math.min(heavy ? 70 : 45, profile.maxHitStopMs),
    shakeMeters: Math.min(heavy ? 0.08 : 0.04, profile.maxCameraShakeMeters),
    shakeMs: Math.min(heavy ? 90 : 60, profile.maxCameraShakeMs),
    audioCueId: heavy ? profile.audioHooks.heavy : profile.audioHooks.light,
  };
}

interface ActiveEffect {
  readonly root: TransformNode;
  readonly meshes: readonly AbstractMesh[];
  readonly materials: readonly StandardMaterial[];
  readonly startedAtMs: number;
  readonly durationMs: number;
}

interface VariantMarker {
  readonly root: TransformNode;
  readonly meshes: readonly AbstractMesh[];
  readonly materials: readonly StandardMaterial[];
}

export interface FighterPresentationTelemetry {
  readonly emittedCues: number;
  readonly duplicateCues: 0;
  readonly suppressedRepeatedSnapshots: number;
  readonly maxHitStopMs: number;
  readonly maxCameraShakeMeters: number;
  readonly cameraShakeOffMaxMeters: number;
  readonly cameraShakeEnabled: boolean;
  readonly audioHooksSeen: readonly string[];
  readonly markerCount: number;
}

function emissiveMaterial(name: string, color: Color3, scene: Scene): StandardMaterial {
  const material = new StandardMaterial(name, scene);
  material.disableLighting = true;
  material.emissiveColor = color;
  material.diffuseColor = color;
  material.alpha = 0.94;
  return material;
}

export class FighterPresentationSystem {
  private readonly ledger = new PresentationCueLedger();
  private readonly shake: BoundedCameraShake;
  private readonly markers = new Map<string, VariantMarker>();
  private readonly effects = new Set<ActiveEffect>();
  private readonly audioHooks = new Set<string>();
  private emittedCues = 0;
  private maximumHitStopMs = 0;

  public constructor(
    private readonly scene: Scene,
    private readonly profile: FighterPresentationProfile,
    cameraShakeEnabled: boolean,
  ) {
    this.shake = new BoundedCameraShake(
      profile.maxCameraShakeMeters,
      profile.maxCameraShakeMs,
      cameraShakeEnabled,
    );
  }

  public get telemetry(): FighterPresentationTelemetry {
    return {
      emittedCues: this.emittedCues,
      duplicateCues: 0,
      suppressedRepeatedSnapshots: this.ledger.duplicateCount,
      maxHitStopMs: this.maximumHitStopMs,
      maxCameraShakeMeters: this.shake.maximumTriggeredMeters,
      cameraShakeOffMaxMeters: this.shake.maximumDisabledOffsetMeters,
      cameraShakeEnabled: this.shake.isEnabled,
      audioHooksSeen: [...this.audioHooks].sort(),
      markerCount: this.markers.size,
    };
  }

  public setCameraShakeEnabled(enabled: boolean): void {
    this.shake.setEnabled(enabled);
  }

  public cameraOffset(nowMs: number): Vector3 {
    const offset = this.shake.sample(nowMs);
    return new Vector3(offset.x, offset.y, offset.z);
  }

  public registerMarker(
    participantId: string,
    variant: FighterVariant,
    marker: FighterVariantMarker,
    anchor: TransformNode,
  ): void {
    if (this.markers.has(participantId)) return;
    const root = new TransformNode(`variant-marker-${participantId}`, this.scene);
    root.parent = anchor;
    root.position.set(0, 2.2, 0);
    const color = variant === 'amber' ? new Color3(1, 0.42, 0.12) : new Color3(0.12, 0.92, 0.82);
    const material = emissiveMaterial(
      `variant-marker-material-${participantId}`,
      color,
      this.scene,
    );
    const meshes: AbstractMesh[] = [];
    if (marker === 'solid-chevron') {
      for (const [index, angle] of [-0.58, 0.58].entries()) {
        const bar = MeshBuilder.CreateBox(
          `variant-chevron-${participantId}-${index}`,
          { width: 0.18, height: 0.035, depth: 0.035 },
          this.scene,
        );
        bar.parent = root;
        bar.position.x = index === 0 ? -0.065 : 0.065;
        bar.rotation.z = angle;
        bar.material = material;
        meshes.push(bar);
      }
    } else {
      for (const [index, x] of [-0.06, 0.06].entries()) {
        const bar = MeshBuilder.CreateBox(
          `variant-bars-${participantId}-${index}`,
          { width: 0.04, height: 0.16, depth: 0.035 },
          this.scene,
        );
        bar.parent = root;
        bar.position.x = x;
        bar.material = material;
        meshes.push(bar);
      }
    }
    this.markers.set(participantId, { root, meshes, materials: [material] });
  }

  public processCue(
    participant: RenderParticipant,
    participants: ReadonlyMap<string, RenderParticipant>,
    controller: FighterAnimationController,
    nowMs: number,
  ): void {
    const cue = participant.presentationCue;
    if (cue === undefined || cue.expiresAtTick < participant.serverTick) return;
    if (!this.ledger.accept(participant.participantId, cue)) return;
    if (cue.semantic === 'reset') {
      this.clearEffects();
      return;
    }
    const instruction = presentationInstruction(cue, this.profile);
    if (instruction === undefined) return;
    this.emittedCues += 1;
    this.maximumHitStopMs = Math.max(this.maximumHitStopMs, instruction.hitStopMs);
    this.audioHooks.add(instruction.audioCueId);
    controller.holdVisuals(instruction.hitStopMs, nowMs);
    this.shake.trigger(instruction.shakeMeters, instruction.shakeMs, nowMs, cue.eventSequence);
    const actor =
      cue.actorParticipantId === undefined ? undefined : participants.get(cue.actorParticipantId);
    const x =
      actor === undefined
        ? participant.position.x
        : (actor.position.x + participant.position.x) * 0.5;
    const z =
      actor === undefined
        ? participant.position.z
        : (actor.position.z + participant.position.z) * 0.5;
    this.createEffect(instruction.effect, new Vector3(x, 1.15, z), nowMs);
  }

  public update(nowMs: number): void {
    for (const effect of this.effects) {
      const progress = Math.min(1, Math.max(0, (nowMs - effect.startedAtMs) / effect.durationMs));
      const scale = 0.65 + progress * 0.75;
      effect.root.scaling.setAll(scale);
      for (const material of effect.materials) material.alpha = 0.94 * (1 - progress);
      if (progress < 1) continue;
      effect.root.dispose();
      for (const material of effect.materials) material.dispose();
      this.effects.delete(effect);
    }
  }

  public removeParticipant(participantId: string): void {
    this.ledger.remove(participantId);
    const marker = this.markers.get(participantId);
    if (marker === undefined) return;
    marker.root.dispose();
    for (const material of marker.materials) material.dispose();
    this.markers.delete(participantId);
  }

  public dispose(): void {
    this.clearEffects();
    for (const participantId of [...this.markers.keys()]) this.removeParticipant(participantId);
    this.ledger.clear();
  }

  private createEffect(
    kind: PresentationInstruction['effect'],
    position: Vector3,
    nowMs: number,
  ): void {
    const root = new TransformNode(`combat-cue-${this.emittedCues}`, this.scene);
    root.position.copyFrom(position);
    const meshes: AbstractMesh[] = [];
    const materials: StandardMaterial[] = [];
    if (kind === 'block-ring') {
      const material = emissiveMaterial(
        `block-cue-material-${this.emittedCues}`,
        new Color3(0.4, 0.9, 1),
        this.scene,
      );
      const ring = MeshBuilder.CreateTorus(
        `block-cue-${this.emittedCues}`,
        { diameter: 0.46, thickness: 0.035, tessellation: 20 },
        this.scene,
      );
      ring.parent = root;
      ring.rotation.x = Math.PI / 2;
      ring.material = material;
      meshes.push(ring);
      materials.push(material);
    } else {
      const material = emissiveMaterial(
        `hit-cue-material-${this.emittedCues}`,
        new Color3(1, 0.7, 0.22),
        this.scene,
      );
      const core = MeshBuilder.CreateSphere(
        `hit-cue-core-${this.emittedCues}`,
        { diameter: 0.13, segments: 8 },
        this.scene,
      );
      core.parent = root;
      core.material = material;
      meshes.push(core);
      for (let index = 0; index < 3; index += 1) {
        const ray = MeshBuilder.CreateBox(
          `hit-cue-ray-${this.emittedCues}-${index}`,
          { width: 0.44, height: 0.025, depth: 0.025 },
          this.scene,
        );
        ray.parent = root;
        ray.rotation.z = (Math.PI * index) / 3;
        ray.material = material;
        meshes.push(ray);
      }
      materials.push(material);
    }
    this.effects.add({
      root,
      meshes,
      materials,
      startedAtMs: nowMs,
      durationMs: this.profile.effectLifetimeMs,
    });
  }

  private clearEffects(): void {
    for (const effect of this.effects) {
      effect.root.dispose();
      for (const material of effect.materials) material.dispose();
    }
    this.effects.clear();
  }
}
