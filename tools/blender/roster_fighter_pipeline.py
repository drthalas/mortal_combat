"""Bounded MK-006B Kestrel Vale construction, export, render, and validation.

The module uses Blender's bundled API, Python's standard library, and a small
set of unchanged generic geometry/export helpers from the frozen MK-006A
pipeline. It performs no network access and writes only to the reviewed
Kestrel Vale asset roots.
"""

from __future__ import annotations

import hashlib
import json
import math
from array import array
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

import bpy
from mathutils import Euler, Vector

import fighter_pipeline as shared


ASSET_ID = "kestrel-vale"
ASSET_VERSION = "1.0.0"
PIPELINE_VERSION = "mk006b-blender-1"
BLENDER_VERSION = "4.5.12"
BLENDER_BUILD_HASH = "84afd5f785f7"
FRAME_RATE = 30
TEXTURE_SIZE = 1024
TARGET_HEIGHT = 1.94

SCRIPT_DIRECTORY = Path(__file__).resolve().parent
EXPECTED_REPOSITORY_ROOT = SCRIPT_DIRECTORY.parents[1]

REQUIRED_BONES = [
    "KV_root",
    "KV_hips",
    "KV_spine",
    "KV_spine_02",
    "KV_chest",
    "KV_neck",
    "KV_head",
    "KV_clavicle.L",
    "KV_upper_arm.L",
    "KV_upper_arm_twist.L",
    "KV_forearm.L",
    "KV_forearm_twist.L",
    "KV_hand.L",
    "KV_thumb.L",
    "KV_index.L",
    "KV_middle.L",
    "KV_pinky.L",
    "KV_clavicle.R",
    "KV_upper_arm.R",
    "KV_upper_arm_twist.R",
    "KV_forearm.R",
    "KV_forearm_twist.R",
    "KV_hand.R",
    "KV_thumb.R",
    "KV_index.R",
    "KV_middle.R",
    "KV_pinky.R",
    "KV_thigh.L",
    "KV_thigh_twist.L",
    "KV_shin.L",
    "KV_shin_twist.L",
    "KV_foot.L",
    "KV_toe.L",
    "KV_thigh.R",
    "KV_thigh_twist.R",
    "KV_shin.R",
    "KV_shin_twist.R",
    "KV_foot.R",
    "KV_toe.R",
]

CLIP_SPECS: dict[str, dict[str, Any]] = {
    "idle": {"action": "KV_idle_combat", "end": 61, "loop": True, "runtime": True, "priority": 10},
    "forward": {"action": "KV_locomotion_forward", "end": 25, "loop": True, "runtime": True, "priority": 20},
    "backward": {"action": "KV_locomotion_backward", "end": 31, "loop": True, "runtime": True, "priority": 20},
    "strafeLeft": {"action": "KV_strafe_left", "end": 29, "loop": True, "runtime": True, "priority": 20},
    "strafeRight": {"action": "KV_strafe_right", "end": 29, "loop": True, "runtime": True, "priority": 20},
    "turn": {"action": "KV_turn_support", "end": 25, "loop": True, "runtime": True, "priority": 30},
    "light": {
        "action": "KV_attack_light",
        "end": 14,
        "loop": False,
        "runtime": True,
        "priority": 60,
        "markers": {"windup": 4, "contact": 6, "recovery": 8},
    },
    "heavy": {
        "action": "KV_attack_heavy",
        "end": 28,
        "loop": False,
        "runtime": True,
        "priority": 60,
        "markers": {"windup": 10, "contact": 13, "recovery": 16},
    },
    "block": {"action": "KV_block_idle", "end": 31, "loop": True, "runtime": True, "priority": 50},
    "blockedHit": {"action": "KV_hit_blocked", "end": 12, "loop": False, "runtime": True, "priority": 70},
    "guardBreak": {"action": "KV_guard_break", "end": 18, "loop": False, "runtime": True, "priority": 85},
    "hitLeft": {"action": "KV_hit_left", "end": 15, "loop": False, "runtime": True, "priority": 80},
    "hitRight": {"action": "KV_hit_right", "end": 15, "loop": False, "runtime": True, "priority": 80},
    "knockout": {"action": "KV_knockout", "end": 38, "loop": False, "runtime": True, "priority": 90},
    "reset": {"action": "KV_round_reset", "end": 28, "loop": False, "runtime": True, "priority": 95},
    "victory": {"action": "KV_victory", "end": 54, "loop": False, "runtime": True, "priority": 100},
    "defeat": {"action": "KV_defeat", "end": 46, "loop": False, "runtime": True, "priority": 100},
    "validation": {"action": "KV_validation_poses", "end": 61, "loop": False, "runtime": False, "priority": 0},
}

MATERIAL_NAMES = ["KV_MAT_Skin", "KV_MAT_Cloth", "KV_MAT_Metal", "KV_MAT_Accent"]
TEXTURE_DEFINITIONS = [
    {"semantic": "baseColor", "name": "KV_TEX_BaseColor", "filename": "kestrel-vale-base-color.png", "colorSpace": "sRGB"},
    {"semantic": "normal", "name": "KV_TEX_Normal", "filename": "kestrel-vale-normal.png", "colorSpace": "Non-Color"},
    {"semantic": "metallicRoughness", "name": "KV_TEX_MetallicRoughness", "filename": "kestrel-vale-metallic-roughness.png", "colorSpace": "Non-Color"},
]

SEMANTIC_MAP = {
    "root": "KV_root",
    "hips": "KV_hips",
    "spine": "KV_spine",
    "spineUpper": "KV_spine_02",
    "chest": "KV_chest",
    "neck": "KV_neck",
    "head": "KV_head",
    "leftUpperArm": "KV_upper_arm.L",
    "leftForearm": "KV_forearm.L",
    "leftHand": "KV_hand.L",
    "rightUpperArm": "KV_upper_arm.R",
    "rightForearm": "KV_forearm.R",
    "rightHand": "KV_hand.R",
    "leftThigh": "KV_thigh.L",
    "leftShin": "KV_shin.L",
    "leftFoot": "KV_foot.L",
    "rightThigh": "KV_thigh.R",
    "rightShin": "KV_shin.R",
    "rightFoot": "KV_foot.R",
}

PROTOTYPE_RETARGET_MAP = {
    "PV_root": "KV_root",
    "PV_hips": "KV_hips",
    "PV_spine": "KV_spine",
    "PV_chest": "KV_chest",
    "PV_neck": "KV_neck",
    "PV_head": "KV_head",
    "PV_clavicle.L": "KV_clavicle.L",
    "PV_upper_arm.L": "KV_upper_arm.L",
    "PV_forearm.L": "KV_forearm.L",
    "PV_hand.L": "KV_hand.L",
    "PV_clavicle.R": "KV_clavicle.R",
    "PV_upper_arm.R": "KV_upper_arm.R",
    "PV_forearm.R": "KV_forearm.R",
    "PV_hand.R": "KV_hand.R",
    "PV_thigh.L": "KV_thigh.L",
    "PV_shin.L": "KV_shin.L",
    "PV_foot.L": "KV_foot.L",
    "PV_thigh.R": "KV_thigh.R",
    "PV_shin.R": "KV_shin.R",
    "PV_foot.R": "KV_foot.R",
}


def repository_paths(repository_root: Path) -> dict[str, Path]:
    root = repository_root.resolve()
    if root != EXPECTED_REPOSITORY_ROOT:
        raise RuntimeError(f"Repository root must resolve to reviewed script root {EXPECTED_REPOSITORY_ROOT}")
    asset_root = root / "assets/fighters/kestrel-vale"
    public_root = root / "apps/web/public/assets/fighters/kestrel-vale"
    paths = {
        "root": root,
        "asset_root": asset_root,
        "public_root": public_root,
        "source": asset_root / "source/kestrel-vale.blend",
        "texture_root": asset_root / "textures",
        "concept": asset_root / "renders/concept-sheet.png",
        "turnaround": asset_root / "renders/turnaround.png",
        "wireframe": asset_root / "renders/wireframe.png",
        "deformation": asset_root / "renders/deformation-sheet.png",
        "animation": asset_root / "renders/animation-sheet.png",
        "report": asset_root / "reports/validation-report.json",
        "provenance": asset_root / "provenance.json",
        "glb": public_root / "kestrel-vale.glb",
        "manifest": public_root / "manifest.json",
    }
    allowed_roots = [asset_root.resolve(), public_root.resolve()]
    for name, path in paths.items():
        if name in {"root", "asset_root", "public_root"}:
            continue
        resolved = path.resolve()
        if not any(resolved == allowed or allowed in resolved.parents for allowed in allowed_roots):
            raise RuntimeError(f"Unsafe output path rejected: {resolved}")
    return paths


def ensure_output_directories(paths: dict[str, Path]) -> None:
    for name, path in paths.items():
        if name not in {"root", "asset_root", "public_root", "texture_root"}:
            path.parent.mkdir(parents=True, exist_ok=True)
    paths["texture_root"].mkdir(parents=True, exist_ok=True)


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def file_fact(path: Path, root: Path) -> dict[str, Any]:
    return {
        "repositoryPath": path.resolve().relative_to(root.resolve()).as_posix(),
        "bytes": path.stat().st_size,
        "sha256": sha256_file(path),
    }


def write_json(path: Path, value: Any) -> None:
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def reset_scene() -> None:
    shared.reset_scene()
    scene = bpy.context.scene
    if scene.world is not None:
        scene.world.name = "KV_World"
        scene.world.color = (0.012, 0.016, 0.022)


def create_texture_pixels(semantic: str) -> array:
    pixels = array("f")
    base_colors = [
        (0.54, 0.285, 0.19),
        (0.115, 0.025, 0.032),
        (0.14, 0.16, 0.18),
        (0.78, 0.16, 0.085),
    ]
    roughness = [0.57, 0.82, 0.28, 0.42]
    metallic = [0.0, 0.0, 0.88, 0.18]
    half = TEXTURE_SIZE // 2
    for y in range(TEXTURE_SIZE):
        for x in range(TEXTURE_SIZE):
            quadrant = (1 if x >= half else 0) + (2 if y >= half else 0)
            if semantic == "baseColor":
                base = base_colors[quadrant]
                weave = math.sin((x * 0.115) + (quadrant * 0.7)) * math.sin((y * 0.093) - quadrant)
                brushed = math.sin((x * 0.037) + (y * 0.009))
                detail = weave if quadrant == 1 else brushed
                grain = 1.0 + (0.028 * detail)
                pixels.extend((*[max(0.0, min(1.0, channel * grain)) for channel in base], 1.0))
            elif semantic == "normal":
                strength = 0.012 if quadrant == 0 else (0.035 if quadrant == 1 else 0.02)
                nx = 0.5 + strength * math.sin((x + y) * (0.18 if quadrant == 1 else 0.06))
                ny = 0.5 + strength * math.cos((x - y) * (0.16 if quadrant == 1 else 0.05))
                pixels.extend((nx, ny, 1.0, 1.0))
            else:
                variation = 0.025 * math.sin((x * 0.04) + (y * 0.017))
                pixels.extend((1.0, max(0.0, min(1.0, roughness[quadrant] + variation)), metallic[quadrant], 1.0))
    return pixels


