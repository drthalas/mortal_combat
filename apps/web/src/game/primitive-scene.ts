import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { WebGPUEngine } from '@babylonjs/core/Engines/webgpuEngine';
import { Ray } from '@babylonjs/core/Culling/ray';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Scene } from '@babylonjs/core/scene';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import type { CombatEvent, MatchSnapshot, ParticipantSnapshot } from '@mk/protocol';

import type { AudioEngine, AudioEngineTelemetry } from '../audio/audio-engine.js';
import {
  defaultAudioSettings,
  type AudioCueId,
  type AudioSettings,
} from '../audio/audio-definition.js';
import {
  resolveCameraObstructionDistance,
  SmoothedCameraController,
  type CameraConfig,
} from '../input/camera-controller.js';
import type { RenderParticipant } from '../net/replica/client-replica.js';
import {
  buildBrokenMeridianArena,
  type ArenaInstance,
  type ArenaTelemetry,
} from './arena-builder.js';
import { fallbackArenaDefinition, loadArenaDefinition } from './arena-definition.js';
import { FighterAnimationController } from './fighter-animation-controller.js';
import {
  BabylonFighterAssetAdapter,
  FighterAssetCache,
  applyRosterPalette,
  type BabylonFighterInstance,
} from './fighter-asset-loader.js';
import {
  ROSTER_FIGHTER_MANIFEST_URL,
  loadRosterFighterManifest,
  type FighterAssetManifest,
  type FighterSemantic,
} from './fighter-definition.js';
import { createFighterSilhouette, type FighterSilhouetteInstance } from './fighter-silhouette.js';
import {
  FighterPresentationSystem,
  type FighterPresentationTelemetry,
} from './fighter-presentation.js';
import {
  loadPresentationDefinition,
  type PresentationDefinition,
} from './presentation-definition.js';
import { mapCombatEvent, mapMatchPhase } from './presentation-event-map.js';
import {
  FramePerformanceTracker,
  type FramePerformanceTelemetry,
} from './performance-telemetry.js';
import { fighterDefinition, loadRosterManifest, type RosterManifest } from './roster-definition.js';

export type GraphicsPath = 'webgpu' | 'webgl2';

export interface AuthoritativePresentationFrame {
  readonly matchId: string;
  readonly match: MatchSnapshot;
  readonly serverTick: number;
  readonly tickRate: number;
  readonly events: readonly CombatEvent[];
  readonly participants: ReadonlyMap<string, ParticipantSnapshot>;
}

export interface FighterAssetTelemetry {
  readonly assetId: 'kestrel-vale';
  readonly assetVersion?: string;
  readonly rosterVersion?: string;
  readonly status: 'loading' | 'ready' | 'fallback';
  readonly loadCount: number;
  readonly fetchCount: number;
  readonly transferredBytes: number;
  readonly instanceCount: number;
  readonly activeClips: Readonly<Record<string, FighterSemantic>>;
  readonly glbBytes?: number;
  readonly readyMs?: number;
  readonly renderer: string;
  readonly arena: ArenaTelemetry;
  readonly presentation?: FighterPresentationTelemetry;
  readonly audio?: AudioEngineTelemetry;
  readonly performance: FramePerformanceTelemetry;
  readonly error?: string;
}

interface FighterPresentation {
  readonly anchor: TransformNode;
  readonly instance: BabylonFighterInstance;
  readonly controller: FighterAnimationController;
  readonly silhouette: FighterSilhouetteInstance;
}

export class PrimitiveScene {
  private manifest: FighterAssetManifest | undefined;
  private rosterManifest: RosterManifest | undefined;
  private assetCache:
    | FighterAssetCache<
        Awaited<ReturnType<BabylonFighterAssetAdapter['load']>>,
        BabylonFighterInstance
      >
    | undefined;
  private readonly fighters = new Map<string, FighterPresentation>();
  private readonly pendingFighters = new Set<string>();
  private readonly failedFighters = new Set<string>();
  private assetStatus: FighterAssetTelemetry['status'] = 'loading';
  private assetError: string | undefined;
  private assetReadyMs: number | undefined;
  private readonly assetLoadStartedAt = performance.now();
  private presentation: FighterPresentationSystem | undefined;
  private presentationDefinition: PresentationDefinition | undefined;
  private audioSettings: AudioSettings = defaultAudioSettings;
  private audioUnlockRequested = false;
  private attachedAudio: AudioEngine | undefined;
  private readonly observedPresentationIdentities = new Set<string>();
  private cameraBasePosition: Vector3;
  private readonly cameraController: SmoothedCameraController;
  private cameraDistance: number;
  private cameraShakeEnabled: boolean;
  private lastFrameAt = performance.now();
  private readonly performanceTracker = new FramePerformanceTracker();
  private disposed = false;

