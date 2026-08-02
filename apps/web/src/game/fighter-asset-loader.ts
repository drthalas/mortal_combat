import type { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import type { AssetContainer, InstantiatedEntries } from '@babylonjs/core/assetContainer';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial';
import { MultiMaterial } from '@babylonjs/core/Materials/multiMaterial';
import { LoadAssetContainerAsync } from '@babylonjs/core/Loading/sceneLoader';
import type { Scene } from '@babylonjs/core/scene';
import '@babylonjs/loaders/glTF';

import type {
  FighterAssetManifest,
  FighterPaletteVariant,
  FighterRgb,
  FighterVariant,
  FighterVariantMarker,
} from './fighter-definition.js';
import type { RosterPalette } from './roster-definition.js';

export interface FighterAssetAdapter<Container, Instance> {
  load(url: string): Promise<Container>;
  validate(container: Container): void;
  instantiate(container: Container, variant: FighterVariant): Instance;
  disposeInstance(instance: Instance): void;
  disposeContainer(container: Container): void;
}

export type FighterAssetResult<Instance> =
  | { readonly status: 'ready'; readonly instance: Instance }
  | {
      readonly status: 'fallback';
      readonly error: {
        readonly kind: 'load' | 'inventory' | 'disposed';
        readonly message: string;
      };
    };

class InventoryError extends Error {}
class DisposedError extends Error {}

export class FighterAssetCache<Container, Instance> {
  private readonly loads = new Map<string, Promise<Container>>();
  private readonly containers = new Set<Container>();
  private readonly disposedContainers = new Set<Container>();
  private readonly instances = new Set<Instance>();
  private disposed = false;
  private loadCounter = 0;

  public constructor(private readonly adapter: FighterAssetAdapter<Container, Instance>) {}

  public get loadCount(): number {
    return this.loadCounter;
  }

  public async instantiate(
    url: string,
    variant: FighterVariant,
  ): Promise<FighterAssetResult<Instance>> {
    if (this.disposed) return this.disposedResult();
    let load = this.loads.get(url);
    if (load === undefined) {
      this.loadCounter += 1;
      load = this.adapter.load(url).then((container) => {
        this.containers.add(container);
        if (this.disposed) {
          this.disposeContainerOnce(container);
          throw new DisposedError();
        }
        try {
          this.adapter.validate(container);
        } catch {
          this.disposeContainerOnce(container);
          throw new InventoryError();
        }
        return container;
      });
      this.loads.set(url, load);
    }

    let container: Container;
    try {
      container = await load;
    } catch (error) {
      if (error instanceof DisposedError || this.disposed) return this.disposedResult();
      if (error instanceof InventoryError) {
        return {
          status: 'fallback',
          error: { kind: 'inventory', message: 'Fighter asset inventory is invalid.' },
        };
      }
      return {
        status: 'fallback',
        error: { kind: 'load', message: 'Fighter asset could not be loaded.' },
      };
    }

    if (this.disposed) return this.disposedResult();
    let instance: Instance;
    try {
      instance = this.adapter.instantiate(container, variant);
    } catch {
      return {
        status: 'fallback',
        error: { kind: 'inventory', message: 'Fighter asset inventory is invalid.' },
      };
    }
    if (this.disposed) {
      this.adapter.disposeInstance(instance);
      return this.disposedResult();
    }
    this.instances.add(instance);
    return { status: 'ready', instance };
  }

  public release(instance: Instance): void {
    if (!this.instances.delete(instance)) return;
    this.adapter.disposeInstance(instance);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const instance of this.instances) this.adapter.disposeInstance(instance);
    this.instances.clear();
    for (const container of this.containers) this.disposeContainerOnce(container);
  }

  private disposeContainerOnce(container: Container): void {
    if (this.disposedContainers.has(container)) return;
    this.disposedContainers.add(container);
    this.containers.delete(container);
    this.adapter.disposeContainer(container);
  }

  private disposedResult(): FighterAssetResult<Instance> {
    return {
      status: 'fallback',
      error: { kind: 'disposed', message: 'Fighter asset request was cancelled.' },
    };
  }
}

export interface BabylonFighterInstance {
  readonly entries: InstantiatedEntries;
  readonly meshes: readonly AbstractMesh[];
  readonly variant: FighterVariant;
  readonly marker: FighterVariantMarker;
  readonly editableMaterials: readonly PBRMaterial[];
}