def create_textures(paths: dict[str, Path]) -> dict[str, bpy.types.Image]:
    images: dict[str, bpy.types.Image] = {}
    for definition in TEXTURE_DEFINITIONS:
        path = paths["texture_root"] / definition["filename"]
        image = bpy.data.images.new(definition["name"], width=TEXTURE_SIZE, height=TEXTURE_SIZE, alpha=True)
        image.colorspace_settings.name = definition["colorSpace"]
        image.pixels.foreach_set(create_texture_pixels(definition["semantic"]))
        image.file_format = "PNG"
        image.filepath_raw = str(path)
        image.save()
        image.pack()
        image.filepath = f"//../textures/{definition['filename']}"
        image["kv_semantic"] = definition["semantic"]
        images[definition["semantic"]] = image
    return images


def create_materials(images: dict[str, bpy.types.Image]) -> list[bpy.types.Material]:
    materials: list[bpy.types.Material] = []
    for material_name in MATERIAL_NAMES:
        material = bpy.data.materials.new(material_name)
        material.use_nodes = True
        nodes = material.node_tree.nodes
        links = material.node_tree.links
        nodes.clear()

        output = nodes.new("ShaderNodeOutputMaterial")
        principled = nodes.new("ShaderNodeBsdfPrincipled")
        base_color = nodes.new("ShaderNodeTexImage")
        base_color.image = images["baseColor"]
        base_color.interpolation = "Linear"
        normal_texture = nodes.new("ShaderNodeTexImage")
        normal_texture.image = images["normal"]
        normal_texture.interpolation = "Linear"
        normal_map = nodes.new("ShaderNodeNormalMap")
        normal_map.inputs["Strength"].default_value = 0.38
        metallic_roughness = nodes.new("ShaderNodeTexImage")
        metallic_roughness.image = images["metallicRoughness"]
        metallic_roughness.interpolation = "Linear"
        separate = nodes.new("ShaderNodeSeparateColor")
        links.new(base_color.outputs["Color"], principled.inputs["Base Color"])
        links.new(normal_texture.outputs["Color"], normal_map.inputs["Color"])
        links.new(normal_map.outputs["Normal"], principled.inputs["Normal"])
        links.new(metallic_roughness.outputs["Color"], separate.inputs["Color"])
        links.new(separate.outputs["Green"], principled.inputs["Roughness"])
        links.new(separate.outputs["Blue"], principled.inputs["Metallic"])
        links.new(principled.outputs["BSDF"], output.inputs["Surface"])
        material.diffuse_color = (1.0, 1.0, 1.0, 1.0)
        material["kv_surface"] = material_name.removeprefix("KV_MAT_").lower()
        materials.append(material)
    return materials


def create_armature(export_collection: bpy.types.Collection) -> bpy.types.Object:
    armature_data = bpy.data.armatures.new("KV_HumanoidRig")
    armature = bpy.data.objects.new("KV_Armature", armature_data)
    export_collection.objects.link(armature)
    armature.show_in_front = True
    armature["asset_id"] = ASSET_ID
    armature["root_motion"] = "none"

    definitions: dict[str, tuple[tuple[float, float, float], tuple[float, float, float], str | None, bool]] = {
        "KV_root": ((0, 0, 0), (0, 0, 0.10), None, False),
        "KV_hips": ((0, 0, 0.88), (0, 0, 1.02), "KV_root", True),
        "KV_spine": ((0, 0, 1.02), (0, 0, 1.19), "KV_hips", True),
        "KV_spine_02": ((0, 0, 1.19), (0, 0, 1.34), "KV_spine", True),
        "KV_chest": ((0, 0, 1.34), (0, 0, 1.49), "KV_spine_02", True),
        "KV_neck": ((0, 0, 1.49), (0, 0, 1.60), "KV_chest", True),
        "KV_head": ((0, 0, 1.60), (0, 0, 1.91), "KV_neck", True),
    }
    for side, sign in (("L", -1.0), ("R", 1.0)):
        definitions.update(
            {
                f"KV_clavicle.{side}": ((0, 0, 1.44), (0.34 * sign, 0, 1.44), "KV_chest", True),
                f"KV_upper_arm.{side}": ((0.34 * sign, 0, 1.44), (0.55 * sign, 0, 1.34), f"KV_clavicle.{side}", True),
                f"KV_upper_arm_twist.{side}": ((0.55 * sign, 0, 1.34), (0.69 * sign, 0, 1.25), f"KV_upper_arm.{side}", True),
                f"KV_forearm.{side}": ((0.69 * sign, 0, 1.25), (0.82 * sign, 0, 1.16), f"KV_upper_arm_twist.{side}", True),
                f"KV_forearm_twist.{side}": ((0.82 * sign, 0, 1.16), (0.94 * sign, -0.01, 1.10), f"KV_forearm.{side}", True),
                f"KV_hand.{side}": ((0.94 * sign, -0.01, 1.10), (1.06 * sign, -0.025, 1.075), f"KV_forearm_twist.{side}", True),
                f"KV_thumb.{side}": ((1.00 * sign, -0.035, 1.09), (1.10 * sign, -0.08, 1.04), f"KV_hand.{side}", True),
                f"KV_index.{side}": ((1.05 * sign, -0.055, 1.105), (1.17 * sign, -0.06, 1.10), f"KV_hand.{side}", True),
                f"KV_middle.{side}": ((1.05 * sign, -0.025, 1.085), (1.18 * sign, -0.025, 1.08), f"KV_hand.{side}", True),
                f"KV_pinky.{side}": ((1.04 * sign, 0.01, 1.065), (1.15 * sign, 0.02, 1.055), f"KV_hand.{side}", True),
                f"KV_thigh.{side}": ((0.16 * sign, 0, 0.90), (0.17 * sign, 0, 0.68), "KV_hips", True),
                f"KV_thigh_twist.{side}": ((0.17 * sign, 0, 0.68), (0.175 * sign, 0, 0.53), f"KV_thigh.{side}", True),
                f"KV_shin.{side}": ((0.175 * sign, 0, 0.53), (0.18 * sign, 0, 0.32), f"KV_thigh_twist.{side}", True),
                f"KV_shin_twist.{side}": ((0.18 * sign, 0, 0.32), (0.18 * sign, -0.01, 0.15), f"KV_shin.{side}", True),
                f"KV_foot.{side}": ((0.18 * sign, -0.01, 0.15), (0.18 * sign, -0.18, 0.08), f"KV_shin_twist.{side}", True),
                f"KV_toe.{side}": ((0.18 * sign, -0.18, 0.08), (0.18 * sign, -0.33, 0.065), f"KV_foot.{side}", True),
            }
        )

    bpy.context.view_layer.objects.active = armature
    armature.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name in REQUIRED_BONES:
        head, tail, parent_name, use_deform = definitions[name]
        bone = armature_data.edit_bones.new(name)
        bone.head = head
        bone.tail = tail
        bone.use_deform = use_deform
        bone.roll = 0.0
        if parent_name is not None:
            bone.parent = armature_data.edit_bones[parent_name]
    bpy.ops.object.mode_set(mode="OBJECT")
    armature.select_set(False)
    return armature


def finish_component(
    obj: bpy.types.Object,
    export_collection: bpy.types.Collection,
    material: bpy.types.Material,
    weights: dict[str, float],
    material_order: int,
) -> bpy.types.Object:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj.data.materials.append(material)
    total = sum(weights.values())
    if total <= 0:
        raise RuntimeError(f"Invalid weights for {obj.name}")
    for bone_name, weight in weights.items():
        group = obj.vertex_groups.new(name=bone_name)
        group.add(range(len(obj.data.vertices)), weight / total, "REPLACE")
    obj["kv_material_order"] = material_order
    shared.move_to_collection(obj, export_collection)
    obj.select_set(False)
    return obj


def add_ellipsoid(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    material: bpy.types.Material,
    weights: dict[str, float],
    material_order: int,
    collection: bpy.types.Collection,
    segments: int = 16,
    rings: int = 10,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    return finish_component(obj, collection, material, weights, material_order)


def add_segment(
    name: str,
    start: tuple[float, float, float],
    end: tuple[float, float, float],
    radius: tuple[float, float],
    material: bpy.types.Material,
    weights: dict[str, float],
    material_order: int,
    collection: bpy.types.Collection,
    segments: int = 16,
    rings: int = 10,
) -> bpy.types.Object:
    start_vector = Vector(start)
    end_vector = Vector(end)
    direction = end_vector - start_vector
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=(start_vector + end_vector) * 0.5)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (radius[0], radius[1], direction.length * 0.54)
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.normalized().to_track_quat("Z", "Y")
    return finish_component(obj, collection, material, weights, material_order)