  private constructor(
    private readonly engine: Engine | WebGPUEngine,
    private readonly scene: Scene,
    private readonly camera: FreeCamera,
    private readonly localParticipantId: string,
    private readonly stateProvider: () => Map<string, RenderParticipant>,
    private readonly presentationFrameProvider: () => AuthoritativePresentationFrame,
    private readonly audioProvider: () => AudioEngine | undefined,
    private readonly fallbackMeshes: Map<string, AbstractMesh>,
    private readonly arena: ArenaInstance,
    public readonly graphicsPath: GraphicsPath,
    private readonly cameraConfig: CameraConfig,
    initialCameraYaw: number,
    cameraShakeEnabled: boolean,
  ) {
    this.cameraBasePosition = camera.position.clone();
    this.cameraController = new SmoothedCameraController(cameraConfig, {
      yaw: initialCameraYaw,
      pitch: 0,
    });
    this.cameraDistance = cameraConfig.boomDistance;
    this.cameraShakeEnabled = cameraShakeEnabled;
  }

  public static async create(
    canvas: HTMLCanvasElement,
    localParticipantId: string,
    stateProvider: () => Map<string, RenderParticipant>,
    presentationFrameProvider: () => AuthoritativePresentationFrame,
    audioProvider: () => AudioEngine | undefined,
    arenaHalfWidth: number,
    arenaHalfDepth: number,
    cameraConfig: CameraConfig,
    initialCameraFacing: { readonly x: number; readonly z: number },
    cameraShakeEnabled = true,
  ): Promise<PrimitiveScene> {
    let engine: Engine | WebGPUEngine;
    let graphicsPath: GraphicsPath;
    if ('gpu' in navigator && (await WebGPUEngine.IsSupportedAsync)) {
      const webGpu = new WebGPUEngine(canvas, { antialias: true, adaptToDeviceRatio: true });
      await webGpu.initAsync();
      engine = webGpu;
      graphicsPath = 'webgpu';
    } else {
      const webGl = new Engine(canvas, true, {
        preserveDrawingBuffer: false,
        stencil: true,
        disableWebGL2Support: false,
      });
      if (webGl.webGLVersion < 2) {
        webGl.dispose();
        throw new Error('Для запуска требуется WebGPU или WebGL2.');
      }
      engine = webGl;
      graphicsPath = 'webgl2';
    }

    const scene = new Scene(engine);
    scene.clearColor.set(0.025, 0.04, 0.065, 1);
    const camera = new FreeCamera('camera', new Vector3(0, 5, -7), scene);
    // MK-006C owns all mouse-look input. Keep Babylon's built-in camera inputs detached.
    camera.inputs.clear();
    camera.minZ = 0.1;
    camera.fov = 0.82;
    const expectedBounds = { halfWidth: arenaHalfWidth, halfDepth: arenaHalfDepth };
    let arena: ArenaInstance;
    try {
      const definition = await loadArenaDefinition(expectedBounds);
      arena = buildBrokenMeridianArena(scene, definition);
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'Arena manifest unavailable';
      arena = buildBrokenMeridianArena(
        scene,
        fallbackArenaDefinition(expectedBounds),
        'fallback',
        reason,
      );
    }

    const instance = new PrimitiveScene(
      engine,
      scene,
      camera,
      localParticipantId,
      stateProvider,
      presentationFrameProvider,
      audioProvider,
      new Map(),
      arena,
      graphicsPath,
      cameraConfig,
      Math.atan2(initialCameraFacing.x, initialCameraFacing.z),
      cameraShakeEnabled,
    );
    void instance.initializeFighterAssets();
    void instance.initializeMvpPresentation();
    engine.runRenderLoop(() => instance.render());
    window.addEventListener('resize', instance.resize);
    return instance;
  }

