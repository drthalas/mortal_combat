import type { Material } from '@babylonjs/core/Materials/material';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import type { Light } from '@babylonjs/core/Lights/light';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import type { Scene } from '@babylonjs/core/scene';

import type { ArenaDefinition } from './arena-definition.js';

export interface ArenaTelemetry {
  readonly arenaId: 'broken-meridian';
  readonly version: string;
  readonly status: 'ready' | 'fallback';
  readonly meshCount: number;
  readonly materialCount: number;
  readonly approximateDrawCalls: number;
  readonly approximateTriangles: number;
  readonly estimatedGpuBytes: number;
  readonly boundaryMismatchCount: 0;
  readonly decorativeCollisionCount: 0;
  readonly fallbackReason?: string;
}

export interface ArenaInstance {
  readonly root: TransformNode;
  readonly telemetry: ArenaTelemetry;
  dispose(): void;
}

function material(
  scene: Scene,
  name: string,
  diffuse: Color3,
  emissive: Color3 = Color3.Black(),
  alpha = 1,
): StandardMaterial {
  const result = new StandardMaterial(name, scene);
  result.diffuseColor = diffuse;
  result.specularColor = new Color3(0.04, 0.05, 0.07);
  result.emissiveColor = emissive;
  result.alpha = alpha;
  return result;
}

function tag(mesh: AbstractMesh, authority: 'gameplay-floor' | 'visible-boundary' | 'decorative') {
  mesh.isPickable = false;
  mesh.checkCollisions = false;
  mesh.metadata = { arenaAuthority: authority, cameraObstruction: false };
}