def add_box(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    rotation: tuple[float, float, float],
    material: bpy.types.Material,
    weights: dict[str, float],
    material_order: int,
    collection: bpy.types.Collection,
    bevel_ratio: float = 0.12,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bevel = obj.modifiers.new("KV_SourceBevel", "BEVEL")
    bevel.width = min(dimensions) * bevel_ratio
    bevel.segments = 3
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    return finish_component(obj, collection, material, weights, material_order)


def add_tapered_panel(
    name: str,
    location: tuple[float, float, float],
    top_width: float,
    bottom_width: float,
    height: float,
    depth: float,
    rotation: tuple[float, float, float],
    material: bpy.types.Material,
    weights: dict[str, float],
    material_order: int,
    collection: bpy.types.Collection,
) -> bpy.types.Object:
    half_height = height * 0.5
    half_depth = depth * 0.5
    vertices = [
        (-bottom_width * 0.5, -half_depth, -half_height),
        (bottom_width * 0.5, -half_depth, -half_height),
        (-top_width * 0.5, -half_depth, half_height),
        (top_width * 0.5, -half_depth, half_height),
        (-bottom_width * 0.5, half_depth, -half_height),
        (bottom_width * 0.5, half_depth, -half_height),
        (-top_width * 0.5, half_depth, half_height),
        (top_width * 0.5, half_depth, half_height),
    ]
    faces = [
        (0, 1, 3, 2),
        (4, 6, 7, 5),
        (0, 4, 5, 1),
        (2, 3, 7, 6),
        (0, 2, 6, 4),
        (1, 5, 7, 3),
    ]
    mesh_data = bpy.data.meshes.new(f"{name}Data")
    mesh_data.from_pydata(vertices, [], faces)
    mesh_data.update()
    obj = bpy.data.objects.new(name, mesh_data)
    collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    return finish_component(obj, collection, material, weights, material_order)


def create_fighter_mesh(
    export_collection: bpy.types.Collection,
    materials: list[bpy.types.Material],
    armature: bpy.types.Object,
) -> bpy.types.Object:
    skin, cloth, metal, accent = materials
    components: list[bpy.types.Object] = []

    # Resolved open face, ears, brows, nose/chin, neck, palms, and finger groups.
    components.extend(
        [
            add_ellipsoid("KV_Cranium", (0, 0.005, 1.774), (0.142, 0.122, 0.185), skin, {"KV_head": 1}, 0, export_collection, 24, 16),
            add_ellipsoid("KV_Face", (0, -0.075, 1.725), (0.123, 0.070, 0.145), skin, {"KV_head": 1}, 0, export_collection, 20, 14),
            add_ellipsoid("KV_Jaw", (0, -0.065, 1.655), (0.105, 0.064, 0.082), skin, {"KV_head": 1}, 0, export_collection, 16, 10),
            add_ellipsoid("KV_Nose", (0, -0.148, 1.755), (0.027, 0.040, 0.052), skin, {"KV_head": 1}, 0, export_collection, 12, 8),
            add_ellipsoid("KV_Cheek.L", (-0.070, -0.125, 1.725), (0.047, 0.022, 0.042), skin, {"KV_head": 1}, 0, export_collection, 12, 8),
            add_ellipsoid("KV_Cheek.R", (0.070, -0.125, 1.725), (0.047, 0.022, 0.042), skin, {"KV_head": 1}, 0, export_collection, 12, 8),
            add_box("KV_Brow.L", (-0.048, -0.137, 1.805), (0.075, 0.020, 0.022), (math.radians(-3), 0, math.radians(-6)), cloth, {"KV_head": 1}, 1, export_collection, 0.18),
            add_box("KV_Brow.R", (0.048, -0.137, 1.805), (0.075, 0.020, 0.022), (math.radians(-3), 0, math.radians(6)), cloth, {"KV_head": 1}, 1, export_collection, 0.18),
            add_ellipsoid("KV_Eye.L", (-0.047, -0.143, 1.780), (0.027, 0.012, 0.015), metal, {"KV_head": 1}, 2, export_collection, 12, 8),
            add_ellipsoid("KV_Eye.R", (0.047, -0.143, 1.780), (0.027, 0.012, 0.015), metal, {"KV_head": 1}, 2, export_collection, 12, 8),
            add_ellipsoid("KV_Iris.L", (-0.047, -0.155, 1.780), (0.009, 0.006, 0.009), accent, {"KV_head": 1}, 3, export_collection, 10, 6),
            add_ellipsoid("KV_Iris.R", (0.047, -0.155, 1.780), (0.009, 0.006, 0.009), accent, {"KV_head": 1}, 3, export_collection, 10, 6),
            add_ellipsoid("KV_Mouth", (0, -0.136, 1.668), (0.030, 0.008, 0.007), accent, {"KV_head": 1}, 3, export_collection, 12, 8),
            add_ellipsoid("KV_Ear.L", (-0.142, 0.0, 1.755), (0.025, 0.015, 0.050), skin, {"KV_head": 1}, 0, export_collection, 12, 8),
            add_ellipsoid("KV_Ear.R", (0.142, 0.0, 1.755), (0.025, 0.015, 0.050), skin, {"KV_head": 1}, 0, export_collection, 12, 8),
            add_ellipsoid("KV_Neck", (0, 0, 1.545), (0.090, 0.080, 0.115), skin, {"KV_neck": 0.7, "KV_head": 0.3}, 0, export_collection),
        ]
    )
    for side, sign in (("L", -1.0), ("R", 1.0)):
        components.append(add_ellipsoid(f"KV_Palm.{side}", (0.995 * sign, -0.02, 1.09), (0.092, 0.068, 0.078), skin, {f"KV_hand.{side}": 1}, 0, export_collection, 16, 10))
        finger_specs = [
            ("Thumb", f"KV_thumb.{side}", (1.00 * sign, -0.055, 1.085), (1.105 * sign, -0.085, 1.045), 0.026),
            ("Index", f"KV_index.{side}", (1.035 * sign, -0.060, 1.112), (1.165 * sign, -0.062, 1.104), 0.021),
            ("Middle", f"KV_middle.{side}", (1.04 * sign, -0.026, 1.088), (1.18 * sign, -0.025, 1.082), 0.022),
            ("Pinky", f"KV_pinky.{side}", (1.03 * sign, 0.010, 1.065), (1.15 * sign, 0.018, 1.055), 0.019),
        ]
        for finger_name, bone_name, start, end, radius in finger_specs:
            components.append(add_segment(f"KV_{finger_name}.{side}", start, end, (radius, radius * 0.82), skin, {bone_name: 1}, 0, export_collection, 12, 8))

    # Hair cap, braided crest, and asymmetrical layered workwear establish identity.
    components.append(
        add_ellipsoid(
            "KV_HairCap",
            (0, 0.020, 1.870),
            (0.134, 0.116, 0.080),
            cloth,
            {"KV_head": 1},
            1,
            export_collection,
            20,
            12,
        )
    )
    for index, (location, scale, rotation) in enumerate(
        [
            ((0, 0.045, 1.905), (0.070, 0.075, 0.050), (0, 0, 0)),
            ((0, 0.105, 1.910), (0.062, 0.070, 0.046), (math.radians(8), 0, 0)),
            ((0, 0.165, 1.890), (0.055, 0.064, 0.042), (math.radians(16), 0, 0)),
            ((0, 0.215, 1.855), (0.048, 0.057, 0.038), (math.radians(24), 0, 0)),
        ]
    ):
        components.append(add_ellipsoid(f"KV_Braid_{index}", location, scale, cloth, {"KV_head": 1}, 1, export_collection, 14, 9))

    components.extend(
        [
            add_ellipsoid("KV_Chest", (0, 0, 1.365), (0.345, 0.180, 0.235), cloth, {"KV_chest": 0.65, "KV_spine_02": 0.35}, 1, export_collection, 24, 16),
            add_ellipsoid("KV_MidTorso", (0, 0, 1.185), (0.275, 0.150, 0.205), cloth, {"KV_spine_02": 0.55, "KV_spine": 0.45}, 1, export_collection, 20, 14),
            add_ellipsoid("KV_Pelvis", (0, 0, 0.925), (0.270, 0.165, 0.175), cloth, {"KV_hips": 1}, 1, export_collection, 18, 12),
            add_tapered_panel("KV_LeftRaisedCollar", (-0.218, 0.020, 1.525), 0.155, 0.255, 0.285, 0.150, (math.radians(-4), math.radians(-15), math.radians(-12)), cloth, {"KV_chest": 0.45, "KV_clavicle.L": 0.55}, 1, export_collection),
            add_tapered_panel("KV_RightLowCollar", (0.188, 0.020, 1.445), 0.205, 0.155, 0.125, 0.145, (0, math.radians(8), math.radians(10)), cloth, {"KV_chest": 0.55, "KV_clavicle.R": 0.45}, 1, export_collection),
            add_tapered_panel("KV_MantleBack.Left", (-0.135, 0.142, 1.315), 0.215, 0.125, 0.395, 0.048, (math.radians(-7), math.radians(7), math.radians(-5)), cloth, {"KV_chest": 0.35, "KV_spine_02": 0.65}, 1, export_collection),
            add_tapered_panel("KV_MantleBack.Right", (0.115, 0.142, 1.315), 0.190, 0.105, 0.340, 0.048, (math.radians(-7), math.radians(-5), math.radians(5)), cloth, {"KV_chest": 0.35, "KV_spine_02": 0.65}, 1, export_collection),
            add_tapered_panel("KV_HipPanel.Left", (-0.245, 0.015, 0.775), 0.205, 0.125, 0.365, 0.080, (0, math.radians(-4), math.radians(-8)), cloth, {"KV_hips": 0.6, "KV_thigh.L": 0.4}, 1, export_collection),
            add_tapered_panel("KV_HipPanel.Right", (0.150, 0.105, 0.800), 0.170, 0.095, 0.305, 0.060, (math.radians(4), math.radians(2), math.radians(7)), cloth, {"KV_hips": 0.7, "KV_thigh.R": 0.3}, 1, export_collection),
        ]
    )

    for side, sign in (("L", -1.0), ("R", 1.0)):
        components.extend(
            [
                add_segment(f"KV_UpperArm.{side}", (0.32 * sign, 0, 1.43), (0.56 * sign, 0, 1.33), (0.105, 0.095), cloth, {f"KV_upper_arm.{side}": 0.8, f"KV_upper_arm_twist.{side}": 0.2}, 1, export_collection),
                add_segment(f"KV_UpperArmTwist.{side}", (0.54 * sign, 0, 1.34), (0.70 * sign, 0, 1.25), (0.098, 0.090), cloth, {f"KV_upper_arm.{side}": 0.2, f"KV_upper_arm_twist.{side}": 0.8}, 1, export_collection),
                add_segment(f"KV_Thigh.{side}", (0.16 * sign, 0, 0.90), (0.172 * sign, 0, 0.67), (0.135, 0.125), cloth, {f"KV_thigh.{side}": 0.8, f"KV_thigh_twist.{side}": 0.2}, 1, export_collection, 18, 12),
                add_segment(f"KV_ThighTwist.{side}", (0.17 * sign, 0, 0.68), (0.176 * sign, 0, 0.52), (0.125, 0.115), cloth, {f"KV_thigh.{side}": 0.2, f"KV_thigh_twist.{side}": 0.8}, 1, export_collection, 18, 12),
                add_segment(f"KV_ShinUnder.{side}", (0.176 * sign, 0.005, 0.52), (0.18 * sign, -0.005, 0.15), (0.105, 0.095), cloth, {f"KV_shin.{side}": 0.55, f"KV_shin_twist.{side}": 0.45}, 1, export_collection, 16, 10),
            ]
        )

    # Rigid protection, broad gloves, asymmetric knee, belt, and wedge footwear.
    for side, sign in (("L", -1.0), ("R", 1.0)):
        components.extend(
            [
                add_segment(f"KV_ForearmGuard.{side}", (0.67 * sign, 0, 1.26), (0.93 * sign, -0.005, 1.105), (0.112, 0.095), metal, {f"KV_forearm.{side}": 0.45, f"KV_forearm_twist.{side}": 0.55}, 2, export_collection, 18, 12),
                add_ellipsoid(f"KV_Elbow.{side}", (0.685 * sign, 0, 1.255), (0.120, 0.105, 0.118), metal, {f"KV_upper_arm_twist.{side}": 0.45, f"KV_forearm.{side}": 0.55}, 2, export_collection, 16, 10),
                add_box(f"KV_GloveCuff.{side}", (0.935 * sign, -0.005, 1.105), (0.155, 0.175, 0.145), (0, math.radians(4 * sign), math.radians(7 * sign)), metal, {f"KV_hand.{side}": 0.75, f"KV_forearm_twist.{side}": 0.25}, 2, export_collection),
                add_segment(f"KV_ShinGuard.{side}", (0.176 * sign, -0.055, 0.52), (0.18 * sign, -0.065, 0.15), (0.120, 0.100), metal, {f"KV_shin.{side}": 0.45, f"KV_shin_twist.{side}": 0.55}, 2, export_collection, 18, 12),
                add_ellipsoid(f"KV_Ankle.{side}", (0.18 * sign, -0.02, 0.155), (0.115, 0.105, 0.115), metal, {f"KV_foot.{side}": 0.65, f"KV_shin_twist.{side}": 0.35}, 2, export_collection, 16, 10),
                add_box(f"KV_BootUpper.{side}", (0.18 * sign, -0.075, 0.120), (0.235, 0.275, 0.205), (math.radians(-4), 0, 0), metal, {f"KV_foot.{side}": 1}, 2, export_collection),
                add_box(f"KV_ToeCap.{side}", (0.18 * sign, -0.225, 0.072), (0.245, 0.260, 0.105), (math.radians(-2), 0, 0), metal, {f"KV_toe.{side}": 1}, 2, export_collection),
                add_box(f"KV_WedgeSole.{side}", (0.18 * sign, -0.115, 0.035), (0.250, 0.430, 0.070), (0, 0, 0), metal, {f"KV_foot.{side}": 0.55, f"KV_toe.{side}": 0.45}, 2, export_collection, 0.06),
            ]
        )
    components.extend(
        [
            add_box("KV_LeftScapular", (-0.345, 0.018, 1.472), (0.315, 0.285, 0.165), (0, math.radians(-14), math.radians(-18)), metal, {"KV_clavicle.L": 0.75, "KV_chest": 0.25}, 2, export_collection),
            add_box("KV_RightShoulderPlate", (0.305, 0.020, 1.445), (0.215, 0.220, 0.100), (0, math.radians(8), math.radians(10)), metal, {"KV_clavicle.R": 0.8, "KV_chest": 0.2}, 2, export_collection),
            add_box("KV_Belt", (0, -0.005, 0.995), (0.560, 0.305, 0.105), (0, 0, 0), metal, {"KV_hips": 0.7, "KV_spine": 0.3}, 2, export_collection, 0.08),
            add_box("KV_LeftKneeGuard", (-0.178, -0.105, 0.520), (0.230, 0.085, 0.230), (math.radians(8), 0, math.radians(-4)), metal, {"KV_shin.L": 0.65, "KV_thigh_twist.L": 0.35}, 2, export_collection),
        ]
    )

    components.extend(
        [
            add_tapered_panel("KV_CollarInlay", (-0.248, -0.067, 1.530), 0.080, 0.115, 0.205, 0.020, (0, math.radians(-12), math.radians(-13)), accent, {"KV_clavicle.L": 0.6, "KV_chest": 0.4}, 3, export_collection),
            add_box("KV_ChestDiagonalInlay", (0.050, -0.180, 1.365), (0.070, 0.025, 0.285), (0, math.radians(-22), 0), accent, {"KV_chest": 0.65, "KV_spine_02": 0.35}, 3, export_collection, 0.10),
            add_box("KV_BeltInlay", (0.125, -0.162, 0.995), (0.180, 0.025, 0.055), (0, 0, math.radians(4)), accent, {"KV_hips": 1}, 3, export_collection, 0.10),
            add_box("KV_RightForearmInlay", (0.805, -0.100, 1.185), (0.185, 0.025, 0.060), (0, math.radians(-30), math.radians(-24)), accent, {"KV_forearm_twist.R": 1}, 3, export_collection, 0.10),
            add_box("KV_LeftShinInlay", (-0.180, -0.160, 0.335), (0.105, 0.025, 0.215), (0, 0, 0), accent, {"KV_shin_twist.L": 1}, 3, export_collection, 0.10),
        ]
    )

    degenerate_components = [
        component.name
        for component in components
        if any(polygon.area <= 1e-10 for polygon in component.data.polygons)
    ]
    if degenerate_components:
        raise RuntimeError(
            "Component contains a degenerate face: " + ", ".join(degenerate_components)
        )

    bpy.ops.object.select_all(action="DESELECT")
    components.sort(key=lambda obj: (int(obj["kv_material_order"]), obj.name))
    for component in components:
        component.select_set(True)
    bpy.context.view_layer.objects.active = components[0]
    bpy.ops.object.join()
    mesh_object = bpy.context.object
    mesh_object.name = "KV_FighterMesh"
    mesh_object.data.name = "KV_FighterMeshData"
    mesh_object["asset_id"] = ASSET_ID
    mesh_object["topology"] = "closed-modular-deformation-reviewed"

    old_names = [slot.material.name for slot in mesh_object.material_slots]
    polygon_material_names = [old_names[polygon.material_index] for polygon in mesh_object.data.polygons]
    mesh_object.data.materials.clear()
    for material in materials:
        mesh_object.data.materials.append(material)
    name_to_index = {material.name: index for index, material in enumerate(materials)}
    for polygon, material_name in zip(mesh_object.data.polygons, polygon_material_names, strict=True):
        polygon.material_index = name_to_index[material_name]

    while mesh_object.data.uv_layers:
        mesh_object.data.uv_layers.remove(mesh_object.data.uv_layers[0])
    uv_layer = mesh_object.data.uv_layers.new(name="KV_UV0")
    tile_offsets = [(0.0, 0.0), (0.5, 0.0), (0.0, 0.5), (0.5, 0.5)]
    projected = [(v.co.x + 0.31 * v.co.y + 0.17 * v.co.z, 0.11 * v.co.x + 0.73 * v.co.y + 0.41 * v.co.z) for v in mesh_object.data.vertices]
    min_u, max_u = min(v[0] for v in projected), max(v[0] for v in projected)
    min_v, max_v = min(v[1] for v in projected), max(v[1] for v in projected)
    span_u, span_v = max(0.001, max_u - min_u), max(0.001, max_v - min_v)
    for polygon in mesh_object.data.polygons:
        offset_u, offset_v = tile_offsets[polygon.material_index]
        for loop_index in polygon.loop_indices:
            vertex_index = mesh_object.data.loops[loop_index].vertex_index
            raw_u, raw_v = projected[vertex_index]
            uv_layer.data[loop_index].uv = (
                offset_u + 0.055 + 0.39 * ((raw_u - min_u) / span_u),
                offset_v + 0.055 + 0.39 * ((raw_v - min_v) / span_v),
            )

    modifier = mesh_object.modifiers.new("KV_ArmatureDeform", "ARMATURE")
    modifier.object = armature
    modifier.use_deform_preserve_volume = True
    mesh_object.parent = armature
    mesh_object.matrix_parent_inverse = armature.matrix_world.inverted()
    bpy.context.view_layer.objects.active = mesh_object
    mesh_object.select_set(False)
    return mesh_object


def reset_pose(armature: bpy.types.Object) -> None:
    for pose_bone in armature.pose.bones:
        pose_bone.rotation_mode = "XYZ"
        pose_bone.location = (0, 0, 0)
        pose_bone.rotation_euler = Euler((0, 0, 0), "XYZ")
        pose_bone.scale = (1, 1, 1)


def key_pose(
    armature: bpy.types.Object,
    frame: int,
    rotations: dict[str, tuple[float, float, float]] | None = None,
    locations: dict[str, tuple[float, float, float]] | None = None,
) -> None:
    reset_pose(armature)
    for bone_name, degrees in (rotations or {}).items():
        armature.pose.bones[bone_name].rotation_euler = Euler(tuple(math.radians(value) for value in degrees), "XYZ")
    for bone_name, location in (locations or {}).items():
        armature.pose.bones[bone_name].location = location
    for pose_bone in armature.pose.bones:
        pose_bone.keyframe_insert(data_path="location", frame=frame, group=pose_bone.name)
        pose_bone.keyframe_insert(data_path="rotation_euler", frame=frame, group=pose_bone.name)
        pose_bone.keyframe_insert(data_path="scale", frame=frame, group=pose_bone.name)


def create_action(
    armature: bpy.types.Object,
    semantic: str,
    keyframes: Iterable[tuple[int, dict[str, tuple[float, float, float]], dict[str, tuple[float, float, float]]]],
) -> bpy.types.Action:
    spec = CLIP_SPECS[semantic]
    action = bpy.data.actions.new(spec["action"])
    action.use_fake_user = True
    action["kv_semantic"] = semantic
    action["kv_loop"] = bool(spec["loop"])
    action["kv_runtime"] = bool(spec["runtime"])
    action["kv_markers"] = json.dumps(spec.get("markers", {}), sort_keys=True)
    armature.animation_data.action = action
    for frame, rotations, locations in keyframes:
        key_pose(armature, frame, rotations, locations)
    return action


def mirror_pose(pose: dict[str, tuple[float, float, float]]) -> dict[str, tuple[float, float, float]]:
    return {name: tuple(-value for value in values) for name, values in pose.items()}


def create_actions(armature: bpy.types.Object) -> None:
    armature.animation_data_create()
    left_guard = {
        "KV_chest": (6, 0, -3),
        "KV_upper_arm.L": (15, -8, -42),
        "KV_forearm.L": (0, 5, -72),
        "KV_hand.L": (4, 0, -10),
        "KV_upper_arm.R": (-12, 6, 34),
        "KV_forearm.R": (0, -4, 64),
        "KV_hand.R": (-3, 0, 8),
    }
    create_action(
        armature,
        "idle",
        [
            (1, {"KV_hips": (0, 0, -7), "KV_chest": (2, 0, 8), "KV_upper_arm.L": (9, 0, -17), "KV_forearm.L": (0, 0, -34), "KV_upper_arm.R": (-7, 0, 15), "KV_forearm.R": (0, 0, 30)}, {}),
            (16, {"KV_hips": (0, 0, -6), "KV_chest": (3, 0, 7), "KV_forearm.L": (0, 0, -37), "KV_forearm.R": (0, 0, 33)}, {"KV_hips": (0, 0, 0.008)}),
            (31, {"KV_hips": (0, 0, -7), "KV_chest": (1, 0, 9), "KV_head": (-2, 0, -2)}, {"KV_hips": (0, 0, 0.014)}),
            (46, {"KV_hips": (0, 0, -8), "KV_chest": (2, 0, 8), "KV_forearm.L": (0, 0, -32), "KV_forearm.R": (0, 0, 28)}, {"KV_hips": (0, 0, 0.006)}),
            (61, {"KV_hips": (0, 0, -7), "KV_chest": (2, 0, 8), "KV_upper_arm.L": (9, 0, -17), "KV_forearm.L": (0, 0, -34), "KV_upper_arm.R": (-7, 0, 15), "KV_forearm.R": (0, 0, 30)}, {}),
        ],
    )
    forward_a = {"KV_chest": (4, 0, 4), "KV_upper_arm.L": (20, 0, -5), "KV_upper_arm.R": (-18, 0, 5), "KV_thigh.L": (-27, 0, 0), "KV_thigh.R": (24, 0, 0), "KV_shin.L": (22, 0, 0), "KV_foot.R": (-8, 0, 0)}
    forward_b = mirror_pose(forward_a)
    create_action(armature, "forward", [(1, forward_a, {}), (7, {"KV_chest": (3, 0, 3)}, {"KV_hips": (0, 0, 0.027)}), (13, forward_b, {}), (19, {"KV_chest": (3, 0, 3)}, {"KV_hips": (0, 0, 0.027)}), (25, forward_a, {})])
    backward_a = {"KV_chest": (-3, 0, 5), "KV_upper_arm.L": (-13, 0, -8), "KV_upper_arm.R": (12, 0, 8), "KV_thigh.L": (18, 0, 0), "KV_thigh.R": (-17, 0, 0), "KV_shin.R": (16, 0, 0), "KV_foot.L": (7, 0, 0)}
    backward_b = mirror_pose(backward_a)
    create_action(armature, "backward", [(1, backward_a, {}), (9, {"KV_chest": (-2, 0, 5)}, {"KV_hips": (0, 0, 0.018)}), (16, backward_b, {}), (24, {"KV_chest": (-2, 0, 5)}, {"KV_hips": (0, 0, 0.018)}), (31, backward_a, {})])
    for semantic, direction in (("strafeLeft", -1), ("strafeRight", 1)):
        lateral = {"KV_hips": (0, direction * 5, direction * -3), "KV_chest": (0, direction * -4, direction * 5), "KV_thigh.L": (0, direction * 11, 0), "KV_thigh.R": (0, direction * -10, 0), "KV_upper_arm.L": (0, direction * -5, -12), "KV_upper_arm.R": (0, direction * 5, 12)}
        create_action(armature, semantic, [(1, lateral, {}), (8, {}, {"KV_hips": (direction * 0.016, 0, 0.018)}), (15, mirror_pose(lateral), {}), (22, {}, {"KV_hips": (direction * 0.016, 0, 0.018)}), (29, lateral, {})])
    create_action(armature, "turn", [(1, {"KV_hips": (0, 0, -9), "KV_spine_02": (0, 0, 7), "KV_chest": (0, 0, 12), "KV_foot.L": (0, 0, 6)}, {}), (7, {}, {}), (13, {"KV_hips": (0, 0, 9), "KV_spine_02": (0, 0, -7), "KV_chest": (0, 0, -12), "KV_foot.R": (0, 0, -6)}, {}), (19, {}, {}), (25, {"KV_hips": (0, 0, -9), "KV_spine_02": (0, 0, 7), "KV_chest": (0, 0, 12), "KV_foot.L": (0, 0, 6)}, {})])
    create_action(armature, "light", [(1, {}, {}), (4, {"KV_hips": (0, 0, -9), "KV_chest": (0, 0, -14), "KV_upper_arm.L": (15, 9, -42), "KV_forearm.L": (0, 0, -66), "KV_upper_arm.R": (8, 4, -18)}, {}), (6, {"KV_hips": (0, 0, 7), "KV_spine_02": (0, 0, 9), "KV_chest": (0, 0, 20), "KV_upper_arm.L": (-7, -5, 84), "KV_forearm.L": (0, 0, -7), "KV_hand.L": (0, 8, 3)}, {}), (8, {"KV_chest": (0, 0, 9), "KV_upper_arm.L": (0, 0, 44), "KV_forearm.L": (0, 0, -22)}, {}), (14, {}, {})])
    create_action(armature, "heavy", [(1, {}, {}), (10, {"KV_hips": (0, 0, -17), "KV_spine_02": (0, 0, -12), "KV_chest": (0, 0, -30), "KV_upper_arm.R": (10, 5, -76), "KV_forearm.R": (0, 0, -58), "KV_upper_arm.L": (8, 0, -38)}, {}), (13, {"KV_hips": (0, 0, 14), "KV_spine_02": (0, 0, 15), "KV_chest": (0, 0, 34), "KV_upper_arm.R": (-12, -4, 88), "KV_forearm.R": (0, 0, -6), "KV_hand.R": (0, -8, 6), "KV_thigh.R": (-9, 0, 0)}, {}), (16, {"KV_chest": (0, 0, 16), "KV_upper_arm.R": (0, 0, 52), "KV_forearm.R": (0, 0, -20)}, {}), (28, {}, {})])
    create_action(armature, "block", [(1, left_guard, {}), (16, {**left_guard, "KV_chest": (9, 0, -4), "KV_head": (-2, 0, 2)}, {"KV_hips": (0, 0, -0.012)}), (31, left_guard, {})])
    create_action(armature, "blockedHit", [(1, left_guard, {}), (5, {**left_guard, "KV_chest": (14, 0, -12), "KV_head": (7, 0, 11), "KV_forearm.L": (0, 7, -79)}, {"KV_hips": (0, 0, -0.025)}), (12, left_guard, {})])
    create_action(armature, "guardBreak", [(1, left_guard, {}), (7, {"KV_chest": (17, 0, -14), "KV_head": (9, 0, 13), "KV_upper_arm.L": (22, 0, -72), "KV_forearm.L": (0, 0, -20), "KV_upper_arm.R": (-20, 0, 70), "KV_forearm.R": (0, 0, 22)}, {"KV_hips": (0, 0, -0.035)}), (12, {"KV_chest": (10, 0, -7), "KV_upper_arm.L": (12, 0, -38), "KV_upper_arm.R": (-11, 0, 36)}, {}), (18, {}, {})])
    hit_left = {"KV_hips": (3, -7, 6), "KV_spine_02": (13, -8, -7), "KV_chest": (20, -12, -18), "KV_head": (10, -10, 15), "KV_upper_arm.L": (18, 0, -28), "KV_upper_arm.R": (-10, 0, 19)}
    hit_right = {name: (values[0], -values[1], -values[2]) for name, values in hit_left.items()}
    create_action(armature, "hitLeft", [(1, {}, {}), (6, hit_left, {"KV_hips": (-0.018, 0, -0.012)}), (10, {"KV_chest": (8, -4, -7), "KV_head": (4, -3, 6)}, {}), (15, {}, {})])
    create_action(armature, "hitRight", [(1, {}, {}), (6, hit_right, {"KV_hips": (0.018, 0, -0.012)}), (10, {"KV_chest": (8, 4, 7), "KV_head": (4, 3, -6)}, {}), (15, {}, {})])
    create_action(armature, "knockout", [(1, {}, {}), (10, {"KV_hips": (18, 0, 8), "KV_spine_02": (12, 0, -8), "KV_chest": (27, 0, -18), "KV_upper_arm.L": (24, 0, -22), "KV_upper_arm.R": (-20, 0, 27)}, {"KV_hips": (0, 0, -0.08)}), (24, {"KV_hips": (72, 0, 8), "KV_spine": (22, 0, 0), "KV_chest": (25, 0, -18), "KV_thigh.L": (-34, 0, 0), "KV_thigh.R": (-20, 0, 0), "KV_shin.L": (22, 0, 0)}, {"KV_hips": (0, 0.08, -0.43)}), (38, {"KV_hips": (86, 0, 5), "KV_spine": (15, 0, 0), "KV_chest": (13, 0, -11), "KV_thigh.L": (-39, 0, 0), "KV_thigh.R": (-25, 0, 0), "KV_foot.L": (9, 0, 0)}, {"KV_hips": (0, 0.10, -0.65)})])
    create_action(armature, "reset", [(1, {"KV_hips": (72, 0, 3), "KV_spine": (17, 0, 0), "KV_thigh.L": (-32, 0, 0), "KV_thigh.R": (-24, 0, 0)}, {"KV_hips": (0, 0.08, -0.56)}), (10, {"KV_hips": (42, 0, 0), "KV_spine": (22, 0, 0), "KV_thigh.L": (-22, 0, 0), "KV_thigh.R": (-14, 0, 0), "KV_upper_arm.L": (15, 0, -20)}, {"KV_hips": (0, 0.04, -0.24)}), (20, {"KV_hips": (12, 0, -4), "KV_spine": (9, 0, 0), "KV_chest": (4, 0, 5)}, {"KV_hips": (0, 0, -0.045)}), (28, {}, {})])
    create_action(armature, "victory", [(1, {}, {}), (14, {"KV_hips": (0, 0, -5), "KV_chest": (0, 0, 8), "KV_upper_arm.L": (-24, -4, -76), "KV_forearm.L": (0, 0, -10), "KV_hand.L": (0, 8, 0), "KV_head": (-4, 0, -6)}, {}), (30, {"KV_chest": (-3, 0, 5), "KV_upper_arm.L": (-44, -8, -92), "KV_forearm.L": (0, 0, -5), "KV_hand.L": (0, 10, 0), "KV_upper_arm.R": (8, 0, 20), "KV_forearm.R": (0, 0, 30)}, {}), (45, {"KV_chest": (-2, 0, 5), "KV_upper_arm.L": (-40, -6, -88), "KV_forearm.L": (0, 0, -8), "KV_head": (-2, 0, -5)}, {}), (54, {"KV_chest": (-3, 0, 5), "KV_upper_arm.L": (-44, -8, -92), "KV_forearm.L": (0, 0, -5), "KV_hand.L": (0, 10, 0), "KV_upper_arm.R": (8, 0, 20), "KV_forearm.R": (0, 0, 30)}, {})])
    create_action(armature, "defeat", [(1, {}, {}), (12, {"KV_hips": (18, 0, 3), "KV_spine": (12, 0, 0), "KV_chest": (18, 0, -8), "KV_head": (16, 0, 5), "KV_upper_arm.L": (12, 0, -18), "KV_upper_arm.R": (-10, 0, 16)}, {"KV_hips": (0, 0, -0.10)}), (28, {"KV_hips": (40, 0, 2), "KV_spine": (25, 0, 0), "KV_chest": (25, 0, -8), "KV_thigh.L": (-28, 0, 0), "KV_thigh.R": (-22, 0, 0), "KV_shin.L": (52, 0, 0), "KV_shin.R": (48, 0, 0)}, {"KV_hips": (0, 0.02, -0.34)}), (46, {"KV_hips": (46, 0, 2), "KV_spine": (27, 0, 0), "KV_chest": (26, 0, -9), "KV_head": (18, 0, 4), "KV_thigh.L": (-30, 0, 0), "KV_thigh.R": (-24, 0, 0), "KV_shin.L": (58, 0, 0), "KV_shin.R": (52, 0, 0)}, {"KV_hips": (0, 0.03, -0.39)})])
    create_action(armature, "validation", [(1, {}, {}), (16, left_guard, {}), (31, {"KV_chest": (0, 0, 20), "KV_upper_arm.R": (0, 0, 86), "KV_forearm.R": (0, 0, -8), "KV_thigh.L": (-20, 0, 0), "KV_thigh.R": (16, 0, 0), "KV_hand.R": (0, -8, 5)}, {}), (46, {"KV_hips": (18, 0, 0), "KV_spine_02": (12, 12, 0), "KV_upper_arm.L": (-45, 20, -35), "KV_forearm.L": (0, 35, -90), "KV_thigh.L": (-48, 10, 0), "KV_thigh.R": (-45, -10, 0), "KV_shin.L": (70, 0, 0), "KV_shin.R": (66, 0, 0), "KV_foot.L": (16, 0, 0), "KV_thumb.R": (0, 20, 15)}, {"KV_hips": (0, 0, -0.20)}), (61, {}, {})])
    armature.animation_data.action = bpy.data.actions[CLIP_SPECS["idle"]["action"]]
    bpy.context.scene.frame_set(1)


def create_render_environment(render_collection: bpy.types.Collection) -> None:
    shared.create_render_environment(render_collection)
    for obj in render_collection.objects:
        if obj.name.startswith("PV_RENDER"):
            obj.name = obj.name.replace("PV_RENDER", "KV_RENDER", 1)


def extract_pose(armature: bpy.types.Object, semantic: str, frame: int) -> tuple[dict[str, tuple[float, float, float]], dict[str, tuple[float, float, float]]]:
    armature.animation_data.action = bpy.data.actions[CLIP_SPECS[semantic]["action"]]
    bpy.context.scene.frame_set(frame)
    rotations = {bone.name: tuple(math.degrees(value) for value in bone.rotation_euler) for bone in armature.pose.bones}
    locations = {bone.name: tuple(bone.location) for bone in armature.pose.bones}
    return rotations, locations


def duplicate_for_render(
    armature: bpy.types.Object,
    mesh: bpy.types.Object,
    collection: bpy.types.Collection,
    name: str,
    location: tuple[float, float, float],
    rotation_z: float,
    semantic: str | None = None,
    frame: int = 1,
    silhouette: bool = False,
    wireframe: bool = False,
) -> list[bpy.types.Object]:
    rotations, locations = ({}, {}) if semantic is None else extract_pose(armature, semantic, frame)
    created = shared.duplicate_fighter_for_render(armature, mesh, collection, name, location, rotation_z, rotations, locations)
    mesh_copy = created[-1]
    if silhouette:
        material = bpy.data.materials.get("KV_RENDER_Silhouette") or bpy.data.materials.new("KV_RENDER_Silhouette")
        material.diffuse_color = (0.005, 0.006, 0.008, 1)
        mesh_copy.data.materials.clear()
        mesh_copy.data.materials.append(material)
        for polygon in mesh_copy.data.polygons:
            polygon.material_index = 0
    if wireframe:
        clay = bpy.data.materials.get("KV_RENDER_Clay") or bpy.data.materials.new("KV_RENDER_Clay")
        clay.diffuse_color = (0.38, 0.44, 0.48, 1)
        mesh_copy.data.materials.clear()
        mesh_copy.data.materials.append(clay)
        for polygon in mesh_copy.data.polygons:
            polygon.material_index = 0
        overlay = mesh_copy.copy()
        overlay.data = mesh_copy.data.copy()
        overlay.name = f"{name}_WireOverlay"
        collection.objects.link(overlay)
        overlay.parent = created[0]
        for modifier in overlay.modifiers:
            if modifier.type == "ARMATURE":
                modifier.object = created[1]
        wire_material = bpy.data.materials.get("KV_RENDER_Wire") or bpy.data.materials.new("KV_RENDER_Wire")
        wire_material.diffuse_color = (0.006, 0.008, 0.011, 1)
        overlay.data.materials.clear()
        overlay.data.materials.append(wire_material)
        for polygon in overlay.data.polygons:
            polygon.material_index = 0
        wire = overlay.modifiers.new("KV_RENDER_Wireframe", "WIREFRAME")
        wire.thickness = 0.0022
        wire.use_replace = True
        created.append(overlay)
    return created


def render_sheet(
    path: Path,
    armature: bpy.types.Object,
    mesh: bpy.types.Object,
    render_collection: bpy.types.Collection,
    kind: str,
) -> None:
    scene = bpy.context.scene
    created: list[bpy.types.Object] = []
    armature.hide_render = True
    mesh.hide_render = True
    if kind in {"turnaround", "concept"}:
        angles = [0, math.radians(90), math.radians(180), math.radians(270)]
        for index, angle in enumerate(angles):
            created.extend(duplicate_for_render(armature, mesh, render_collection, f"KV_RENDER_{kind}_{index}", (-3.3 + index * 2.2, 0, 0), angle, "idle", 1, silhouette=(kind == "concept" and index == 3)))
    elif kind == "wireframe":
        for index, angle in enumerate((0, math.radians(-35), math.radians(180))):
            created.extend(duplicate_for_render(armature, mesh, render_collection, f"KV_RENDER_Wire_{index}", (-2.3 + index * 2.3, 0, 0), angle, wireframe=True))
    elif kind == "deformation":
        poses = [(None, 1), ("block", 16), ("heavy", 13), ("validation", 46)]
        for index, (semantic, frame) in enumerate(poses):
            created.extend(duplicate_for_render(armature, mesh, render_collection, f"KV_RENDER_Deform_{index}", (-3.3 + index * 2.2, 0, 0), 0, semantic, frame))
    elif kind == "animation":
        poses = [("forward", 7), ("backward", 9), ("light", 6), ("heavy", 13), ("hitLeft", 6), ("victory", 30)]
        for index, (semantic, frame) in enumerate(poses):
            created.extend(duplicate_for_render(armature, mesh, render_collection, f"KV_RENDER_Anim_{index}", (-4.5 + index * 1.8, 0, 0), 0, semantic, frame))
    else:
        raise RuntimeError(f"Unknown render sheet kind {kind}")

    camera_data = bpy.data.cameras.new(f"KV_RENDER_{kind}_CameraData")
    camera = bpy.data.objects.new(f"KV_RENDER_{kind}_Camera", camera_data)
    camera.location = (0, -16.5 if kind == "animation" else -13.5, 2.8)
    camera_data.lens = 58
    shared.look_at(camera, Vector((0, 0, 0.98)))
    render_collection.objects.link(camera)
    scene.camera = camera
    created.append(camera)
    scene.render.resolution_x = 1152 if kind == "animation" else 1024
    scene.render.resolution_y = 480 if kind == "animation" else 512
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)

    for obj in reversed(created):
        if obj.name not in bpy.data.objects:
            continue
        data = obj.data
        bpy.data.objects.remove(obj, do_unlink=True)
        if data is not None and data.users == 0:
            if isinstance(data, bpy.types.Mesh):
                bpy.data.meshes.remove(data)
            elif isinstance(data, bpy.types.Armature):
                bpy.data.armatures.remove(data)
            elif isinstance(data, bpy.types.Camera):
                bpy.data.cameras.remove(data)
    armature.hide_render = False
    mesh.hide_render = False