  public get fps(): number {
    return this.engine.getFps();
  }

  public get assetTelemetry(): FighterAssetTelemetry {
    const activeClips = Object.fromEntries(
      [...this.fighters].flatMap(([participantId, fighter]) =>
        fighter.controller.activeSemantic === undefined
          ? []
          : [[participantId, fighter.controller.activeSemantic]],
      ),
    );
    const resourceEntries =
      this.manifest === undefined
        ? []
        : performance.getEntriesByName(
            new URL(this.manifest.glb.url, window.location.href).href,
            'resource',
          );
    const transferredBytes = resourceEntries.reduce(
      (total, entry) =>
        total +
        (entry instanceof PerformanceResourceTiming
          ? entry.transferSize || entry.encodedBodySize
          : 0),
      0,
    );
    return {
      assetId: 'kestrel-vale',
      status: this.assetStatus,
      loadCount: this.assetCache?.loadCount ?? 0,
      fetchCount: resourceEntries.length,
      transferredBytes,
      instanceCount: this.fighters.size,
      activeClips,
      renderer: this.graphicsPath === 'webgpu' ? 'Babylon WebGPU' : 'Babylon WebGL2',
      arena: this.arena.telemetry,
      ...(this.presentation === undefined ? {} : { presentation: this.presentation.telemetry }),
      ...(this.audioProvider() === undefined ? {} : { audio: this.audioProvider()!.telemetry }),
      performance: this.performanceTracker.telemetry,
      ...(this.manifest === undefined
        ? {}
        : { assetVersion: this.manifest.assetVersion, glbBytes: this.manifest.glb.bytes }),
      ...(this.rosterManifest === undefined
        ? {}
        : { rosterVersion: this.rosterManifest.rosterVersion }),
      ...(this.assetReadyMs === undefined ? {} : { readyMs: this.assetReadyMs }),
      ...(this.assetError === undefined ? {} : { error: this.assetError }),
    };
  }

  public movementBasis(): { forward: { x: number; z: number }; right: { x: number; z: number } } {
    return this.cameraController.basis;
  }

  public addCameraPointerDelta(deltaX: number, deltaY: number, sensitivity: number): void {
    this.cameraController.addPointerDelta(deltaX, deltaY, sensitivity);
  }

  public get cameraTelemetry(): { readonly yaw: number; readonly pitch: number } {
    const { yaw, pitch } = this.cameraController.state;
    return { yaw, pitch };
  }

  public stopCameraMotion(): void {
    this.cameraController.stop();
  }

  public setCameraShakeEnabled(enabled: boolean): void {
    this.cameraShakeEnabled = enabled;
    this.presentation?.setCameraShakeEnabled(enabled);
  }

  public setAudioSettings(settings: AudioSettings): void {
    this.audioSettings = settings;
    this.audioProvider()?.setSettings(settings);
  }

  public async unlockAudio(): Promise<boolean> {
    this.audioUnlockRequested = true;
    const audio = this.audioProvider();
    const unlocked = (await audio?.unlock()) ?? false;
    if (unlocked && audio !== undefined) {
      if (audio.telemetry.ambientState === 'paused') {
        audio.resumeAmbient('arena-user-gesture-resume');
      } else {
        audio.startAmbient('arena-user-gesture-start');
      }
    }
    return unlocked;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.audioProvider()?.stopAll('scene-dispose');
    this.attachedAudio = undefined;
    window.removeEventListener('resize', this.resize);
    for (const [participantId, fighter] of this.fighters) {
      this.presentation?.removeParticipant(participantId);
      fighter.controller.dispose();
      fighter.silhouette.dispose();
      this.assetCache?.release(fighter.instance);
      fighter.anchor.dispose();
    }
    this.fighters.clear();
    this.presentation?.dispose();
    this.assetCache?.dispose();
    this.arena.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }

  private readonly resize = (): void => this.engine.resize();