export function paletteColorForMaterial(
  materialName: string,
  variant: Pick<FighterPaletteVariant, 'base' | 'secondary' | 'accent' | 'metal'>,
): FighterRgb | undefined {
  if (materialName.includes('KV_MAT_Skin')) return variant.base;
  if (materialName.includes('KV_MAT_Cloth')) return variant.secondary;
  if (materialName.includes('KV_MAT_Metal')) return variant.metal;
  if (materialName.includes('KV_MAT_Accent')) return variant.accent;
  return undefined;
}

export function applyRosterPalette(instance: BabylonFighterInstance, palette: RosterPalette): void {
  const tint = (material: unknown): void => {
    if (material instanceof PBRMaterial) {
      const color = paletteColorForMaterial(material.name, palette);
      if (color !== undefined) material.albedoColor = new Color3(...color);
    } else if (material instanceof MultiMaterial) {
      for (const child of material.subMaterials) tint(child);
    }
  };
  for (const mesh of instance.meshes) tint(mesh.material);
}

function instanceMeshes(entries: InstantiatedEntries): AbstractMesh[] {
  const meshes = new Set<AbstractMesh>();
  for (const root of entries.rootNodes) {
    for (const mesh of root.getChildMeshes(false)) meshes.add(mesh);
    if ('getTotalVertices' in root) meshes.add(root as AbstractMesh);
  }
  return [...meshes];
}

export class BabylonFighterAssetAdapter implements FighterAssetAdapter<
  AssetContainer,
  BabylonFighterInstance
> {
  public constructor(
    private readonly scene: Scene,
    private readonly manifest: FighterAssetManifest,
  ) {}

  public load(url: string): Promise<AssetContainer> {
    return LoadAssetContainerAsync(url, this.scene);
  }

  public validate(container: AssetContainer): void {
    if (container.skeletons.length !== 1) throw new Error('Expected one fighter skeleton');
    const bones = new Set(container.skeletons[0]?.bones.map((bone) => bone.name));
    for (const name of this.manifest.skeleton.bones) {
      if (!bones.has(name)) throw new Error(`Missing fighter bone ${name}`);
    }
    const actions = new Set(container.animationGroups.map((group) => group.name));
    for (const clip of Object.values(this.manifest.clips)) {
      if (!actions.has(clip.action)) throw new Error(`Missing fighter animation ${clip.action}`);
    }
    const renderMeshes = container.meshes.filter((mesh) => mesh.getTotalVertices() > 0);
    if (renderMeshes.length !== this.manifest.geometry.primitives) {
      throw new Error('Fighter primitive count differs from manifest');
    }
    if (container.materials.length !== this.manifest.geometry.materialSlots) {
      throw new Error('Fighter material count differs from manifest');
    }
  }

  public instantiate(container: AssetContainer, variant: FighterVariant): BabylonFighterInstance {
    const entries = container.instantiateModelsToScene((name) => `${name}-${variant}`, true, {
      doNotInstantiate: true,
    });
    const requiredActions = new Set(Object.values(this.manifest.clips).map((clip) => clip.action));
    for (const group of entries.animationGroups) {
      const canonicalName = group.name.endsWith(`-${variant}`)
        ? group.name.slice(0, -variant.length - 1)
        : group.name;
      if (requiredActions.has(canonicalName)) group.name = canonicalName;
    }
    const instanceActions = new Set(entries.animationGroups.map((group) => group.name));
    for (const action of requiredActions) {
      if (!instanceActions.has(action))
        throw new Error(`Missing cloned fighter animation ${action}`);
    }
    const meshes = instanceMeshes(entries);
    const palette = this.manifest.variants[variant];
    const editableMaterials = new Set<PBRMaterial>();
    const tint = (material: unknown): void => {
      if (material instanceof PBRMaterial) {
        const color = paletteColorForMaterial(material.name, palette);
        if (color === undefined) return;
        material.albedoColor = new Color3(color[0], color[1], color[2]);
        editableMaterials.add(material);
      } else if (material instanceof MultiMaterial) {
        for (const child of material.subMaterials) tint(child);
      }
    };
    for (const mesh of meshes) {
      tint(mesh.material);
    }
    if (editableMaterials.size < 4) {
      entries.dispose();
      throw new Error('Roster fighter editable material inventory is incomplete');
    }
    return {
      entries,
      meshes,
      variant,
      marker: palette.marker,
      editableMaterials: [...editableMaterials],
    };
  }

  public disposeInstance(instance: BabylonFighterInstance): void {
    instance.entries.dispose();
  }

  public disposeContainer(container: AssetContainer): void {
    container.dispose();
  }
}