def rig_validation(mesh: bpy.types.Object, armature: bpy.types.Object) -> dict[str, Any]:
    deform_bones = {bone.name for bone in armature.data.bones if bone.use_deform}
    group_names = {group.index: group.name for group in mesh.vertex_groups}
    unweighted = excess = non_normalized = 0
    maximum = 0
    unknown: set[str] = set()
    for vertex in mesh.data.vertices:
        weights = [group for group in vertex.groups if group.weight > 1e-8]
        maximum = max(maximum, len(weights))
        if not weights:
            unweighted += 1
            continue
        if len(weights) > 4:
            excess += 1
        if abs(sum(group.weight for group in weights) - 1.0) > 0.001:
            non_normalized += 1
        for weight in weights:
            name = group_names.get(weight.group, "")
            if name not in deform_bones:
                unknown.add(name)
    return {
        "armature": armature.name,
        "rootBone": "KV_root",
        "bones": [bone.name for bone in armature.data.bones],
        "deformBones": len(deform_bones),
        "hierarchy": {bone.name: bone.parent.name if bone.parent else None for bone in armature.data.bones},
        "unweightedVertices": unweighted,
        "excessInfluenceVertices": excess,
        "nonNormalizedVertices": non_normalized,
        "maximumInfluences": maximum,
        "unknownWeightGroups": sorted(unknown),
    }