  private async initializeFighterAssets(): Promise<void> {
    try {
      const [manifest, rosterManifest] = await Promise.all([
        loadRosterFighterManifest(),
        loadRosterManifest(),
      ]);
      if (this.disposed) return;
      if (
        rosterManifest.baseAsset.manifestUrl !== ROSTER_FIGHTER_MANIFEST_URL ||
        rosterManifest.baseAsset.glbUrl !== manifest.glb.url ||
        rosterManifest.baseAsset.sha256 !== manifest.glb.sha256
      ) {
        throw new Error('Roster/base asset mismatch');
      }
      this.manifest = manifest;
      this.rosterManifest = rosterManifest;
      this.configurePresentation();
      this.assetCache = new FighterAssetCache(new BabylonFighterAssetAdapter(this.scene, manifest));
    } catch {
      this.assetStatus = 'fallback';
      this.assetError = 'Fighter manifest could not be loaded; capsule fallback is active.';
    }
  }

  private async initializeMvpPresentation(): Promise<void> {
    try {
      const definition = await loadPresentationDefinition();
      if (this.disposed) return;
      this.presentationDefinition = definition;
      this.configurePresentation();
    } catch {
      // The accepted compact hit/block presentation remains available as a coherent fallback.
    }
  }

  private configurePresentation(): void {
    if (this.manifest === undefined) return;
    this.presentation?.dispose();
    this.presentation = new FighterPresentationSystem(
      this.scene,
      this.manifest.presentation,
      this.cameraShakeEnabled,
      this.presentationDefinition,
      (cueId, identity) => {
        if (
          (identity.role === 'victory' || identity.role === 'defeat') &&
          identity.subjectParticipantId !== this.localParticipantId
        ) {
          return;
        }
        this.audioProvider()?.play(cueId as AudioCueId, identity.key);
      },
    );
    const participants = this.stateProvider();
    for (const [participantId, fighter] of this.fighters) {
      const participant = participants.get(participantId);
      if (participant !== undefined) {
        this.presentation.registerMarker(
          participantId,
          participant.avatar,
          fighter.instance.marker,
          fighter.anchor,
        );
      }
    }
  }

  private createFallback(participant: RenderParticipant): AbstractMesh {
    const fallback = this.manifest?.fallback ?? {
      type: 'capsule' as const,
      heightMeters: 2.1,
      radiusMeters: 0.48,
    };
    const mesh = MeshBuilder.CreateCapsule(
      `participant-${participant.participantId}`,
      { height: fallback.heightMeters, radius: fallback.radiusMeters },
      this.scene,
    );
    const material = new StandardMaterial(`material-${participant.participantId}`, this.scene);
    const rosterDefinition =
      this.rosterManifest === undefined
        ? undefined
        : fighterDefinition(this.rosterManifest, participant.fighterId);
    const palette = rosterDefinition?.palettes[participant.paletteId];
    material.diffuseColor =
      palette === undefined
        ? participant.avatar === 'amber'
          ? new Color3(1, 0.48, 0.08)
          : new Color3(0.05, 0.75, 1)
        : new Color3(...palette.secondary);
    mesh.material = material;
    this.fallbackMeshes.set(participant.participantId, mesh);
    return mesh;
  }

