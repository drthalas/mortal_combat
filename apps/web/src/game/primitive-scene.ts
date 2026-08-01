import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera';
import { Engine } from '@babylonjs/core/Engines/engine';
import { WebGPUEngine } from '@babylonjs/core/Engines/webgpuEngine';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { Scene } from '@babylonjs/core/scene';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';

import type { RenderParticipant } from '../net/replica/client-replica.js';

export type GraphicsPath = 'webgpu' | 'webgl2';

export class PrimitiveScene {
  private constructor(
    private readonly engine: Engine | WebGPUEngine,
    private readonly scene: Scene,
    private readonly camera: FreeCamera,
    private readonly localParticipantId: string,
    private readonly stateProvider: () => Map<string, RenderParticipant>,
    private readonly meshes: Map<string, AbstractMesh>,
    public readonly graphicsPath: GraphicsPath,
  ) {}

  public static async create(
    canvas: HTMLCanvasElement,
    localParticipantId: string,
    stateProvider: () => Map<string, RenderParticipant>,
    arenaHalfWidth: number,
    arenaHalfDepth: number,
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

    const meshes = new Map<string, AbstractMesh>();
    const instance = new PrimitiveScene(
      engine,
      scene,
      camera,
      localParticipantId,
      stateProvider,
      meshes,
      graphicsPath,
    );
    engine.runRenderLoop(() => instance.render());
    window.addEventListener('resize', instance.resize);
    return instance;
  }

  public get fps(): number {
    return this.engine.getFps();
  }

  public movementBasis(): { forward: { x: number; z: number }; right: { x: number; z: number } } {
    const local = this.stateProvider().get(this.localParticipantId);
    const forward =
      local === undefined
        ? { x: Math.sin(this.camera.rotation.y), z: Math.cos(this.camera.rotation.y) }
        : { x: local.facing.x, z: local.facing.z };
    return { forward, right: { x: forward.z, z: -forward.x } };
  }

  public dispose(): void {
    window.removeEventListener('resize', this.resize);
    this.scene.dispose();
    this.engine.dispose();
  }

  private readonly resize = (): void => this.engine.resize();

  private render(): void {
    const participants = this.stateProvider();
    for (const [participantId, participant] of participants) {
      let mesh = this.meshes.get(participantId);
      if (mesh === undefined) {
        mesh = MeshBuilder.CreateCapsule(
          `participant-${participantId}`,
          { height: 2.1, radius: 0.48 },
          this.scene,
        );
        const material = new StandardMaterial(`material-${participantId}`, this.scene);
        material.diffuseColor =
          participant.avatar === 'amber' ? new Color3(1, 0.48, 0.08) : new Color3(0.05, 0.75, 1);
        material.emissiveColor =
          participant.connection === 'reconnecting'
            ? new Color3(0.25, 0.05, 0.05)
            : new Color3(0.015, 0.02, 0.025);
        mesh.material = material;
        this.meshes.set(participantId, mesh);
      }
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
      if (participant.action.type === 'attacking') {
        mesh.scaling.set(1.12, 0.94, 1.12);
      } else if (participant.action.type === 'blocking') {
        mesh.scaling.set(0.9, 1.05, 0.9);
      } else if (participant.action.type === 'guard_break') {
        mesh.scaling.set(1.08, 1.08, 1.08);
      } else if (participant.action.type === 'knocked_out') {
        mesh.scaling.set(1, 0.72, 1);
      } else {
        mesh.scaling.set(1, 1, 1);
      }
    }

    const local = participants.get(this.localParticipantId);
    if (local !== undefined) {
      const facing = new Vector3(local.facing.x, 0, local.facing.z).normalize();
      const target = new Vector3(local.position.x, 1.1, local.position.z);
      const desired = target.subtract(facing.scale(6)).add(new Vector3(0, 3.7, 0));
      this.camera.position = Vector3.Lerp(this.camera.position, desired, 0.12);
      this.camera.setTarget(target.add(facing.scale(1.2)));
    }
    this.scene.render();
  }
}