def action_validation() -> list[dict[str, Any]]:
    animations = []
    for semantic, spec in CLIP_SPECS.items():
        action = bpy.data.actions.get(spec["action"])
        if action is None:
            continue
        start, end = action.frame_range
        animations.append(
            {
                "semantic": semantic,
                "action": action.name,
                "frameStart": start,
                "frameEnd": end,
                "durationSeconds": (end - start) / FRAME_RATE,
                "loop": bool(spec["loop"]),
                "runtime": bool(spec["runtime"]),
                "priority": int(spec["priority"]),
                "markers": spec.get("markers", {}),
                "rootTranslationMeters": 0.0,
                "rootYawDegrees": 0.0,
            }
        )
    return animations


def collect_source_validation(mesh: bpy.types.Object, armature: bpy.types.Object) -> tuple[dict[str, Any], list[str]]:
    geometry = shared.mesh_validation(mesh)
    rig = rig_validation(mesh, armature)
    animations = action_validation()
    findings: list[str] = []
    if geometry["nonManifoldEdges"] != 0:
        findings.append("non-manifold edges")
    if geometry["degenerateFaces"] != 0:
        findings.append(f"degenerate faces ({geometry['degenerateFaces']})")
    if geometry["looseVertices"] != 0:
        findings.append("loose vertices")
    if geometry["materialSlots"] > 5:
        findings.append("material slot budget")
    if geometry["sourceTriangles"] > 20000 or geometry["sourceVertices"] > 14000:
        findings.append("source geometry budget")
    if abs(geometry["heightMeters"] - TARGET_HEIGHT) > 0.02:
        findings.append(
            f"height budget ({geometry['heightMeters']:.6f} m; bounds={geometry['bounds']})"
        )
    if geometry["unappliedTransform"]:
        findings.append("unapplied mesh transform")
    if rig["deformBones"] > 48:
        findings.append("deform bone budget")
    if rig["unweightedVertices"] or rig["excessInfluenceVertices"] or rig["maximumInfluences"] > 4:
        findings.append("influence budget")
    if rig["nonNormalizedVertices"]:
        findings.append("non-normalized weights")
    if rig["unknownWeightGroups"]:
        findings.append("unknown weight groups")
    missing_bones = sorted(set(REQUIRED_BONES) - set(rig["bones"]))
    if missing_bones:
        findings.append(f"missing bones: {', '.join(missing_bones)}")
    found_actions = {animation["action"] for animation in animations}
    missing_actions = sorted(spec["action"] for spec in CLIP_SPECS.values() if spec["action"] not in found_actions)
    if missing_actions:
        findings.append(f"missing actions: {', '.join(missing_actions)}")
    for image in bpy.data.images:
        if not image.name.startswith("KV_TEX_"):
            continue
        if image.packed_file is None:
            findings.append(f"unpacked image: {image.name}")
        if not image.filepath.startswith("//"):
            findings.append(f"non-relative image path: {image.name}")
    return {"geometry": geometry, "rig": rig, "animations": animations}, findings