  private ensureFighter(participant: RenderParticipant): void {
    const cache = this.assetCache;
    const manifest = this.manifest;
    const rosterManifest = this.rosterManifest;
    if (
      cache === undefined ||
      manifest === undefined ||
      rosterManifest === undefined ||
      this.fighters.has(participant.participantId) ||
      this.pendingFighters.has(participant.participantId) ||
      this.failedFighters.has(participant.participantId)
    ) {
      return;
    }
    this.pendingFighters.add(participant.participantId);
    void cache.instantiate(manifest.glb.url, participant.avatar).then((result) => {
      this.pendingFighters.delete(participant.participantId);
      if (result.status === 'fallback') {
        if (result.error.kind !== 'disposed') {
          this.failedFighters.add(participant.participantId);
          this.assetStatus = 'fallback';
          this.assetError = `${result.error.message} Capsule fallback is active.`;
        }
        return;
      }
      if (this.disposed || !this.stateProvider().has(participant.participantId)) {
        cache.release(result.instance);
        return;
      }
      try {
        const definition = fighterDefinition(rosterManifest, participant.fighterId);
        const palette = definition.palettes[participant.paletteId];
        applyRosterPalette(result.instance, palette);
        const anchor = new TransformNode(`fighter-${participant.participantId}`, this.scene);
        anchor.scaling.set(
          definition.proportions.width,
          definition.proportions.height,
          definition.proportions.depth,
        );
        for (const root of result.instance.entries.rootNodes) root.parent = anchor;
        const silhouette = createFighterSilhouette(this.scene, anchor, definition, palette);
        const controller = new FighterAnimationController(
          result.instance.entries.animationGroups,
          manifest.clips,
        );
        this.fighters.set(participant.participantId, {
          anchor,
          instance: result.instance,
          controller,
          silhouette,
        });
        this.presentation?.registerMarker(
          participant.participantId,
          participant.avatar,
          result.instance.marker,
          anchor,
        );
        this.fallbackMeshes.get(participant.participantId)?.setEnabled(false);
        this.assetStatus = 'ready';
        this.assetError = undefined;
        this.assetReadyMs ??= performance.now() - this.assetLoadStartedAt;
      } catch {
        cache.release(result.instance);
        this.failedFighters.add(participant.participantId);
        this.assetStatus = 'fallback';
        this.assetError = 'Fighter animation inventory is invalid; capsule fallback is active.';
      }
    });
  }

  private removeAbsentParticipants(participants: ReadonlyMap<string, RenderParticipant>): void {
    for (const [participantId, mesh] of this.fallbackMeshes) {
      if (participants.has(participantId)) continue;
      mesh.dispose();
      this.fallbackMeshes.delete(participantId);
      this.failedFighters.delete(participantId);
      this.presentation?.removeParticipant(participantId);
      const fighter = this.fighters.get(participantId);
      if (fighter !== undefined) {
        fighter.controller.dispose();
        fighter.silhouette.dispose();
        this.assetCache?.release(fighter.instance);
        fighter.anchor.dispose();
        this.fighters.delete(participantId);
      }
    }
  }

  private render(): void {
    const now = performance.now();
    this.syncAudioEngine();
    this.performanceTracker.recordFrame(now);
    const deltaSeconds = Math.max(0, Math.min((now - this.lastFrameAt) / 1_000, 0.1));
    this.lastFrameAt = now;
    this.cameraController.step(deltaSeconds);
    const participants = this.stateProvider();
    this.removeAbsentParticipants(participants);
    for (const [participantId, participant] of participants) {
      const mesh = this.fallbackMeshes.get(participantId) ?? this.createFallback(participant);
      mesh.position.set(participant.position.x, 1.05, participant.position.z);
      mesh.rotation.y = Math.atan2(participant.facing.x, participant.facing.z);
      mesh.rotation.z = participant.action.type === 'knocked_out' ? 1.18 : 0;
      const material = mesh.material;
      if (material instanceof StandardMaterial) {
        material.emissiveColor =
          participant.connection === 'reconnecting'
            ? new Color3(0.45, 0.04, 0.03)
            : participant.action.type === 'attacking'
              ? participant.avatar === 'amber'
                ? new Color3(0.45, 0.12, 0.01)
                : new Color3(0.01, 0.25, 0.42)
              : participant.action.type === 'blocking'
                ? new Color3(0.02, 0.22, 0.3)
                : participant.action.type === 'guard_break'
                  ? new Color3(0.5, 0.04, 0.02)
                  : new Color3(0.015, 0.02, 0.025);
      }
      this.ensureFighter(participant);
      const fighter = this.fighters.get(participantId);
      if (fighter !== undefined) {
        fighter.anchor.position.set(participant.position.x, 0, participant.position.z);
        fighter.anchor.rotation.y = Math.atan2(participant.facing.x, participant.facing.z);
        fighter.controller.apply(participant);
        fighter.controller.update(deltaSeconds, now);
      }
    }

    this.processAuthoritativePresentation(participants, now);

    this.presentation?.update(now);

    const local = participants.get(this.localParticipantId);
    if (local !== undefined) {
      const cameraState = this.cameraController.state;
      const basis = this.cameraController.basis;
      const forward = new Vector3(basis.forward.x, 0, basis.forward.z);
      const right = new Vector3(basis.right.x, 0, basis.right.z);
      const target = new Vector3(
        local.position.x,
        this.cameraConfig.targetHeight,
        local.position.z,
      );
      const lookTarget = target.add(forward.scale(this.cameraConfig.lookAhead));
      const orbitDirection = forward
        .scale(-Math.cos(cameraState.pitch))
        .add(new Vector3(0, Math.sin(cameraState.pitch), 0))
        .normalize();
      const fullOffset = orbitDirection
        .scale(this.cameraConfig.boomDistance)
        .add(new Vector3(0, this.cameraConfig.verticalOffset, 0))
        .add(right.scale(this.cameraConfig.shoulderOffset));
      const fullDistance = fullOffset.length();
      const pick = this.scene.pickWithRay(
        new Ray(target, fullOffset.normalizeToNew(), fullDistance),
        (mesh) => mesh.metadata?.cameraObstruction === true,
        false,
      );
      const unobstructedDistance = resolveCameraObstructionDistance({
        desiredDistance: fullDistance,
        hitDistance: pick?.hit === true ? pick.distance : undefined,
        minimumDistance: this.cameraConfig.minimumObstructionDistance,
        padding: this.cameraConfig.obstructionPadding,
      });
      if (unobstructedDistance < this.cameraDistance) {
        this.cameraDistance = unobstructedDistance;
      } else {
        this.cameraDistance = Math.min(
          unobstructedDistance,
          this.cameraDistance + this.cameraConfig.obstructionRestoreSpeed * deltaSeconds,
        );
      }
      const desired = target.add(fullOffset.normalizeToNew().scale(this.cameraDistance));
      this.cameraBasePosition = Vector3.Lerp(
        this.cameraBasePosition,
        desired,
        1 - Math.exp(-10 * deltaSeconds),
      );
      this.camera.position.copyFrom(
        this.cameraBasePosition.add(this.presentation?.cameraOffset(now) ?? Vector3.Zero()),
      );
      this.camera.setTarget(lookTarget);
    }
    this.scene.render();
  }

