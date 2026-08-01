import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { WebGPUEngine } from '@babylonjs/core/Engines/webgpuEngine';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Scene } from '@babylonjs/core/scene';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';

import type { RenderParticipant } from '../net/replica/client-replica.js';
import { FighterAnimationController } from './fighter-animation-controller.js';
import {
  BabylonFighterAssetAdapter,
  FighterAssetCache,
  type BabylonFighterInstance,
} from './fighter-asset-loader.js';
import {
  loadRosterFighterManifest,
  type FighterAssetManifest,
  type FighterSemantic,
} from './fighter-definition.js';
import {
  FighterPresentationSystem,
  type FighterPresentationTelemetry,
} from './fighter-presentation.js';

export type GraphicsPath = 'webgpu' | 'webgl2';

export interface FighterAssetTelemetry {
  readonly assetId: 'kestrel-vale';
  readonly assetVersion?: string;
  readonly status: 'loading' | 'ready' | 'fallback';
  readonly loadCount: number;
  readonly fetchCount: number;
  readonly transferredBytes: number;
  readonly instanceCount: number;
  readonly activeClips: Readonly<Record<string, FighterSemantic>>;
  readonly glbBytes?: number;
  readonly readyMs?: number;
  readonly renderer: string;
  readonly presentation?: FighterPresentationTelemetry;
  readonly error?: string;
}

interface FighterPresentation {
  readonly anchor: TransformNode;
  readonly instance: BabylonFighterInstance;
  readonly controller: FighterAnimationController;
}

export class PrimitiveScene {
  private manifest: FighterAssetManifest | undefined;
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
  private cameraBasePosition: Vector3;
  private cameraShakeEnabled: boolean;
  private lastFrameAt = performance.now();
  private disposed = false;

  private constructor(
    private readonly engine: Engine | WebGPUEngine,
    private readonly scene: Scene,
    private readonly camera: FreeCamera,
    private readonly localParticipantId: string,
    private readonly stateProvider: () => Map<string, RenderParticipant>,
    private readonly fallbackMeshes: Map<string, AbstractMesh>,
    public readonly graphicsPath: GraphicsPath,
    cameraShakeEnabled: boolean,
  ) {
    this.cameraBasePosition = camera.position.clone();
    this.cameraShakeEnabled = cameraShakeEnabled;
  }