def glb_validation(path: Path) -> tuple[dict[str, Any], list[str]]:
    document, binary_bytes = shared.parse_glb(path)
    accessors = document.get("accessors", [])
    primitives = [primitive for mesh in document.get("meshes", []) for primitive in mesh.get("primitives", [])]
    vertices = sum(accessors[primitive["attributes"]["POSITION"]]["count"] for primitive in primitives)
    triangles = sum(accessors[primitive["indices"]]["count"] // 3 for primitive in primitives)
    facts = {
        "bytes": path.stat().st_size,
        "binaryChunkBytes": binary_bytes,
        "scenes": len(document.get("scenes", [])),
        "nodes": len(document.get("nodes", [])),
        "meshes": len(document.get("meshes", [])),
        "primitives": len(primitives),
        "vertices": vertices,
        "triangles": triangles,
        "materials": len(document.get("materials", [])),
        "textures": len(document.get("textures", [])),
        "images": len(document.get("images", [])),
        "skins": len(document.get("skins", [])),
        "animations": len(document.get("animations", [])),
        "animationNames": [animation.get("name") for animation in document.get("animations", [])],
        "nodeNames": [node.get("name") for node in document.get("nodes", [])],
        "externalBuffers": sum(1 for buffer in document.get("buffers", []) if "uri" in buffer),
        "externalImages": sum(1 for image in document.get("images", []) if "uri" in image),
    }
    findings: list[str] = []
    if facts["externalBuffers"] or facts["externalImages"]:
        findings.append("external GLB resource")
    if facts["triangles"] > 20000 or facts["vertices"] > 14000:
        findings.append("GLB geometry budget")
    if facts["primitives"] > 5 or facts["materials"] > 5:
        findings.append("GLB draw/material budget")
    if facts["images"] != 3:
        findings.append("GLB embedded image inventory")
    if facts["skins"] != 1:
        findings.append("GLB skin inventory")
    if facts["bytes"] > 8 * 2**20:
        findings.append("GLB byte budget")
    names = set(facts["nodeNames"])
    animation_names = set(facts["animationNames"])
    for bone in REQUIRED_BONES:
        if bone not in names:
            findings.append(f"GLB bone missing: {bone}")
    for spec in CLIP_SPECS.values():
        if spec["runtime"] and spec["action"] not in animation_names:
            findings.append(f"GLB animation missing: {spec['action']}")
    return facts, findings


def clip_manifest(validation: dict[str, Any]) -> dict[str, Any]:
    entries: dict[str, Any] = {}
    for semantic, spec in CLIP_SPECS.items():
        if not spec["runtime"]:
            continue
        measured = next(animation for animation in validation["animations"] if animation["semantic"] == semantic)
        entries[semantic] = {
            "action": spec["action"],
            "loop": bool(spec["loop"]),
            "durationSeconds": measured["durationSeconds"],
            "blendInSeconds": 0.14 if semantic == "idle" else (0.12 if spec["loop"] else (0.04 if "Hit" in semantic or semantic.startswith("hit") else 0.08)),
            "priority": int(spec["priority"]),
            "rootMotion": "none",
            "rootTranslationMeters": measured["rootTranslationMeters"],
            "rootYawDegrees": measured["rootYawDegrees"],
            "markers": spec.get("markers", {}),
        }
    return entries


def build_manifest(paths: dict[str, Path], validation: dict[str, Any], glb: dict[str, Any]) -> dict[str, Any]:
    root = paths["root"]
    textures = []
    for definition in TEXTURE_DEFINITIONS:
        texture_path = paths["texture_root"] / definition["filename"]
        textures.append({**file_fact(texture_path, root), "semantic": definition["semantic"], "width": TEXTURE_SIZE, "height": TEXTURE_SIZE, "colorSpace": definition["colorSpace"], "embedded": True})
    return {
        "schemaVersion": 2,
        "assetId": ASSET_ID,
        "assetVersion": ASSET_VERSION,
        "pipelineVersion": PIPELINE_VERSION,
        "displayName": "Kestrel Vale",
        "biography": "A former freight-ring marshal who turned load-control discipline into a grounded close-range fighting style.",
        "visualRole": "Asymmetric pressure fighter with an open face, raised left collar, split mantle, broad gloves, and wedge boots.",
        "glb": {**file_fact(paths["glb"], root), "url": "/assets/fighters/kestrel-vale/kestrel-vale.glb"},
        "source": file_fact(paths["source"], root),
        "coordinateSystem": {"unit": "meter", "up": "+Y", "forward": "+Z", "heightMeters": validation["geometry"]["heightMeters"], "rootMotion": "none", "pivot": "ground-between-feet"},
        "bounds": validation["geometry"]["bounds"],
        "geometry": {"meshes": glb["meshes"], "primitives": glb["primitives"], "vertices": glb["vertices"], "triangles": glb["triangles"], "materialSlots": glb["materials"]},
        "textures": textures,
        "skeleton": {"skinName": "KV_Skin", "armatureName": "KV_Armature", "rootBone": "KV_root", "bones": validation["rig"]["bones"], "deformBones": validation["rig"]["deformBones"], "maxInfluences": validation["rig"]["maximumInfluences"], "semanticMap": SEMANTIC_MAP, "prototypeRetargetMap": PROTOTYPE_RETARGET_MAP},
        "clips": clip_manifest(validation),
        "variants": {
            "amber": {"base": [1.0, 0.92, 0.82], "secondary": [1.0, 0.88, 0.68], "accent": [1.0, 0.30, 0.10], "metal": [0.42, 0.27, 0.18], "marker": "solid-chevron", "valueClass": "light-cloth"},
            "cyan": {"base": [0.94, 0.84, 0.76], "secondary": [0.60, 0.70, 0.72], "accent": [0.08, 0.78, 0.70], "metal": [0.68, 0.76, 0.80], "marker": "double-bars", "valueClass": "dark-cloth"},
        },
        "presentation": {"maxHitStopMs": 70, "maxCameraShakeMeters": 0.08, "maxCameraShakeMs": 90, "effectLifetimeMs": 180, "audioHooks": {"light": "impact.light", "heavy": "impact.heavy", "blocked": "impact.blocked"}},
        "fallback": {"type": "capsule", "heightMeters": 2.1, "radiusMeters": 0.48},
        "budgets": {"triangles": 20000, "vertices": 14000, "materialSlots": 5, "deformBones": 48, "maxInfluences": 4, "decodedTextureBytes": 12 * 2**20, "glbBytes": 8 * 2**20, "sourceBytes": 10 * 2**20, "binaryDiffBytes": 20 * 2**20},
        "provenancePath": "assets/fighters/kestrel-vale/provenance.json",
        "validationReportPath": "assets/fighters/kestrel-vale/reports/validation-report.json",
    }


def build_report(paths: dict[str, Path], validation: dict[str, Any], glb: dict[str, Any], findings: list[str]) -> dict[str, Any]:
    root = paths["root"]
    files = [paths["source"], paths["glb"], paths["concept"], paths["turnaround"], paths["wireframe"], paths["deformation"], paths["animation"]]
    files.extend(paths["texture_root"] / definition["filename"] for definition in TEXTURE_DEFINITIONS)
    budgets = [
        {"metric": "sourceTriangles", "actual": validation["geometry"]["sourceTriangles"], "cap": 20000},
        {"metric": "sourceVertices", "actual": validation["geometry"]["sourceVertices"], "cap": 14000},
        {"metric": "glbTriangles", "actual": glb["triangles"], "cap": 20000},
        {"metric": "glbVertices", "actual": glb["vertices"], "cap": 14000},
        {"metric": "materials", "actual": glb["materials"], "cap": 5},
        {"metric": "primitives", "actual": glb["primitives"], "cap": 5},
        {"metric": "deformBones", "actual": validation["rig"]["deformBones"], "cap": 48},
        {"metric": "maximumInfluences", "actual": validation["rig"]["maximumInfluences"], "cap": 4},
        {"metric": "decodedTextureBytes", "actual": 3 * TEXTURE_SIZE * TEXTURE_SIZE * 4, "cap": 12 * 2**20},
        {"metric": "glbBytes", "actual": paths["glb"].stat().st_size, "cap": 8 * 2**20},
        {"metric": "sourceBytes", "actual": paths["source"].stat().st_size, "cap": 10 * 2**20},
    ]
    for budget in budgets:
        budget["pass"] = budget["actual"] <= budget["cap"]
        if not budget["pass"]:
            findings.append(f"budget failed: {budget['metric']}")
    return {
        "schemaVersion": 2,
        "assetId": ASSET_ID,
        "assetVersion": ASSET_VERSION,
        "pipelineVersion": PIPELINE_VERSION,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "tool": {"name": "Blender", "version": bpy.app.version_string, "buildHash": bpy.app.build_hash.decode("ascii"), "execution": "background factory-startup, project scripts, no add-on/MCP/network/credential"},
        "scene": {"unitSystem": bpy.context.scene.unit_settings.system, "unitScale": bpy.context.scene.unit_settings.scale_length, "sourceUp": "+Z", "sourceForward": "-Y", "exportUp": "+Y", "exportForward": "+Z", "fps": FRAME_RATE, "absoluteOrExternalPaths": 0, "hiddenExportObjects": 0},
        "geometry": validation["geometry"],
        "rig": validation["rig"],
        "animations": validation["animations"],
        "materials": {"slots": MATERIAL_NAMES, "workflow": "glTF PBR metallic-roughness", "sourceMaps": [definition["semantic"] for definition in TEXTURE_DEFINITIONS]},
        "export": glb,
        "files": [file_fact(path, root) for path in files],
        "budgets": budgets,
        "findings": sorted(set(findings)),
        "result": "pass" if not findings else "fail",
    }


def provenance_entry(entry_id: str, path: str, category: str, origin: str, creation_method: str, license_name: str, redistribution: str, allowed_use: str, root: Path, notes: str = "") -> dict[str, Any]:
    entry = {"id": entry_id, "path": path, "category": category, "origin": origin, "author": "Mortal Combat project / Codex MK-006B workflow", "creationMethod": creation_method, "sourceVersion": ASSET_VERSION, "license": license_name, "redistribution": redistribution, "allowedUse": allowed_use, "notes": notes}
    if not path.startswith("http"):
        resolved = root / path
        if resolved.exists() and resolved.name != "provenance.json":
            entry["sha256"] = sha256_file(resolved)
    return entry


def build_provenance(paths: dict[str, Path]) -> dict[str, Any]:
    root = paths["root"]
    entries: list[dict[str, Any]] = []
    retained = [
        ("source-blend", paths["source"], "source", "Original model, UVs, rig, normalized weights, and actions generated by reviewed versioned Blender scripts", "Project source and browser derivative"),
        ("runtime-glb", paths["glb"], "export", "Self-contained Blender glTF export from project source", "Browser runtime"),
        ("runtime-manifest", paths["manifest"], "manifest", "Versioned roster manifest builder", "Runtime contract"),
        ("validation-report", paths["report"], "report", "Versioned source/export validation", "Asset validation"),
        ("provenance-self", paths["provenance"], "manifest", "Versioned provenance builder; self checksum intentionally omitted", "Rights review"),
        ("concept-render", paths["concept"], "render", "Blender render of original project source", "Concept and silhouette review"),
        ("turnaround-render", paths["turnaround"], "render", "Blender render of original project source", "Model review"),
        ("wireframe-render", paths["wireframe"], "render", "Blender render of original project source", "Topology review"),
        ("deformation-render", paths["deformation"], "render", "Blender pose render of original project source", "Deformation review"),
        ("animation-render", paths["animation"], "render", "Blender pose render of original project actions", "Motion review"),
    ]
    for entry_id, path, category, method, use in retained:
        entries.append(provenance_entry(entry_id, path.resolve().relative_to(root).as_posix(), category, "deterministic-project-authored", method, "Original project content" if category in {"source", "export", "render"} else "Project metadata", "allowed", use, root))
    for definition in TEXTURE_DEFINITIONS:
        path = paths["texture_root"] / definition["filename"]
        entries.append(provenance_entry(f"texture-{definition['semantic']}", path.resolve().relative_to(root).as_posix(), "texture", "deterministic-project-authored", f"Original numeric {TEXTURE_SIZE}x{TEXTURE_SIZE} {definition['semantic']} atlas", "Original project content", "allowed", "Roster fighter PBR material", root))
    dependency_paths = [
        "tools/blender/build_roster_fighter.py",
        "tools/blender/roster_fighter_pipeline.py",
        "tools/blender/validate_roster_fighter.py",
        "tools/blender/build-roster-fighter.sh",
        "tools/blender/fighter_pipeline.py",
        "tools/blender/README.md",
        "tools/assets/validate-roster-fighter-assets.mjs",
        "tests/evidence/run-two-client.cjs",
        "apps/web/src/game/fighter-definition.ts",
        "apps/web/src/game/fighter-asset-loader.ts",
        "apps/web/src/game/fighter-animation-controller.ts",
        "apps/web/src/game/fighter-presentation.ts",
        "apps/web/src/game/primitive-scene.ts",
    ]
    for repository_path in dependency_paths:
        if (root / repository_path).exists():
            entries.append(provenance_entry(f"dependency-{Path(repository_path).name}", repository_path, "script", "project-authored", "Reviewed versioned build/runtime/validation dependency", "Project repository source", "allowed", "Reproduce, load, present, or validate MK-006B", root, "fighter_pipeline.py is imported only for unchanged generic Blender geometry/export helpers" if repository_path.endswith("fighter_pipeline.py") else ""))
    evidence_root = paths["asset_root"] / "evidence"
    if evidence_root.exists():
        for evidence_path in sorted(evidence_root.glob("mk006b-*.png")):
            entries.append(provenance_entry(f"evidence-{evidence_path.stem}", evidence_path.resolve().relative_to(root).as_posix(), "evidence", "recorded-test-evidence", "Isolated Mac/Windows MK-006B browser capture", "Original project test evidence", "allowed", "Cross-platform review", root))
    evidence_record = root / "tests/evidence/mk006b-2026-08-01.json"
    if evidence_record.exists():
        entries.append(provenance_entry("evidence-record", evidence_record.resolve().relative_to(root).as_posix(), "evidence", "recorded-test-evidence", "Safe machine-readable exact-artifact evidence", "Project metadata", "allowed", "Cross-platform acceptance", root))
    entries.append({"id": "tool-blender-4.5.12", "path": "https://download.blender.org/release/Blender4.5/blender-4.5.12-macos-arm64.dmg", "category": "tool", "origin": "external-tool", "author": "Blender Foundation", "creationMethod": "Official checksum-verified portable distribution; not retained in repository", "sourceVersion": BLENDER_VERSION, "license": "GPL-2.0-or-later tool distribution", "termsUrl": "https://www.blender.org/about/license/", "redistribution": "not-redistributed-tool", "allowedUse": "Offline DCC generation/export", "sha256": "f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0", "notes": "Official arm64 DMG; mounted read-only outside repository"})
    return {"schemaVersion": 2, "assetId": ASSET_ID, "assetVersion": ASSET_VERSION, "policy": {"originalOnly": True, "officialExtractedAssets": False, "paidOrCredentialedServices": False, "externalContentAssets": False, "publicRedistribution": "allowed for every retained content asset"}, "entries": entries}


def refresh_provenance(repository_root: Path) -> dict[str, Any]:
    paths = repository_paths(repository_root)
    provenance = build_provenance(paths)
    write_json(paths["provenance"], provenance)
    return provenance


def build_asset(repository_root: Path) -> dict[str, Any]:
    paths = repository_paths(repository_root)
    ensure_output_directories(paths)
    reset_scene()
    export_collection = bpy.data.collections.new("KV_EXPORT")
    bpy.context.scene.collection.children.link(export_collection)
    render_collection = bpy.data.collections.new("KV_RENDER")
    bpy.context.scene.collection.children.link(render_collection)
    images = create_textures(paths)
    materials = create_materials(images)
    armature = create_armature(export_collection)
    mesh = create_fighter_mesh(export_collection, materials, armature)
    create_actions(armature)
    create_render_environment(render_collection)
    for kind, path_name in (("concept", "concept"), ("turnaround", "turnaround"), ("wireframe", "wireframe"), ("deformation", "deformation"), ("animation", "animation")):
        render_sheet(paths[path_name], armature, mesh, render_collection, kind)
    shared.clean_render_collection(render_collection)
    armature.animation_data.action = bpy.data.actions[CLIP_SPECS["idle"]["action"]]
    bpy.context.scene.frame_set(1)
    validation, findings = collect_source_validation(mesh, armature)
    if findings:
        raise RuntimeError("Source validation failed: " + "; ".join(findings))
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(paths["source"]), check_existing=False)
    shared.export_glb(paths["glb"], mesh, armature)
    glb, glb_findings = glb_validation(paths["glb"])
    findings.extend(glb_findings)
    report = build_report(paths, validation, glb, findings)
    write_json(paths["report"], report)
    manifest = build_manifest(paths, validation, glb)
    write_json(paths["manifest"], manifest)
    provenance = refresh_provenance(repository_root)
    if report["result"] != "pass":
        raise RuntimeError("Export validation failed: " + "; ".join(report["findings"]))
    return {"report": report, "manifest": manifest, "provenance": provenance}