  private processAuthoritativePresentation(
    participants: ReadonlyMap<string, RenderParticipant>,
    nowMs: number,
  ): void {
    const presentation = this.presentation;
    if (presentation === undefined || this.presentationDefinition === undefined) return;
    const frame = this.presentationFrameProvider();
    const fighters = new Map(
      [...frame.participants].map(([participantId, participant]) => [
        participantId,
        participant.fighterId,
      ]),
    );
    const controllers = new Map(
      [...this.fighters].map(([participantId, fighter]) => [participantId, fighter.controller]),
    );
    const identities = [
      ...frame.events.flatMap((event) => {
        const identity = mapCombatEvent(frame.matchId, event, fighters);
        return identity === undefined ? [] : [identity];
      }),
      ...mapMatchPhase(frame.matchId, frame.match, frame.serverTick, frame.tickRate, [
        ...frame.participants.keys(),
      ]),
    ];
    for (const identity of identities) {
      if (this.observedPresentationIdentities.has(identity.key)) continue;
      this.observedPresentationIdentities.add(identity.key);
      presentation.processIdentity(identity, participants, controllers, nowMs);
    }
    if (frame.match.phase === 'fighting') {
      for (const [participantId, participant] of frame.participants) {
        const speed = Math.hypot(participant.velocity.x, participant.velocity.z);
        if (speed < 0.5) continue;
        const cadenceTicks = Math.max(
          12,
          Math.round(frame.tickRate * (0.5 - Math.min(speed, 7) * 0.025)),
        );
        const stepBucket = Math.floor(frame.serverTick / cadenceTicks);
        const identity = `${frame.matchId}:footstep:${participantId}:${stepBucket}`;
        if (this.observedPresentationIdentities.has(identity)) continue;
        this.observedPresentationIdentities.add(identity);
        this.audioProvider()?.play('locomotion.footstep', identity);
      }
    }
  }

  private syncAudioEngine(): void {
    const audio = this.audioProvider();
    if (audio === undefined || audio === this.attachedAudio) return;
    this.attachedAudio = audio;
    audio.setSettings(this.audioSettings);
    if (this.audioUnlockRequested) void this.unlockAudio();
    this.configurePresentation();
  }
}