  public static async create(
    canvas: HTMLCanvasElement,
    localParticipantId: string,
    stateProvider: () => Map<string, RenderParticipant>,
    arenaHalfWidth: number,
    arenaHalfDepth: number,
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
    camera.minZ = 0.1;
    camera.fov = 0.82;
    new HemisphericLight('hemispheric', new Vector3(0.2, 1, 0.1), scene).intensity = 0.9;

    const ground = MeshBuilder.CreateGround(
      'arena-floor',
      { width: arenaHalfWidth * 2, height: arenaHalfDepth * 2 },
      scene,
    );
    const groundMaterial = new StandardMaterial('floor-material', scene);
    groundMaterial.diffuseColor = new Color3(0.09, 0.13, 0.18);
    groundMaterial.specularColor = new Color3(0.04, 0.04, 0.04);
    ground.material = groundMaterial;

    const boundaryMaterial = new StandardMaterial('boundary-material', scene);
    boundaryMaterial.emissiveColor = new Color3(0.25, 0.32, 0.4);
    for (const [name, width, depth, x, z] of [
      ['north', arenaHalfWidth * 2 + 0.3, 0.12, 0, arenaHalfDepth],
      ['south', arenaHalfWidth * 2 + 0.3, 0.12, 0, -arenaHalfDepth],
      ['east', 0.12, arenaHalfDepth * 2 + 0.3, arenaHalfWidth, 0],
      ['west', 0.12, arenaHalfDepth * 2 + 0.3, -arenaHalfWidth, 0],
    ] as const) {
      const rail = MeshBuilder.CreateBox(name, { width, depth, height: 0.08 }, scene);
      rail.position.set(x, 0.04, z);
      rail.material = boundaryMaterial;
    }

    const instance = new PrimitiveScene(
      engine,
      scene,
      camera,
      localParticipantId,
      stateProvider,
      new Map(),
      graphicsPath,
      cameraShakeEnabled,
    );
    void instance.initializeFighterAssets();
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
      ...(this.presentation === undefined ? {} : { presentation: this.presentation.telemetry }),
      ...(this.manifest === undefined
        ? {}
        : { assetVersion: this.manifest.assetVersion, glbBytes: this.manifest.glb.bytes }),
      ...(this.assetReadyMs === undefined ? {} : { readyMs: this.assetReadyMs }),
      ...(this.assetError === undefined ? {} : { error: this.assetError }),
    };
  }

  public movementBasis(): { forward: { x: number; z: number }; right: { x: number; z: number } } {
    const local = this.stateProvider().get(this.localParticipantId);
    const forward =
      local === undefined
        ? { x: Math.sin(this.camera.rotation.y), z: Math.cos(this.camera.rotation.y) }
        : { x: local.facing.x, z: local.facing.z };
    return { forward, right: { x: forward.z, z: -forward.x } };
  }

  public setCameraShakeEnabled(enabled: boolean): void {
    this.cameraShakeEnabled = enabled;
    this.presentation?.setCameraShakeEnabled(enabled);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    window.removeEventListener('resize', this.resize);
    for (const [participantId, fighter] of this.fighters) {
      this.presentation?.removeParticipant(participantId);
      fighter.controller.dispose();
      this.assetCache?.release(fighter.instance);
      fighter.anchor.dispose();
    }
    this.fighters.clear();
    this.presentation?.dispose();
    this.assetCache?.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }

  private readonly resize = (): void => this.engine.resize();

  private async initializeFighterAssets(): Promise<void> {
    try {
      const manifest = await loadRosterFighterManifest();
      if (this.disposed) return;
      this.manifest = manifest;
      this.presentation = new FighterPresentationSystem(
        this.scene,
        manifest.presentation,
        this.cameraShakeEnabled,
      );
      this.assetCache = new FighterAssetCache(new BabylonFighterAssetAdapter(this.scene, manifest));
    } catch {
      this.assetStatus = 'fallback';
      this.assetError = 'Fighter manifest could not be loaded; capsule fallback is active.';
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
    material.diffuseColor =
      participant.avatar === 'amber' ? new Color3(1, 0.48, 0.08) : new Color3(0.05, 0.75, 1);
    mesh.material = material;
    this.fallbackMeshes.set(participant.participantId, mesh);
    return mesh;
  }

  private ensureFighter(participant: RenderParticipant): void {
    const cache = this.assetCache;
    const manifest = this.manifest;
    if (
      cache === undefined ||
      manifest === undefined ||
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
        const anchor = new TransformNode(`fighter-${participant.participantId}`, this.scene);
        for (const root of result.instance.entries.rootNodes) root.parent = anchor;
        const controller = new FighterAnimationController(
          result.instance.entries.animationGroups,
          manifest.clips,
        );
        this.fighters.set(participant.participantId, {
          anchor,
          instance: result.instance,
          controller,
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
        this.assetCache?.release(fighter.instance);
        fighter.anchor.dispose();
        this.fighters.delete(participantId);
      }
    }
  }

  private render(): void {
    const now = performance.now();
    const deltaSeconds = Math.max(0, Math.min((now - this.lastFrameAt) / 1_000, 0.1));
    this.lastFrameAt = now;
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
        this.presentation?.processCue(participant, participants, fighter.controller, now);
        fighter.controller.update(deltaSeconds, now);
      }
    }

    this.presentation?.update(now);

    const local = participants.get(this.localParticipantId);
    if (local !== undefined) {
      const facing = new Vector3(local.facing.x, 0, local.facing.z).normalize();
      const target = new Vector3(local.position.x, 1.1, local.position.z);
      const desired = target.subtract(facing.scale(6)).add(new Vector3(0, 3.7, 0));
      this.cameraBasePosition = Vector3.Lerp(this.cameraBasePosition, desired, 0.12);
      this.camera.position.copyFrom(
        this.cameraBasePosition.add(this.presentation?.cameraOffset(now) ?? Vector3.Zero()),
      );
      this.camera.setTarget(target.add(facing.scale(1.2)));
    }
    this.scene.render();
  }
}