def validate_open_asset(repository_root: Path) -> dict[str, Any]:
    paths = repository_paths(repository_root)
    if Path(bpy.data.filepath).resolve() != paths["source"].resolve():
        raise RuntimeError("Validator must open the retained Kestrel Vale source blend")
    mesh = bpy.data.objects.get("KV_FighterMesh")
    armature = bpy.data.objects.get("KV_Armature")
    if mesh is None or armature is None:
        raise RuntimeError("Retained source is missing KV_FighterMesh or KV_Armature")
    validation, findings = collect_source_validation(mesh, armature)
    glb, glb_findings = glb_validation(paths["glb"])
    findings.extend(glb_findings)
    report = json.loads(paths["report"].read_text(encoding="utf-8"))
    for expected, actual, label in [
        (report.get("geometry"), validation["geometry"], "geometry report drift"),
        (report.get("rig"), validation["rig"], "rig report drift"),
        (report.get("animations"), validation["animations"], "animation report drift"),
        (report.get("export"), glb, "GLB report drift"),
    ]:
        if expected != actual:
            findings.append(label)
    if findings:
        raise RuntimeError("Independent Blender validation failed: " + "; ".join(findings))
    return {"result": "pass", "assetId": ASSET_ID, "source": paths["source"].resolve().relative_to(paths["root"]).as_posix(), "geometry": validation["geometry"], "rig": {"bones": len(validation["rig"]["bones"]), "deformBones": validation["rig"]["deformBones"], "maximumInfluences": validation["rig"]["maximumInfluences"]}, "animations": len(validation["animations"]), "glb": {"bytes": glb["bytes"], "triangles": glb["triangles"]}}
