import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { Color4 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Scene } from '@babylonjs/core/scene';
import type { FighterSelection } from '@mk/protocol';

import { FighterAnimationController } from './fighter-animation-controller.js';
import {
  BabylonFighterAssetAdapter,
  FighterAssetCache,
  applyRosterPalette,
  type BabylonFighterInstance,
} from './fighter-asset-loader.js';
import { loadRosterFighterManifest, type FighterAssetManifest } from './fighter-definition.js';
import { createFighterSilhouette, type FighterSilhouetteInstance } from './fighter-silhouette.js';
import { fighterDefinition, loadRosterManifest, type RosterManifest } from './roster-definition.js';

export type CharacterPreviewStatus = 'loading' | 'ready' | 'fallback';

interface PreviewInstance {
  readonly anchor: TransformNode;
  readonly fighter: BabylonFighterInstance;
  readonly silhouette: FighterSilhouetteInstance;
  readonly controller: FighterAnimationController;
}

export class CharacterPreviewScene {
  private readonly scene: Scene;
  private readonly camera: ArcRotateCamera;
  private manifest: FighterAssetManifest | undefined;
  private roster: RosterManifest | undefined;
  private cache:
    | FighterAssetCache<
        Awaited<ReturnType<BabylonFighterAssetAdapter['load']>>,
        BabylonFighterInstance
      >
    | undefined;
  private instance: PreviewInstance | undefined;
  private requestVersion = 0;
  private disposed = false;
  private _status: CharacterPreviewStatus = 'loading';

  public constructor(private readonly engine: Engine) {
    this.scene = new Scene(engine);
    this.scene.clearColor = new Color4(0.025, 0.035, 0.055, 0);
    this.camera = new ArcRotateCamera(
      'character-preview-camera',
      Math.PI,
      Math.PI / 2.2,
      4.2,
      new Vector3(0, 1.05, 0),
      this.scene,
    );
    this.camera.inputs.clear();
    this.camera.minZ = 0.1;
    new HemisphericLight(
      'character-preview-light',
      new Vector3(0.25, 1, -0.2),
      this.scene,
    ).intensity = 1.15;
    this.engine.runRenderLoop(() => {
      if (this.disposed) return;
      if (this.instance !== undefined) this.instance.anchor.rotation.y += 0.0025;
      this.instance?.controller.update(Math.min(this.engine.getDeltaTime() / 1_000, 0.1));
      this.scene.render();
    });
  }

  public static async create(canvas: HTMLCanvasElement): Promise<CharacterPreviewScene> {
    const engine = new Engine(canvas, true, {
      preserveDrawingBuffer: false,
      stencil: false,
      disableWebGL2Support: false,
    });
    if (engine.webGLVersion < 2) {
      engine.dispose();
      throw new Error('Character preview requires WebGL2');
    }
    const preview = new CharacterPreviewScene(engine);
    await preview.initialize();
    return preview;
  }

  public get status(): CharacterPreviewStatus {
    return this._status;
  }

  public resize(): void {
    this.engine.resize();
  }

  public async show(selection: FighterSelection): Promise<CharacterPreviewStatus> {
    const version = ++this.requestVersion;
    this._status = 'loading';
    const manifest = this.manifest;
    const roster = this.roster;
    const cache = this.cache;
    if (manifest === undefined || roster === undefined || cache === undefined) {
      this._status = 'fallback';
      return this._status;
    }
    const result = await cache.instantiate(manifest.glb.url, 'amber');
    if (this.disposed || version !== this.requestVersion) {
      if (result.status === 'ready') cache.release(result.instance);
      return this._status;
    }
    this.disposeInstance();
    if (result.status === 'fallback') {
      this._status = 'fallback';
      return this._status;
    }
    try {
      const definition = fighterDefinition(roster, selection.fighterId);
      const palette = definition.palettes[selection.paletteId];
      applyRosterPalette(result.instance, palette);
      const anchor = new TransformNode(`preview-${selection.fighterId}`, this.scene);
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
      controller.apply({
        velocity: { x: 0, z: 0 },
        facing: { x: 0, z: 1 },
        angularVelocity: 0,
        action: { type: 'idle' },
        serverTick: 0,
      });
      this.instance = { anchor, fighter: result.instance, silhouette, controller };
      this._status = 'ready';
    } catch {
      cache.release(result.instance);
      this._status = 'fallback';
    }
    return this._status;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.requestVersion += 1;
    this.disposeInstance();
    this.cache?.dispose();
    this.scene.dispose();
    this.engine.dispose();
  }

  private async initialize(): Promise<void> {
    try {
      const [manifest, roster] = await Promise.all([
        loadRosterFighterManifest(),
        loadRosterManifest(),
      ]);
      if (this.disposed) return;
      this.manifest = manifest;
      this.roster = roster;
      this.cache = new FighterAssetCache(new BabylonFighterAssetAdapter(this.scene, manifest));
    } catch {
      this._status = 'fallback';
    }
  }

  private disposeInstance(): void {
    const instance = this.instance;
    if (instance === undefined) return;
    instance.controller.dispose();
    instance.silhouette.dispose();
    this.cache?.release(instance.fighter);
    instance.anchor.dispose();
    this.instance = undefined;
  }
}
