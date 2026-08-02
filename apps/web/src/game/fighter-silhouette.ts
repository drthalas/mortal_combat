import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import type { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { TransformNode as BabylonTransformNode } from '@babylonjs/core/Meshes/transformNode';
import type { Scene } from '@babylonjs/core/scene';

import type { FighterRgb } from './fighter-definition.js';
import type { RosterFighterDefinition, RosterPalette } from './roster-definition.js';

export interface SilhouettePrimitive {
  readonly id: string;
  readonly kind: 'box' | 'cylinder' | 'torus';
  readonly size: readonly [number, number, number];
  readonly position: readonly [number, number, number];
  readonly rotation: readonly [number, number, number];
  readonly color: FighterRgb;
  readonly presentationOnly: true;
}

function primitive(
  id: string,
  kind: SilhouettePrimitive['kind'],
  size: SilhouettePrimitive['size'],
  position: SilhouettePrimitive['position'],
  rotation: SilhouettePrimitive['rotation'],
  color: FighterRgb,
): SilhouettePrimitive {
  return { id, kind, size, position, rotation, color, presentationOnly: true };
}

export function silhouettePrimitivePlan(
  fighter: RosterFighterDefinition,
  palette: RosterPalette,
): readonly SilhouettePrimitive[] {
  switch (fighter.silhouetteModule) {
    case 'rime-facets':
      return [
        primitive(
          'rime-shoulder',
          'box',
          [0.62, 0.18, 0.34],
          [-0.42, 1.58, 0],
          [0, 0, 0.5],
          palette.accent,
        ),
        primitive(
          'rime-arm-left',
          'box',
          [0.11, 0.48, 0.2],
          [-0.54, 1.05, 0.02],
          [0, 0, -0.2],
          palette.metal,
        ),
        primitive(
          'rime-arm-right',
          'box',
          [0.11, 0.48, 0.2],
          [0.54, 1.05, 0.02],
          [0, 0, 0.2],
          palette.metal,
        ),
        primitive(
          'rime-boot-left',
          'box',
          [0.14, 0.3, 0.32],
          [-0.24, 0.25, -0.08],
          [0.3, 0, 0],
          palette.accent,
        ),
        primitive(
          'rime-boot-right',
          'box',
          [0.14, 0.3, 0.32],
          [0.24, 0.25, -0.08],
          [0.3, 0, 0],
          palette.accent,
        ),
      ];
    case 'vale-mantle':
      return [
        primitive(
          'vale-collar',
          'box',
          [0.18, 0.55, 0.24],
          [-0.34, 1.55, -0.02],
          [0, 0, -0.25],
          palette.accent,
        ),
        primitive(
          'vale-mantle-left',
          'box',
          [0.36, 0.58, 0.08],
          [-0.24, 1.3, -0.2],
          [-0.08, 0, -0.12],
          palette.secondary,
        ),
        primitive(
          'vale-mantle-right',
          'box',
          [0.3, 0.5, 0.08],
          [0.28, 1.28, -0.2],
          [-0.08, 0, 0.12],
          palette.secondary,
        ),
        primitive(
          'vale-crest',
          'cylinder',
          [0.08, 0.48, 0.08],
          [0, 2.03, -0.03],
          [0.12, 0, 0],
          palette.metal,
        ),
      ];
    case 'coil-conductors':
      return [
        primitive(
          'coil-ring-high',
          'torus',
          [0.72, 0.08, 0.72],
          [0, 1.72, -0.18],
          [Math.PI / 2, 0, 0],
          palette.accent,
        ),
        primitive(
          'coil-ring-low',
          'torus',
          [0.54, 0.07, 0.54],
          [0, 1.34, -0.2],
          [Math.PI / 2, 0, 0],
          palette.metal,
        ),
        primitive(
          'coil-rod-left',
          'cylinder',
          [0.06, 0.72, 0.06],
          [-0.52, 1.5, -0.04],
          [0, 0, -0.13],
          palette.metal,
        ),
        primitive(
          'coil-rod-right',
          'cylinder',
          [0.06, 0.72, 0.06],
          [0.52, 1.5, -0.04],
          [0, 0, 0.13],
          palette.metal,
        ),
      ];
    case 'gale-paired-edges':
      return [
        primitive(
          'gale-edge-left-high',
          'box',
          [0.06, 0.58, 0.14],
          [-0.5, 1.12, 0.02],
          [0, 0, -0.18],
          palette.metal,
        ),
        primitive(
          'gale-edge-right-high',
          'box',
          [0.06, 0.58, 0.14],
          [0.5, 1.12, 0.02],
          [0, 0, 0.18],
          palette.metal,
        ),
        primitive(
          'gale-edge-left-low',
          'box',
          [0.07, 0.48, 0.16],
          [-0.3, 0.74, -0.12],
          [0.12, 0, 0.1],
          palette.accent,
        ),
        primitive(
          'gale-edge-right-low',
          'box',
          [0.07, 0.48, 0.16],
          [0.3, 0.74, -0.12],
          [0.12, 0, -0.1],
          palette.accent,
        ),
        primitive(
          'gale-panel-left',
          'box',
          [0.22, 0.64, 0.05],
          [-0.2, 0.82, -0.25],
          [-0.1, 0, -0.05],
          palette.secondary,
        ),
        primitive(
          'gale-panel-right',
          'box',
          [0.22, 0.64, 0.05],
          [0.2, 0.82, -0.25],
          [-0.1, 0, 0.05],
          palette.secondary,
        ),
      ];
  }
}

export interface FighterSilhouetteInstance {
  readonly root: TransformNode;
  readonly meshes: readonly AbstractMesh[];
  dispose(): void;
}

export function createFighterSilhouette(
  scene: Scene,
  anchor: TransformNode,
  fighter: RosterFighterDefinition,
  palette: RosterPalette,
): FighterSilhouetteInstance {
  const root = new BabylonTransformNode(`silhouette-${fighter.fighterId}`, scene);
  root.parent = anchor;
  const meshes = silhouettePrimitivePlan(fighter, palette).map((entry) => {
    let mesh: AbstractMesh;
    if (entry.kind === 'box') {
      mesh = MeshBuilder.CreateBox(
        entry.id,
        { width: entry.size[0], height: entry.size[1], depth: entry.size[2] },
        scene,
      );
    } else if (entry.kind === 'cylinder') {
      mesh = MeshBuilder.CreateCylinder(
        entry.id,
        { diameter: entry.size[0] * 2, height: entry.size[1], tessellation: 10 },
        scene,
      );
    } else {
      mesh = MeshBuilder.CreateTorus(
        entry.id,
        { diameter: entry.size[0], thickness: entry.size[1], tessellation: 16 },
        scene,
      );
    }
    mesh.position.set(...entry.position);
    mesh.rotation.set(...entry.rotation);
    mesh.parent = root;
    mesh.isPickable = false;
    mesh.checkCollisions = false;
    mesh.metadata = { presentationOnly: true, cameraObstruction: false };
    const material = new StandardMaterial(`${entry.id}-material`, scene);
    material.diffuseColor = new Color3(...entry.color);
    material.emissiveColor = new Color3(...entry.color).scale(0.08);
    material.specularColor = new Color3(0.18, 0.2, 0.22);
    mesh.material = material;
    return mesh;
  });
  return {
    root,
    meshes,
    dispose: () => root.dispose(false, false),
  };
}