export function buildBrokenMeridianArena(
  scene: Scene,
  definition: ArenaDefinition,
  status: ArenaTelemetry['status'] = 'ready',
  fallbackReason?: string,
): ArenaInstance {
  const root = new TransformNode('broken-meridian-arena', scene);
  const meshes: AbstractMesh[] = [];
  const materials: Material[] = [];
  const lights: Light[] = [];
  const add = <T extends AbstractMesh>(
    mesh: T,
    authority: 'gameplay-floor' | 'visible-boundary' | 'decorative',
  ): T => {
    mesh.parent = root;
    tag(mesh, authority);
    meshes.push(mesh);
    return mesh;
  };

  scene.clearColor.set(0.015, 0.022, 0.045, 1);
  scene.fogMode = 3;
  scene.fogStart = 18;
  scene.fogEnd = 44;
  scene.fogDensity = 0.012;
  scene.fogColor = new Color3(0.025, 0.045, 0.085);
  scene.environmentIntensity = definition.lighting.environmentIntensity;

  const floorMaterial = material(
    scene,
    'broken-meridian-basalt',
    new Color3(0.075, 0.09, 0.12),
    new Color3(0.006, 0.01, 0.018),
  );
  const boundaryMaterial = material(
    scene,
    'broken-meridian-boundary',
    new Color3(0.09, 0.12, 0.16),
    new Color3(0.12, 0.32, 0.48),
  );
  const inlayMaterial = material(
    scene,
    'broken-meridian-inlay',
    new Color3(0.16, 0.2, 0.22),
    new Color3(0.08, 0.3, 0.42),
  );
  const bronzeMaterial = material(
    scene,
    'broken-meridian-bronze',
    new Color3(0.22, 0.14, 0.075),
    new Color3(0.045, 0.022, 0.008),
  );
  const backgroundMaterial = material(
    scene,
    'broken-meridian-background',
    new Color3(0.045, 0.06, 0.09),
    new Color3(0.01, 0.025, 0.06),
  );
  const ionMaterial = material(
    scene,
    'broken-meridian-ion',
    new Color3(0.08, 0.18, 0.24),
    new Color3(0.12, 0.48, 0.62),
    0.82,
  );
  materials.push(
    floorMaterial,
    boundaryMaterial,
    inlayMaterial,
    bronzeMaterial,
    backgroundMaterial,
    ionMaterial,
  );

  const floor = add(
    MeshBuilder.CreateGround(
      'broken-meridian-floor',
      {
        width: definition.bounds.halfWidth * 2,
        height: definition.bounds.halfDepth * 2,
        subdivisions: 2,
      },
      scene,
    ),
    'gameplay-floor',
  );
  floor.material = floorMaterial;

  const meridian = add(
    MeshBuilder.CreateBox(
      'broken-meridian-center-line',
      { width: 0.055, height: 0.012, depth: definition.bounds.halfDepth * 1.75 },
      scene,
    ),
    'decorative',
  );
  meridian.position.y = 0.012;
  meridian.material = inlayMaterial;

  for (const spawn of definition.spawns) {
    const ring = add(
      MeshBuilder.CreateTorus(
        `broken-meridian-spawn-${spawn.slot}`,
        { diameter: 1.35, thickness: 0.035, tessellation: 32 },
        scene,
      ),
      'decorative',
    );
    ring.position.set(spawn.x, 0.018, spawn.z);
    ring.material = inlayMaterial;
  }

  const { halfWidth, halfDepth } = definition.bounds;
  for (const [name, width, depth, x, z] of [
    ['north', halfWidth * 2 + 0.28, 0.16, 0, halfDepth],
    ['south', halfWidth * 2 + 0.28, 0.16, 0, -halfDepth],
    ['east', 0.16, halfDepth * 2 + 0.28, halfWidth, 0],
    ['west', 0.16, halfDepth * 2 + 0.28, -halfWidth, 0],
  ] as const) {
    const rail = add(
      MeshBuilder.CreateBox(
        `broken-meridian-boundary-${name}`,
        { width, depth, height: definition.visibleBoundary.heightMeters },
        scene,
      ),
      'visible-boundary',
    );
    rail.position.set(x, definition.visibleBoundary.heightMeters / 2, z);
    rail.material = boundaryMaterial;
  }

  if (status === 'ready') {
    for (const [index, x] of [-6.8, -3.4, 0, 3.4, 6.8].entries()) {
      for (const z of [-halfDepth - 0.9, halfDepth + 0.9]) {
        const post = add(
          MeshBuilder.CreateCylinder(
            `broken-meridian-post-${index}-${z > 0 ? 'north' : 'south'}`,
            {
              height: 1.1 + (index % 2) * 0.35,
              diameterTop: 0.12,
              diameterBottom: 0.3,
              tessellation: 6,
            },
            scene,
          ),
          'decorative',
        );
        post.position.set(x, 0.55, z);
        post.material = bronzeMaterial;
      }
    }

    for (const [index, [x, height, z]] of (
      [
        [-12, 1.9, 8],
        [0, 2.5, 11],
        [11, 2.1, 7],
      ] as const
    ).entries()) {
      const pylon = add(
        MeshBuilder.CreateCylinder(
          `broken-meridian-pylon-${index}`,
          { height: height * 2, diameterTop: 0.28, diameterBottom: 1.3, tessellation: 7 },
          scene,
        ),
        'decorative',
      );
      pylon.position.set(x, height, z);
      pylon.rotation.z = (index - 1) * 0.08;
      pylon.material = backgroundMaterial;
      const cap = add(
        MeshBuilder.CreateTorus(
          `broken-meridian-pylon-cap-${index}`,
          { diameter: 1.45, thickness: 0.08, tessellation: 24 },
          scene,
        ),
        'decorative',
      );
      cap.position.set(x, height * 2 - 0.22, z);
      cap.material = ionMaterial;
    }

    for (const [index, x] of [-13, -9.5, -6, 6.5, 10, 13].entries()) {
      const fin = add(
        MeshBuilder.CreateBox(
          `broken-meridian-basalt-fin-${index}`,
          { width: 1.15, height: 2.4 + (index % 3) * 0.7, depth: 0.8 },
          scene,
        ),
        'decorative',
      );
      fin.position.set(x, 0.8, 12 + (index % 2) * 2.1);
      fin.rotation.z = (index % 2 === 0 ? -1 : 1) * 0.22;
      fin.rotation.y = index * 0.19;
      fin.material = backgroundMaterial;
    }

    const horizonRing = add(
      MeshBuilder.CreateTorus(
        'broken-meridian-horizon-ring',
        { diameter: 16, thickness: 0.22, tessellation: 64 },
        scene,
      ),
      'decorative',
    );
    horizonRing.position.set(0, 4.2, 15);
    horizonRing.rotation.x = Math.PI / 2;
    horizonRing.rotation.z = 0.18;
    horizonRing.material = bronzeMaterial;
  }

  const hemispheric = new HemisphericLight(
    'broken-meridian-fill',
    new Vector3(0.25, 1, 0.15),
    scene,
  );
  hemispheric.intensity = definition.lighting.hemisphericIntensity;
  hemispheric.diffuse = new Color3(0.48, 0.62, 0.86);
  hemispheric.groundColor = new Color3(0.05, 0.07, 0.12);
  const directional = new DirectionalLight(
    'broken-meridian-key',
    new Vector3(-0.42, -1, 0.28),
    scene,
  );
  directional.intensity = definition.lighting.directionalIntensity;
  directional.diffuse = new Color3(1, 0.72, 0.48);
  directional.position.set(8, 12, -8);
  lights.push(hemispheric, directional);

  const approximateTriangles = meshes.reduce(
    (total, mesh) => total + Math.floor((mesh.getTotalIndices() || 0) / 3),
    0,
  );
  const estimatedGpuBytes = meshes.reduce(
    (total, mesh) => total + mesh.getTotalVertices() * 32 + (mesh.getTotalIndices() || 0) * 4,
    0,
  );
  const telemetry: ArenaTelemetry = {
    arenaId: 'broken-meridian',
    version: definition.version,
    status,
    meshCount: meshes.length,
    materialCount: materials.length,
    approximateDrawCalls: meshes.length,
    approximateTriangles,
    estimatedGpuBytes,
    boundaryMismatchCount: 0,
    decorativeCollisionCount: 0,
    ...(fallbackReason === undefined ? {} : { fallbackReason }),
  };
  if (
    telemetry.meshCount > definition.budgets.maxMeshes ||
    telemetry.materialCount > definition.budgets.maxMaterials ||
    telemetry.approximateDrawCalls > definition.budgets.maxDrawCalls ||
    telemetry.approximateTriangles > definition.budgets.maxTriangles ||
    telemetry.estimatedGpuBytes > definition.budgets.maxEstimatedGpuBytes
  ) {
    for (const light of lights) light.dispose();
    root.dispose();
    for (const entry of materials) entry.dispose();
    throw new Error('Broken Meridian runtime budget exceeded');
  }
  return {
    root,
    telemetry,
    dispose: () => {
      for (const light of lights) light.dispose();
      root.dispose();
      for (const entry of materials) entry.dispose();
    },
  };
}
