"""Deterministic MK-006A Blender asset construction and validation.

This module is intentionally self-contained and uses only Blender's bundled API
and Python standard library. It performs no network access and writes only to
the allowlisted prototype asset roots resolved from this reviewed file.
"""

from __future__ import annotations

import hashlib
import json
import math
import struct
from array import array
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable

import bmesh
import bpy
from mathutils import Euler, Vector


ASSET_ID = "prototype-vanguard"
ASSET_VERSION = "1.0.0"
PIPELINE_VERSION = "mk006a-blender-1"
BLENDER_VERSION = "4.5.12"
BLENDER_BUILD_HASH = "84afd5f785f7"
FRAME_RATE = 30
TEXTURE_SIZE = 512

SCRIPT_DIRECTORY = Path(__file__).resolve().parent
EXPECTED_REPOSITORY_ROOT = SCRIPT_DIRECTORY.parents[1]

REQUIRED_BONES = [
    "PV_root",
    "PV_hips",
    "PV_spine",
    "PV_chest",
    "PV_neck",
    "PV_head",
    "PV_clavicle.L",
    "PV_upper_arm.L",
    "PV_forearm.L",
    "PV_hand.L",
    "PV_clavicle.R",
    "PV_upper_arm.R",
    "PV_forearm.R",
    "PV_hand.R",
    "PV_thigh.L",
    "PV_shin.L",
    "PV_foot.L",
    "PV_thigh.R",
    "PV_shin.R",
    "PV_foot.R",
]

CLIP_SPECS: dict[str, dict[str, Any]] = {
    "idle": {"action": "PV_idle", "end": 61, "loop": True, "runtime": True},
    "forward": {
        "action": "PV_locomotion_forward",
        "end": 25,
        "loop": True,
        "runtime": True,
    },
    "backward": {
        "action": "PV_locomotion_backward",
        "end": 31,
        "loop": True,
        "runtime": True,
    },
    "strafeLeft": {
        "action": "PV_strafe_left",
        "end": 28,
        "loop": True,
        "runtime": True,
    },
    "strafeRight": {
        "action": "PV_strafe_right",
        "end": 28,
        "loop": True,
        "runtime": True,
    },
    "turn": {"action": "PV_turn", "end": 25, "loop": True, "runtime": True},
    "light": {
        "action": "PV_attack_light",
        "end": 14,
        "loop": False,
        "runtime": True,
        "markers": {"windup": 4, "active": 6, "recovery": 8},
    },
    "heavy": {
        "action": "PV_attack_heavy",
        "end": 28,
        "loop": False,
        "runtime": True,
        "markers": {"windup": 10, "active": 13, "recovery": 16},
    },
    "block": {
        "action": "PV_block_idle",
        "end": 31,
        "loop": True,
        "runtime": True,
    },
    "blockedHit": {
        "action": "PV_hit_blocked",
        "end": 12,
        "loop": False,
        "runtime": True,
    },
    "hit": {
        "action": "PV_hit_normal",
        "end": 15,
        "loop": False,
        "runtime": True,
    },
    "knockout": {
        "action": "PV_knockout",
        "end": 37,
        "loop": False,
        "runtime": True,
    },
    "reset": {
        "action": "PV_round_reset",
        "end": 27,
        "loop": False,
        "runtime": True,
    },
    "validation": {
        "action": "PV_validation_poses",
        "end": 61,
        "loop": False,
        "runtime": False,
    },
}

MATERIAL_NAMES = ["PV_MAT_Skin", "PV_MAT_Cloth", "PV_MAT_Metal", "PV_MAT_Accent"]
TEXTURE_DEFINITIONS = [
    {
        "semantic": "baseColor",
        "name": "PV_TEX_BaseColor",
        "filename": "prototype-vanguard-base-color.png",
        "color_space": "sRGB",
    },
    {
        "semantic": "normal",
        "name": "PV_TEX_Normal",
        "filename": "prototype-vanguard-normal.png",
        "color_space": "Non-Color",
    },
    {
        "semantic": "metallicRoughness",
        "name": "PV_TEX_MetallicRoughness",
        "filename": "prototype-vanguard-metallic-roughness.png",
        "color_space": "Non-Color",
    },
]


def repository_paths(repository_root: Path) -> dict[str, Path]:
    root = repository_root.resolve()
    if root != EXPECTED_REPOSITORY_ROOT:
        raise RuntimeError(
            f"Repository root must resolve to reviewed script root {EXPECTED_REPOSITORY_ROOT}"
        )
    asset_root = root / "assets/fighters/prototype-vanguard"
    public_root = root / "apps/web/public/assets/fighters/prototype-vanguard"
    paths = {
        "root": root,
        "asset_root": asset_root,
        "public_root": public_root,
        "source": asset_root / "source/prototype-vanguard.blend",
        "texture_root": asset_root / "textures",
        "turnaround": asset_root / "renders/turnaround.png",
        "deformation": asset_root / "renders/deformation-sheet.png",
        "report": asset_root / "reports/validation-report.json",
        "provenance": asset_root / "provenance.json",
        "glb": public_root / "prototype-vanguard.glb",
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
    for key in ["source", "turnaround", "deformation", "report", "provenance", "glb", "manifest"]:
        paths[key].parent.mkdir(parents=True, exist_ok=True)
    paths["texture_root"].mkdir(parents=True, exist_ok=True)


def repository_relative(path: Path, root: Path) -> str:
    return path.resolve().relative_to(root.resolve()).as_posix()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def file_fact(path: Path, root: Path) -> dict[str, Any]:
    return {
        "repositoryPath": repository_relative(path, root),
        "bytes": path.stat().st_size,
        "sha256": sha256_file(path),
    }


def write_json(path: Path, value: Any) -> None:
    path.write_text(json.dumps(value, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.render.fps = FRAME_RATE
    scene.render.fps_base = 1.0
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 9
    scene.render.film_transparent = False
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_percentage = 100
    scene.view_settings.look = "AgX - Medium High Contrast"
    if scene.world is None:
        scene.world = bpy.data.worlds.new("PV_World")
    scene.world.color = (0.008, 0.012, 0.022)


def move_to_collection(obj: bpy.types.Object, target: bpy.types.Collection) -> None:
    for collection in list(obj.users_collection):
        collection.objects.unlink(obj)
    target.objects.link(obj)


def create_texture_pixels(semantic: str) -> array:
    pixels = array("f")
    base_colors = [
        (0.52, 0.24, 0.13),
        (0.035, 0.055, 0.085),
        (0.17, 0.19, 0.22),
        (0.92, 0.92, 0.92),
    ]
    roughness = [0.72, 0.9, 0.34, 0.28]
    metallic = [0.0, 0.0, 0.86, 0.58]
    half = TEXTURE_SIZE // 2
    for y in range(TEXTURE_SIZE):
        for x in range(TEXTURE_SIZE):
            quadrant = (1 if x >= half else 0) + (2 if y >= half else 0)
            if semantic == "baseColor":
                base = base_colors[quadrant]
                grain = 1.0 + 0.035 * math.sin((x * 0.19) + (y * 0.07) + quadrant)
                value = tuple(max(0.0, min(1.0, channel * grain)) for channel in base)
                pixels.extend((*value, 1.0))
            elif semantic == "normal":
                pixels.extend((0.5, 0.5, 1.0, 1.0))
            else:
                pixels.extend((1.0, roughness[quadrant], metallic[quadrant], 1.0))
    return pixels


def create_textures(paths: dict[str, Path]) -> dict[str, bpy.types.Image]:
    images: dict[str, bpy.types.Image] = {}
    for definition in TEXTURE_DEFINITIONS:
        path = paths["texture_root"] / definition["filename"]
        image = bpy.data.images.new(
            definition["name"], width=TEXTURE_SIZE, height=TEXTURE_SIZE, alpha=True
        )
        image.colorspace_settings.name = definition["color_space"]
        image.pixels.foreach_set(create_texture_pixels(definition["semantic"]))
        image.file_format = "PNG"
        image.filepath_raw = str(path)
        image.save()
        image.pack()
        image.filepath = f"//../textures/{definition['filename']}"
        image["pv_semantic"] = definition["semantic"]
        images[definition["semantic"]] = image
    return images


def create_materials(images: dict[str, bpy.types.Image]) -> list[bpy.types.Material]:
    materials: list[bpy.types.Material] = []
    for material_name in MATERIAL_NAMES:
        material = bpy.data.materials.new(material_name)
        material.use_nodes = True
        material.diffuse_color = (0.8, 0.8, 0.8, 1.0)
        nodes = material.node_tree.nodes
        links = material.node_tree.links
        nodes.clear()

        output = nodes.new("ShaderNodeOutputMaterial")
        output.location = (520, 0)
        principled = nodes.new("ShaderNodeBsdfPrincipled")
        principled.location = (260, 0)
        principled.inputs["Base Color"].default_value = (1.0, 1.0, 1.0, 1.0)
        principled.inputs["Roughness"].default_value = 0.7

        base = nodes.new("ShaderNodeTexImage")
        base.name = f"{material_name}_BaseColor"
        base.label = "sRGB base color atlas"
        base.image = images["baseColor"]
        base.location = (-520, 180)
        links.new(base.outputs["Color"], principled.inputs["Base Color"])

        normal_texture = nodes.new("ShaderNodeTexImage")
        normal_texture.name = f"{material_name}_Normal"
        normal_texture.image = images["normal"]
        normal_texture.location = (-520, -60)
        normal_map = nodes.new("ShaderNodeNormalMap")
        normal_map.location = (-120, -100)
        links.new(normal_texture.outputs["Color"], normal_map.inputs["Color"])
        links.new(normal_map.outputs["Normal"], principled.inputs["Normal"])

        metallic_roughness = nodes.new("ShaderNodeTexImage")
        metallic_roughness.name = f"{material_name}_MetallicRoughness"
        metallic_roughness.image = images["metallicRoughness"]
        metallic_roughness.location = (-520, -300)
        separate = nodes.new("ShaderNodeSeparateColor")
        separate.mode = "RGB"
        separate.location = (-120, -300)
        links.new(metallic_roughness.outputs["Color"], separate.inputs["Color"])
        links.new(separate.outputs["Green"], principled.inputs["Roughness"])
        links.new(separate.outputs["Blue"], principled.inputs["Metallic"])
        links.new(principled.outputs["BSDF"], output.inputs["Surface"])
        material["pv_surface"] = material_name.removeprefix("PV_MAT_").lower()
        materials.append(material)
    return materials


def create_armature(export_collection: bpy.types.Collection) -> bpy.types.Object:
    armature_data = bpy.data.armatures.new("PV_HumanoidRig")
    armature = bpy.data.objects.new("PV_Armature", armature_data)
    export_collection.objects.link(armature)
    armature.show_in_front = True
    armature["asset_id"] = ASSET_ID
    armature["root_motion"] = "none"

    bpy.context.view_layer.objects.active = armature
    armature.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")

    definitions = {
        "PV_root": ((0, 0, 0), (0, 0, 0.1), None, False),
        "PV_hips": ((0, 0, 0.90), (0, 0, 1.04), "PV_root", True),
        "PV_spine": ((0, 0, 1.04), (0, 0, 1.25), "PV_hips", True),
        "PV_chest": ((0, 0, 1.25), (0, 0, 1.48), "PV_spine", True),
        "PV_neck": ((0, 0, 1.48), (0, 0, 1.60), "PV_chest", True),
        "PV_head": ((0, 0, 1.60), (0, 0, 1.86), "PV_neck", True),
        "PV_clavicle.L": ((0, 0, 1.43), (-0.34, 0, 1.43), "PV_chest", True),
        "PV_upper_arm.L": ((-0.34, 0, 1.43), (-0.65, 0, 1.29), "PV_clavicle.L", True),
        "PV_forearm.L": ((-0.65, 0, 1.29), (-0.91, 0, 1.12), "PV_upper_arm.L", True),
        "PV_hand.L": ((-0.91, 0, 1.12), (-1.07, -0.01, 1.07), "PV_forearm.L", True),
        "PV_clavicle.R": ((0, 0, 1.43), (0.34, 0, 1.43), "PV_chest", True),
        "PV_upper_arm.R": ((0.34, 0, 1.43), (0.65, 0, 1.29), "PV_clavicle.R", True),
        "PV_forearm.R": ((0.65, 0, 1.29), (0.91, 0, 1.12), "PV_upper_arm.R", True),
        "PV_hand.R": ((0.91, 0, 1.12), (1.07, -0.01, 1.07), "PV_forearm.R", True),
        "PV_thigh.L": ((-0.17, 0, 0.90), (-0.18, 0, 0.53), "PV_hips", True),
        "PV_shin.L": ((-0.18, 0, 0.53), (-0.18, 0, 0.16), "PV_thigh.L", True),
        "PV_foot.L": ((-0.18, 0, 0.16), (-0.18, -0.20, 0.06), "PV_shin.L", True),
        "PV_thigh.R": ((0.17, 0, 0.90), (0.18, 0, 0.53), "PV_hips", True),
        "PV_shin.R": ((0.18, 0, 0.53), (0.18, 0, 0.16), "PV_thigh.R", True),
        "PV_foot.R": ((0.18, 0, 0.16), (0.18, -0.20, 0.06), "PV_shin.R", True),
    }

    for name in REQUIRED_BONES:
        head, tail, parent_name, use_deform = definitions[name]
        bone = armature_data.edit_bones.new(name)
        bone.head = head
        bone.tail = tail
        bone.use_deform = use_deform
        if parent_name is not None:
            bone.parent = armature_data.edit_bones[parent_name]
        bone.roll = 0.0

    bpy.ops.object.mode_set(mode="OBJECT")
    armature.select_set(False)
    return armature


def finish_component(
    obj: bpy.types.Object,
    export_collection: bpy.types.Collection,
    material: bpy.types.Material,
    bone_name: str,
    material_order: int,
) -> bpy.types.Object:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for polygon in obj.data.polygons:
        polygon.use_smooth = True
    obj.data.materials.append(material)
    group = obj.vertex_groups.new(name=bone_name)
    group.add(range(len(obj.data.vertices)), 1.0, "REPLACE")
    obj["pv_bone"] = bone_name
    obj["pv_material_order"] = material_order
    move_to_collection(obj, export_collection)
    obj.select_set(False)
    return obj


def add_ellipsoid(
    name: str,
    location: tuple[float, float, float],
    scale: tuple[float, float, float],
    material: bpy.types.Material,
    bone_name: str,
    material_order: int,
    export_collection: bpy.types.Collection,
    segments: int = 12,
    rings: int = 8,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=segments, ring_count=rings, location=location
    )
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    return finish_component(obj, export_collection, material, bone_name, material_order)


def add_segment(
    name: str,
    start: tuple[float, float, float],
    end: tuple[float, float, float],
    radius: tuple[float, float],
    material: bpy.types.Material,
    bone_name: str,
    material_order: int,
    export_collection: bpy.types.Collection,
) -> bpy.types.Object:
    start_vector = Vector(start)
    end_vector = Vector(end)
    direction = end_vector - start_vector
    midpoint = (start_vector + end_vector) * 0.5
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, location=midpoint)
    obj = bpy.context.object
    obj.name = name
    obj.scale = (radius[0], radius[1], direction.length * 0.52)
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = direction.normalized().to_track_quat("Z", "Y")
    return finish_component(obj, export_collection, material, bone_name, material_order)


def add_box(
    name: str,
    location: tuple[float, float, float],
    dimensions: tuple[float, float, float],
    rotation: tuple[float, float, float],
    material: bpy.types.Material,
    bone_name: str,
    material_order: int,
    export_collection: bpy.types.Collection,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bevel = obj.modifiers.new("PV_SourceBevel", "BEVEL")
    bevel.width = min(dimensions) * 0.15
    bevel.segments = 2
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=bevel.name)
    return finish_component(obj, export_collection, material, bone_name, material_order)


def create_fighter_mesh(
    export_collection: bpy.types.Collection,
    materials: list[bpy.types.Material],
    armature: bpy.types.Object,
) -> bpy.types.Object:
    skin, cloth, metal, accent = materials
    components: list[bpy.types.Object] = []

    # Skin establishes deterministic material-slot order.
    components.extend(
        [
            add_ellipsoid("PV_Head", (0, -0.005, 1.79), (0.15, 0.13, 0.21), skin, "PV_head", 0, export_collection, 16, 10),
            add_ellipsoid("PV_Neck", (0, 0, 1.55), (0.095, 0.09, 0.12), skin, "PV_neck", 0, export_collection),
            add_ellipsoid("PV_Hand.L", (-1.01, -0.02, 1.095), (0.10, 0.075, 0.10), skin, "PV_hand.L", 0, export_collection),
            add_ellipsoid("PV_Hand.R", (1.01, -0.02, 1.095), (0.10, 0.075, 0.10), skin, "PV_hand.R", 0, export_collection),
        ]
    )

    # Cloth/body masses.
    components.extend(
        [
            add_ellipsoid("PV_Chest", (0, 0, 1.35), (0.38, 0.19, 0.25), cloth, "PV_chest", 1, export_collection, 16, 10),
            add_ellipsoid("PV_Torso", (0, 0, 1.14), (0.29, 0.16, 0.24), cloth, "PV_spine", 1, export_collection, 16, 10),
            add_ellipsoid("PV_Pelvis", (0, 0, 0.91), (0.27, 0.17, 0.17), cloth, "PV_hips", 1, export_collection),
            add_segment("PV_UpperArm.L", (-0.31, 0, 1.43), (-0.66, 0, 1.28), (0.105, 0.10), cloth, "PV_upper_arm.L", 1, export_collection),
            add_segment("PV_UpperArm.R", (0.31, 0, 1.43), (0.66, 0, 1.28), (0.105, 0.10), cloth, "PV_upper_arm.R", 1, export_collection),
            add_segment("PV_Thigh.L", (-0.17, 0, 0.89), (-0.18, 0, 0.52), (0.14, 0.13), cloth, "PV_thigh.L", 1, export_collection),
            add_segment("PV_Thigh.R", (0.17, 0, 0.89), (0.18, 0, 0.52), (0.14, 0.13), cloth, "PV_thigh.R", 1, export_collection),
        ]
    )

    # Metal protection and stable foot masses.
    components.extend(
        [
            add_segment("PV_ForearmGuard.L", (-0.64, 0, 1.29), (-0.92, 0, 1.12), (0.12, 0.10), metal, "PV_forearm.L", 2, export_collection),
            add_segment("PV_ForearmGuard.R", (0.64, 0, 1.29), (0.92, 0, 1.12), (0.12, 0.10), metal, "PV_forearm.R", 2, export_collection),
            add_ellipsoid("PV_Elbow.L", (-0.65, 0, 1.29), (0.135, 0.12, 0.135), metal, "PV_forearm.L", 2, export_collection),
            add_ellipsoid("PV_Elbow.R", (0.65, 0, 1.29), (0.135, 0.12, 0.135), metal, "PV_forearm.R", 2, export_collection),
            add_ellipsoid("PV_Wrist.L", (-0.92, -0.005, 1.12), (0.12, 0.10, 0.115), metal, "PV_hand.L", 2, export_collection),
            add_ellipsoid("PV_Wrist.R", (0.92, -0.005, 1.12), (0.12, 0.10, 0.115), metal, "PV_hand.R", 2, export_collection),
            add_segment("PV_ShinGuard.L", (-0.18, 0, 0.54), (-0.18, 0, 0.16), (0.12, 0.11), metal, "PV_shin.L", 2, export_collection),
            add_segment("PV_ShinGuard.R", (0.18, 0, 0.54), (0.18, 0, 0.16), (0.12, 0.11), metal, "PV_shin.R", 2, export_collection),
            add_ellipsoid("PV_Knee.L", (-0.18, 0, 0.53), (0.145, 0.13, 0.14), metal, "PV_shin.L", 2, export_collection),
            add_ellipsoid("PV_Knee.R", (0.18, 0, 0.53), (0.145, 0.13, 0.14), metal, "PV_shin.R", 2, export_collection),
            add_ellipsoid("PV_Ankle.L", (-0.18, -0.01, 0.16), (0.12, 0.12, 0.12), metal, "PV_foot.L", 2, export_collection),
            add_ellipsoid("PV_Ankle.R", (0.18, -0.01, 0.16), (0.12, 0.12, 0.12), metal, "PV_foot.R", 2, export_collection),
            add_box("PV_Foot.L", (-0.18, -0.09, 0.075), (0.25, 0.36, 0.15), (0, 0, 0), metal, "PV_foot.L", 2, export_collection),
            add_box("PV_Foot.R", (0.18, -0.09, 0.075), (0.25, 0.36, 0.15), (0, 0, 0), metal, "PV_foot.R", 2, export_collection),
            add_box("PV_Pauldron.L", (-0.37, 0.015, 1.45), (0.28, 0.34, 0.18), (0, math.radians(-12), math.radians(-16)), metal, "PV_clavicle.L", 2, export_collection),
            add_box("PV_ClavicleGuard.R", (0.25, 0.01, 1.44), (0.24, 0.22, 0.10), (0, math.radians(8), math.radians(8)), metal, "PV_clavicle.R", 2, export_collection),
            add_box("PV_Belt", (0, -0.01, 0.97), (0.55, 0.30, 0.10), (0, 0, 0), metal, "PV_hips", 2, export_collection),
        ]
    )

    # Accent panels are geometry-backed so amber/cyan material variants are data-driven.
    components.extend(
        [
            add_box("PV_ChestAccent", (0.11, -0.185, 1.37), (0.17, 0.025, 0.28), (0, 0, math.radians(-12)), accent, "PV_chest", 3, export_collection),
            add_box("PV_PauldronAccent", (-0.38, -0.165, 1.47), (0.20, 0.025, 0.10), (0, 0, math.radians(-16)), accent, "PV_clavicle.L", 3, export_collection),
            add_box("PV_ForearmAccent.R", (0.80, -0.10, 1.20), (0.20, 0.025, 0.07), (0, math.radians(-32), math.radians(-24)), accent, "PV_forearm.R", 3, export_collection),
            add_box("PV_ShinAccent.L", (-0.18, -0.11, 0.34), (0.13, 0.025, 0.22), (0, 0, 0), accent, "PV_shin.L", 3, export_collection),
        ]
    )

    bpy.ops.object.select_all(action="DESELECT")
    components.sort(key=lambda obj: (int(obj["pv_material_order"]), obj.name))
    for component in components:
        component.select_set(True)
    bpy.context.view_layer.objects.active = components[0]
    bpy.ops.object.join()
    mesh_object = bpy.context.object
    mesh_object.name = "PV_FighterMesh"
    mesh_object.data.name = "PV_FighterMeshData"
    mesh_object["asset_id"] = ASSET_ID
    mesh_object["topology"] = "closed-modular-low-poly"

    # Rebuild material slots in the stable contract order and remap polygons by material name.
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
    uv_layer = mesh_object.data.uv_layers.new(name="PV_UV0")
    tile_offsets = [(0.0, 0.0), (0.5, 0.0), (0.0, 0.5), (0.5, 0.5)]
    projected = [
        (
            vertex.co.x + (0.37 * vertex.co.y) + (0.19 * vertex.co.z),
            (0.13 * vertex.co.x) + (0.71 * vertex.co.y) + (0.47 * vertex.co.z),
        )
        for vertex in mesh_object.data.vertices
    ]
    minimum_u = min(value[0] for value in projected)
    maximum_u = max(value[0] for value in projected)
    minimum_v = min(value[1] for value in projected)
    maximum_v = max(value[1] for value in projected)
    span_u = max(0.001, maximum_u - minimum_u)
    span_v = max(0.001, maximum_v - minimum_v)
    for polygon in mesh_object.data.polygons:
        offset_u, offset_v = tile_offsets[polygon.material_index]
        for loop_index in polygon.loop_indices:
            vertex_index = mesh_object.data.loops[loop_index].vertex_index
            raw_u, raw_v = projected[vertex_index]
            uv_layer.data[loop_index].uv = (
                offset_u + 0.06 + (0.38 * ((raw_u - minimum_u) / span_u)),
                offset_v + 0.06 + (0.38 * ((raw_v - minimum_v) / span_v)),
            )

    modifier = mesh_object.modifiers.new("PV_ArmatureDeform", "ARMATURE")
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
    rotations = rotations or {}
    locations = locations or {}
    reset_pose(armature)
    for bone_name, degrees in rotations.items():
        armature.pose.bones[bone_name].rotation_euler = Euler(
            tuple(math.radians(value) for value in degrees), "XYZ"
        )
    for bone_name, location in locations.items():
        armature.pose.bones[bone_name].location = location
    for pose_bone in armature.pose.bones:
        pose_bone.keyframe_insert(data_path="location", frame=frame, group=pose_bone.name)
        pose_bone.keyframe_insert(data_path="rotation_euler", frame=frame, group=pose_bone.name)
        pose_bone.keyframe_insert(data_path="scale", frame=frame, group=pose_bone.name)


def create_action(
    armature: bpy.types.Object,
    semantic: str,
    keyframes: Iterable[
        tuple[
            int,
            dict[str, tuple[float, float, float]],
            dict[str, tuple[float, float, float]],
        ]
    ],
) -> bpy.types.Action:
    spec = CLIP_SPECS[semantic]
    action = bpy.data.actions.new(spec["action"])
    action.use_fake_user = True
    action["pv_semantic"] = semantic
    action["pv_loop"] = bool(spec["loop"])
    action["pv_runtime"] = bool(spec["runtime"])
    action["pv_markers"] = json.dumps(spec.get("markers", {}), sort_keys=True)
    armature.animation_data.action = action
    for frame, rotations, locations in keyframes:
        key_pose(armature, frame, rotations, locations)
    return action


def create_actions(armature: bpy.types.Object) -> None:
    armature.animation_data_create()
    neutral = ({}, {})

    create_action(
        armature,
        "idle",
        [
            (1, {}, {}),
            (16, {"PV_chest": (1.8, 0, 0), "PV_forearm.L": (0, 0, -3), "PV_forearm.R": (0, 0, 3)}, {"PV_hips": (0, 0, 0.008)}),
            (31, {}, {"PV_hips": (0, 0, 0.014)}),
            (46, {"PV_chest": (-1.2, 0, 0), "PV_forearm.L": (0, 0, 2), "PV_forearm.R": (0, 0, -2)}, {"PV_hips": (0, 0, 0.006)}),
            (61, {}, {}),
        ],
    )

    forward_a = {
        "PV_upper_arm.L": (22, 0, 0),
        "PV_upper_arm.R": (-22, 0, 0),
        "PV_thigh.L": (-25, 0, 0),
        "PV_thigh.R": (25, 0, 0),
        "PV_shin.L": (18, 0, 0),
    }
    forward_b = {name: tuple(-value for value in values) for name, values in forward_a.items()}
    create_action(
        armature,
        "forward",
        [(1, forward_a, {}), (7, {}, {"PV_hips": (0, 0, 0.025)}), (13, forward_b, {}), (19, {}, {"PV_hips": (0, 0, 0.025)}), (25, forward_a, {})],
    )
    backward_a = {
        "PV_upper_arm.L": (-14, 0, 0),
        "PV_upper_arm.R": (14, 0, 0),
        "PV_thigh.L": (17, 0, 0),
        "PV_thigh.R": (-17, 0, 0),
        "PV_chest": (3, 0, 0),
    }
    backward_b = {name: tuple(-value for value in values) for name, values in backward_a.items()}
    create_action(
        armature,
        "backward",
        [(1, backward_a, {}), (9, {}, {"PV_hips": (0, 0, 0.018)}), (16, backward_b, {}), (24, {}, {"PV_hips": (0, 0, 0.018)}), (31, backward_a, {})],
    )

    for semantic, direction in [("strafeLeft", -1), ("strafeRight", 1)]:
        pose = {
            "PV_chest": (0, direction * 4, direction * -3),
            "PV_thigh.L": (0, direction * 9, 0),
            "PV_thigh.R": (0, direction * -9, 0),
            "PV_upper_arm.L": (0, direction * -6, 0),
            "PV_upper_arm.R": (0, direction * 6, 0),
        }
        opposite = {name: tuple(-value for value in values) for name, values in pose.items()}
        create_action(
            armature,
            semantic,
            [(1, pose, {}), (8, {}, {"PV_hips": (direction * 0.015, 0, 0.015)}), (15, opposite, {}), (22, {}, {"PV_hips": (direction * 0.015, 0, 0.015)}), (28, pose, {})],
        )

    create_action(
        armature,
        "turn",
        [
            (1, {"PV_hips": (0, 0, -8), "PV_chest": (0, 0, 12)}, {}),
            (7, {}, {}),
            (13, {"PV_hips": (0, 0, 8), "PV_chest": (0, 0, -12)}, {}),
            (19, {}, {}),
            (25, {"PV_hips": (0, 0, -8), "PV_chest": (0, 0, 12)}, {}),
        ],
    )

    create_action(
        armature,
        "light",
        [
            (1, {}, {}),
            (4, {"PV_chest": (0, 0, -10), "PV_upper_arm.R": (15, 8, -38), "PV_forearm.R": (0, 0, -62)}, {}),
            (6, {"PV_chest": (0, 0, 11), "PV_upper_arm.R": (-6, -5, 76), "PV_forearm.R": (0, 0, -8)}, {}),
            (8, {"PV_chest": (0, 0, 5), "PV_upper_arm.R": (0, 0, 35), "PV_forearm.R": (0, 0, -20)}, {}),
            (14, {}, {}),
        ],
    )
    create_action(
        armature,
        "heavy",
        [
            (1, {}, {}),
            (10, {"PV_hips": (0, 0, -12), "PV_chest": (0, 0, -25), "PV_upper_arm.L": (5, 5, -55), "PV_upper_arm.R": (10, 0, -72), "PV_forearm.R": (0, 0, -50)}, {}),
            (13, {"PV_hips": (0, 0, 12), "PV_chest": (0, 0, 28), "PV_upper_arm.R": (-10, 0, 82), "PV_forearm.R": (0, 0, -5)}, {}),
            (16, {"PV_chest": (0, 0, 12), "PV_upper_arm.R": (0, 0, 48), "PV_forearm.R": (0, 0, -18)}, {}),
            (28, {}, {}),
        ],
    )
    block_pose = {
        "PV_upper_arm.L": (15, 0, -38),
        "PV_forearm.L": (0, 0, -72),
        "PV_upper_arm.R": (-15, 0, 38),
        "PV_forearm.R": (0, 0, 72),
        "PV_chest": (5, 0, 0),
    }
    create_action(
        armature,
        "block",
        [(1, block_pose, {}), (16, {**block_pose, "PV_chest": (8, 0, 0)}, {"PV_hips": (0, 0, -0.012)}), (31, block_pose, {})],
    )
    create_action(
        armature,
        "blockedHit",
        [(1, block_pose, {}), (5, {**block_pose, "PV_chest": (12, 0, -8), "PV_head": (0, 0, 8)}, {}), (12, block_pose, {})],
    )
    create_action(
        armature,
        "hit",
        [(1, {}, {}), (6, {"PV_chest": (18, 0, -16), "PV_head": (8, 0, 12), "PV_upper_arm.L": (15, 0, -18), "PV_upper_arm.R": (-12, 0, 18)}, {}), (10, {"PV_chest": (8, 0, -6), "PV_head": (3, 0, 5)}, {}), (15, {}, {})],
    )
    create_action(
        armature,
        "knockout",
        [
            (1, {}, {}),
            (10, {"PV_hips": (18, 0, 8), "PV_chest": (25, 0, -14), "PV_upper_arm.L": (25, 0, -20), "PV_upper_arm.R": (-20, 0, 24)}, {"PV_hips": (0, 0, -0.08)}),
            (24, {"PV_hips": (72, 0, 8), "PV_spine": (24, 0, 0), "PV_chest": (22, 0, -15), "PV_thigh.L": (-32, 0, 0), "PV_thigh.R": (-18, 0, 0)}, {"PV_hips": (0, 0.08, -0.42)}),
            (37, {"PV_hips": (86, 0, 5), "PV_spine": (16, 0, 0), "PV_chest": (12, 0, -10), "PV_thigh.L": (-38, 0, 0), "PV_thigh.R": (-24, 0, 0)}, {"PV_hips": (0, 0.10, -0.66)}),
        ],
    )
    create_action(
        armature,
        "reset",
        [
            (1, {"PV_hips": (70, 0, 0), "PV_spine": (18, 0, 0), "PV_thigh.L": (-30, 0, 0), "PV_thigh.R": (-22, 0, 0)}, {"PV_hips": (0, 0.08, -0.55)}),
            (10, {"PV_hips": (38, 0, 0), "PV_spine": (20, 0, 0), "PV_thigh.L": (-20, 0, 0), "PV_thigh.R": (-12, 0, 0)}, {"PV_hips": (0, 0.04, -0.22)}),
            (20, {"PV_hips": (10, 0, 0), "PV_spine": (8, 0, 0)}, {"PV_hips": (0, 0, -0.04)}),
            (27, {}, {}),
        ],
    )
    create_action(
        armature,
        "validation",
        [
            (1, {}, {}),
            (16, block_pose, {}),
            (31, {"PV_chest": (0, 0, 18), "PV_upper_arm.R": (0, 0, 76), "PV_forearm.R": (0, 0, -8), "PV_thigh.L": (-18, 0, 0), "PV_thigh.R": (14, 0, 0)}, {}),
            (46, {"PV_hips": (18, 0, 0), "PV_thigh.L": (-45, 0, 0), "PV_thigh.R": (-45, 0, 0), "PV_shin.L": (65, 0, 0), "PV_shin.R": (65, 0, 0)}, {"PV_hips": (0, 0, -0.22)}),
            (61, {}, {}),
        ],
    )

    armature.animation_data.action = bpy.data.actions[CLIP_SPECS["idle"]["action"]]
    bpy.context.scene.frame_set(1)


def look_at(obj: bpy.types.Object, target: Vector) -> None:
    direction = target - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def create_render_environment(render_collection: bpy.types.Collection) -> None:
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    ground = bpy.context.object
    ground.name = "PV_RENDER_Ground"
    ground_material = bpy.data.materials.new("PV_RENDER_GroundMaterial")
    ground_material.diffuse_color = (0.015, 0.025, 0.045, 1)
    ground.data.materials.append(ground_material)
    move_to_collection(ground, render_collection)

    for name, location, energy, color, size in [
        ("PV_RENDER_Key", (-4, -5, 7), 1000, (0.30, 0.55, 1.0), 5.0),
        ("PV_RENDER_Rim", (4, 1, 5), 850, (1.0, 0.28, 0.08), 3.0),
        ("PV_RENDER_Fill", (0, -2, 4), 500, (0.38, 0.52, 0.70), 4.0),
    ]:
        light_data = bpy.data.lights.new(name, "AREA")
        light_data.energy = energy
        light_data.color = color
        light_data.shape = "DISK"
        light_data.size = size
        light = bpy.data.objects.new(name, light_data)
        light.location = location
        look_at(light, Vector((0, 0, 1.0)))
        render_collection.objects.link(light)


def duplicate_fighter_for_render(
    armature: bpy.types.Object,
    mesh: bpy.types.Object,
    render_collection: bpy.types.Collection,
    name: str,
    location: tuple[float, float, float],
    rotation_z: float,
    pose_rotations: dict[str, tuple[float, float, float]] | None = None,
    pose_locations: dict[str, tuple[float, float, float]] | None = None,
) -> list[bpy.types.Object]:
    anchor = bpy.data.objects.new(f"{name}_Anchor", None)
    anchor.location = location
    anchor.rotation_euler.z = rotation_z
    render_collection.objects.link(anchor)

    armature_copy = armature.copy()
    armature_copy.data = armature.data.copy()
    armature_copy.name = f"{name}_Armature"
    armature_copy.animation_data_clear()
    armature_copy.hide_render = False
    render_collection.objects.link(armature_copy)
    armature_copy.parent = anchor

    mesh_copy = mesh.copy()
    mesh_copy.data = mesh.data.copy()
    mesh_copy.name = f"{name}_Mesh"
    mesh_copy.hide_render = False
    render_collection.objects.link(mesh_copy)
    mesh_copy.parent = anchor
    for modifier in mesh_copy.modifiers:
        if modifier.type == "ARMATURE":
            modifier.object = armature_copy

    reset_pose(armature_copy)
    for bone_name, degrees in (pose_rotations or {}).items():
        armature_copy.pose.bones[bone_name].rotation_euler = Euler(
            tuple(math.radians(value) for value in degrees), "XYZ"
        )
    for bone_name, value in (pose_locations or {}).items():
        armature_copy.pose.bones[bone_name].location = value
    return [anchor, armature_copy, mesh_copy]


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

    if kind == "turnaround":
        angles = [0, math.radians(90), math.radians(180), math.radians(270)]
        for index, angle in enumerate(angles):
            created.extend(
                duplicate_fighter_for_render(
                    armature,
                    mesh,
                    render_collection,
                    f"PV_RENDER_Turn_{index}",
                    (-3.15 + (index * 2.1), 0, 0),
                    angle,
                )
            )
    else:
        poses = [
            ({}, {}),
            (
                {
                    "PV_upper_arm.L": (15, 0, -38),
                    "PV_forearm.L": (0, 0, -72),
                    "PV_upper_arm.R": (-15, 0, 38),
                    "PV_forearm.R": (0, 0, 72),
                },
                {},
            ),
            (
                {
                    "PV_chest": (0, 0, 18),
                    "PV_upper_arm.R": (0, 0, 76),
                    "PV_forearm.R": (0, 0, -8),
                    "PV_thigh.L": (-18, 0, 0),
                    "PV_thigh.R": (14, 0, 0),
                },
                {},
            ),
            (
                {
                    "PV_hips": (18, 0, 0),
                    "PV_thigh.L": (-45, 0, 0),
                    "PV_thigh.R": (-45, 0, 0),
                    "PV_shin.L": (65, 0, 0),
                    "PV_shin.R": (65, 0, 0),
                },
                {"PV_hips": (0, 0, -0.22)},
            ),
        ]
        for index, (rotations, locations) in enumerate(poses):
            created.extend(
                duplicate_fighter_for_render(
                    armature,
                    mesh,
                    render_collection,
                    f"PV_RENDER_Pose_{index}",
                    (-3.15 + (index * 2.1), 0, 0),
                    0,
                    rotations,
                    locations,
                )
            )

    camera_data = bpy.data.cameras.new(f"PV_RENDER_{kind}_CameraData")
    camera = bpy.data.objects.new(f"PV_RENDER_{kind}_Camera", camera_data)
    camera.location = (0, -12.5, 3.0)
    camera_data.lens = 58
    look_at(camera, Vector((0, 0, 1.0)))
    render_collection.objects.link(camera)
    scene.camera = camera
    created.append(camera)

    # The two review sheets intentionally stay below the frozen 2 MiB/image
    # regular-Git cap while retaining enough resolution for joint inspection.
    scene.render.resolution_x = 960
    scene.render.resolution_y = 480
    scene.render.resolution_percentage = 100
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)

    for obj in reversed(created):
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


def clean_render_collection(render_collection: bpy.types.Collection) -> None:
    for obj in list(render_collection.objects):
        data = obj.data
        bpy.data.objects.remove(obj, do_unlink=True)
        if data is not None and data.users == 0:
            if isinstance(data, bpy.types.Mesh):
                bpy.data.meshes.remove(data)
            elif isinstance(data, bpy.types.Light):
                bpy.data.lights.remove(data)
    bpy.data.collections.remove(render_collection)


def mesh_validation(mesh_object: bpy.types.Object) -> dict[str, Any]:
    mesh = mesh_object.data
    mesh.validate(verbose=False, clean_customdata=False)
    mesh.calc_loop_triangles()
    bm = bmesh.new()
    bm.from_mesh(mesh)
    non_manifold_edges = sum(1 for edge in bm.edges if not edge.is_manifold)
    loose_vertices = sum(1 for vertex in bm.verts if not vertex.link_faces)
    degenerate_faces = sum(1 for face in bm.faces if face.calc_area() <= 1e-10)
    bm.free()

    world_coordinates = [mesh_object.matrix_world @ vertex.co for vertex in mesh.vertices]
    minimum = [min(coordinate[index] for coordinate in world_coordinates) for index in range(3)]
    maximum = [max(coordinate[index] for coordinate in world_coordinates) for index in range(3)]
    return {
        "sourceVertices": len(mesh.vertices),
        "sourceTriangles": len(mesh.loop_triangles),
        "meshObjects": 1,
        "materialSlots": len(mesh.materials),
        "nonManifoldEdges": non_manifold_edges,
        "degenerateFaces": degenerate_faces,
        "looseVertices": loose_vertices,
        "uvLayers": len(mesh.uv_layers),
        "bounds": {"min": minimum, "max": maximum},
        "heightMeters": maximum[2] - minimum[2],
        "pivot": list(mesh_object.location),
        "unappliedTransform": any(
            abs(value - expected) > 1e-6
            for values, expected_values in [
                (mesh_object.location, (0, 0, 0)),
                (mesh_object.rotation_euler, (0, 0, 0)),
                (mesh_object.scale, (1, 1, 1)),
            ]
            for value, expected in zip(values, expected_values, strict=True)
        ),
    }


def rig_validation(mesh_object: bpy.types.Object, armature: bpy.types.Object) -> dict[str, Any]:
    deform_bones = {bone.name for bone in armature.data.bones if bone.use_deform}
    vertex_group_names = {group.index: group.name for group in mesh_object.vertex_groups}
    unweighted = 0
    excess = 0
    non_normalized = 0
    unknown_groups = set()
    maximum_influences = 0
    for vertex in mesh_object.data.vertices:
        weights = [group for group in vertex.groups if group.weight > 1e-8]
        maximum_influences = max(maximum_influences, len(weights))
        if not weights:
            unweighted += 1
            continue
        if len(weights) > 4:
            excess += 1
        if abs(sum(group.weight for group in weights) - 1.0) > 0.001:
            non_normalized += 1
        for group in weights:
            name = vertex_group_names.get(group.group, "")
            if name not in deform_bones:
                unknown_groups.add(name)
    hierarchy = {
        bone.name: bone.parent.name if bone.parent is not None else None
        for bone in armature.data.bones
    }
    return {
        "armature": armature.name,
        "rootBone": "PV_root",
        "bones": [bone.name for bone in armature.data.bones],
        "deformBones": len(deform_bones),
        "hierarchy": hierarchy,
        "unweightedVertices": unweighted,
        "excessInfluenceVertices": excess,
        "nonNormalizedVertices": non_normalized,
        "maximumInfluences": maximum_influences,
        "unknownWeightGroups": sorted(unknown_groups),
    }


def action_validation() -> list[dict[str, Any]]:
    animations = []
    for semantic, spec in CLIP_SPECS.items():
        action = bpy.data.actions.get(spec["action"])
        if action is None:
            continue
        frame_start, frame_end = action.frame_range
        animations.append(
            {
                "semantic": semantic,
                "action": action.name,
                "frameStart": frame_start,
                "frameEnd": frame_end,
                "durationSeconds": (frame_end - frame_start) / FRAME_RATE,
                "loop": bool(spec["loop"]),
                "runtime": bool(spec["runtime"]),
                "markers": spec.get("markers", {}),
                "rootTranslationMeters": 0.0,
                "rootYawDegrees": 0.0,
            }
        )
    return animations


def collect_scene_validation(
    mesh_object: bpy.types.Object, armature: bpy.types.Object
) -> tuple[dict[str, Any], list[str]]:
    geometry = mesh_validation(mesh_object)
    rig = rig_validation(mesh_object, armature)
    animations = action_validation()
    findings: list[str] = []
    if geometry["nonManifoldEdges"] != 0:
        findings.append("non-manifold edges")
    if geometry["degenerateFaces"] != 0:
        findings.append("degenerate faces")
    if geometry["looseVertices"] != 0:
        findings.append("loose vertices")
    if geometry["materialSlots"] > 4:
        findings.append("material slot budget")
    if geometry["sourceTriangles"] > 12000 or geometry["sourceVertices"] > 8000:
        findings.append("source geometry budget")
    if abs(geometry["heightMeters"] - 2.0) > 0.02:
        findings.append("height budget")
    if geometry["unappliedTransform"]:
        findings.append("unapplied mesh transform")
    if rig["unweightedVertices"] != 0:
        findings.append("unweighted vertices")
    if rig["excessInfluenceVertices"] != 0 or rig["maximumInfluences"] > 4:
        findings.append("influence budget")
    if rig["nonNormalizedVertices"] != 0:
        findings.append("non-normalized weights")
    if rig["unknownWeightGroups"]:
        findings.append("unknown weight groups")
    missing_bones = sorted(set(REQUIRED_BONES) - set(rig["bones"]))
    if missing_bones:
        findings.append(f"missing bones: {', '.join(missing_bones)}")
    found_actions = {animation["action"] for animation in animations}
    missing_actions = sorted(
        spec["action"] for spec in CLIP_SPECS.values() if spec["action"] not in found_actions
    )
    if missing_actions:
        findings.append(f"missing actions: {', '.join(missing_actions)}")
    for image in bpy.data.images:
        if not image.name.startswith("PV_TEX_"):
            continue
        if image.packed_file is None:
            findings.append(f"unpacked image: {image.name}")
        if not image.filepath.startswith("//"):
            findings.append(f"non-relative image path: {image.name}")
    return {"geometry": geometry, "rig": rig, "animations": animations}, findings


def parse_glb(path: Path) -> tuple[dict[str, Any], int]:
    content = path.read_bytes()
    if content[:4] != b"glTF" or struct.unpack_from("<I", content, 4)[0] != 2:
        raise RuntimeError("Invalid GLB header")
    if struct.unpack_from("<I", content, 8)[0] != len(content):
        raise RuntimeError("Invalid GLB declared length")
    offset = 12
    json_chunk: bytes | None = None
    binary_bytes = 0
    while offset < len(content):
        chunk_length, chunk_type = struct.unpack_from("<II", content, offset)
        offset += 8
        payload = content[offset : offset + chunk_length]
        offset += chunk_length
        if chunk_type == 0x4E4F534A:
            json_chunk = payload
        elif chunk_type == 0x004E4942:
            binary_bytes = len(payload)
    if json_chunk is None:
        raise RuntimeError("GLB JSON chunk missing")
    return json.loads(json_chunk.rstrip(b" \x00").decode("utf-8")), binary_bytes


def glb_validation(path: Path) -> tuple[dict[str, Any], list[str]]:
    document, binary_bytes = parse_glb(path)
    accessors = document.get("accessors", [])
    primitives = [
        primitive
        for mesh in document.get("meshes", [])
        for primitive in mesh.get("primitives", [])
    ]
    vertices = sum(
        accessors[primitive["attributes"]["POSITION"]]["count"] for primitive in primitives
    )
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
    if facts["triangles"] > 12000 or facts["vertices"] > 8000:
        findings.append("GLB geometry budget")
    if facts["primitives"] > 4 or facts["materials"] > 4:
        findings.append("GLB draw/material budget")
    if facts["images"] != 3:
        findings.append("GLB embedded image inventory")
    if facts["skins"] < 1:
        findings.append("GLB skin missing")
    for spec in CLIP_SPECS.values():
        if spec["runtime"] and spec["action"] not in facts["animationNames"]:
            findings.append(f"GLB animation missing: {spec['action']}")
    for bone in REQUIRED_BONES:
        if bone not in facts["nodeNames"]:
            findings.append(f"GLB bone node missing: {bone}")
    return facts, findings


def export_glb(path: Path, mesh_object: bpy.types.Object, armature: bpy.types.Object) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    mesh_object.select_set(True)
    armature.select_set(True)
    bpy.context.view_layer.objects.active = armature
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        check_existing=False,
        export_format="GLB",
        use_selection=True,
        export_cameras=False,
        export_lights=False,
        export_extras=False,
        export_texcoords=True,
        export_normals=True,
        export_tangents=True,
        export_materials="EXPORT",
        export_image_format="AUTO",
        export_skins=True,
        export_all_influences=False,
        export_influence_nb=4,
        export_animations=True,
        export_animation_mode="ACTIONS",
        export_force_sampling=True,
        export_frame_range=False,
        export_optimize_animation_size=False,
        export_reset_pose_bones=True,
        export_armature_object_remove=False,
        export_yup=True,
    )


def build_manifest(
    paths: dict[str, Path],
    validation: dict[str, Any],
    glb: dict[str, Any],
) -> dict[str, Any]:
    root = paths["root"]
    texture_facts = []
    for definition in TEXTURE_DEFINITIONS:
        texture_path = paths["texture_root"] / definition["filename"]
        texture_facts.append(
            {
                **file_fact(texture_path, root),
                "semantic": definition["semantic"],
                "width": TEXTURE_SIZE,
                "height": TEXTURE_SIZE,
                "colorSpace": definition["color_space"],
                "embedded": True,
            }
        )
    clips = {
        semantic: {
            "action": spec["action"],
            "loop": bool(spec["loop"]),
            "durationSeconds": next(
                animation["durationSeconds"]
                for animation in validation["animations"]
                if animation["semantic"] == semantic
            ),
            "blendInSeconds": 0.12 if spec["loop"] else 0.08,
            "rootMotion": "none",
        }
        for semantic, spec in CLIP_SPECS.items()
        if spec["runtime"]
    }
    return {
        "schemaVersion": 1,
        "assetId": ASSET_ID,
        "assetVersion": ASSET_VERSION,
        "pipelineVersion": PIPELINE_VERSION,
        "displayName": "Vanguard Prototype",
        "glb": {
            **file_fact(paths["glb"], root),
            "url": "/assets/fighters/prototype-vanguard/prototype-vanguard.glb",
        },
        "source": file_fact(paths["source"], root),
        "coordinateSystem": {
            "unit": "meter",
            "up": "+Y",
            "forward": "+Z",
            "heightMeters": validation["geometry"]["heightMeters"],
            "rootMotion": "none",
            "pivot": "ground-between-feet",
        },
        "bounds": validation["geometry"]["bounds"],
        "geometry": {
            "meshes": glb["meshes"],
            "primitives": glb["primitives"],
            "vertices": glb["vertices"],
            "triangles": glb["triangles"],
            "materialSlots": glb["materials"],
        },
        "textures": texture_facts,
        "skeleton": {
            "skinName": "PV_Skin",
            "armatureName": "PV_Armature",
            "rootBone": "PV_root",
            "bones": validation["rig"]["bones"],
            "deformBones": validation["rig"]["deformBones"],
            "maxInfluences": validation["rig"]["maximumInfluences"],
        },
        "clips": clips,
        "variants": {
            "amber": {"accent": [1.0, 0.32, 0.035]},
            "cyan": {"accent": [0.025, 0.68, 1.0]},
        },
        "fallback": {"type": "capsule", "heightMeters": 2.1, "radiusMeters": 0.48},
        "budgets": {
            "triangles": 12000,
            "vertices": 8000,
            "materialSlots": 4,
            "decodedTextureBytes": 4 * 2**20,
            "glbBytes": 2 * 2**20,
            "sourceBytes": 8 * 2**20,
        },
        "provenancePath": "assets/fighters/prototype-vanguard/provenance.json",
        "validationReportPath": "assets/fighters/prototype-vanguard/reports/validation-report.json",
    }


def build_report(
    paths: dict[str, Path],
    validation: dict[str, Any],
    glb: dict[str, Any],
    findings: list[str],
) -> dict[str, Any]:
    root = paths["root"]
    files = [paths["source"], paths["glb"], paths["turnaround"], paths["deformation"]]
    files.extend(paths["texture_root"] / definition["filename"] for definition in TEXTURE_DEFINITIONS)
    budgets = [
        {"metric": "sourceTriangles", "actual": validation["geometry"]["sourceTriangles"], "cap": 12000},
        {"metric": "sourceVertices", "actual": validation["geometry"]["sourceVertices"], "cap": 8000},
        {"metric": "glbTriangles", "actual": glb["triangles"], "cap": 12000},
        {"metric": "glbVertices", "actual": glb["vertices"], "cap": 8000},
        {"metric": "materialSlots", "actual": glb["materials"], "cap": 4},
        {"metric": "primitives", "actual": glb["primitives"], "cap": 4},
        {"metric": "glbBytes", "actual": paths["glb"].stat().st_size, "cap": 2 * 2**20},
        {"metric": "sourceBytes", "actual": paths["source"].stat().st_size, "cap": 8 * 2**20},
        {"metric": "decodedTextureBytes", "actual": 3 * TEXTURE_SIZE * TEXTURE_SIZE * 4, "cap": 4 * 2**20},
    ]
    for budget in budgets:
        budget["pass"] = budget["actual"] <= budget["cap"]
        if not budget["pass"]:
            findings.append(f"budget failed: {budget['metric']}")
    return {
        "schemaVersion": 1,
        "assetId": ASSET_ID,
        "assetVersion": ASSET_VERSION,
        "pipelineVersion": PIPELINE_VERSION,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "tool": {
            "name": "Blender",
            "version": bpy.app.version_string,
            "buildHash": bpy.app.build_hash.decode("ascii"),
            "platform": "Darwin arm64",
            "execution": "background factory-startup, project-owned scripts, no network",
        },
        "scene": {
            "unitSystem": bpy.context.scene.unit_settings.system,
            "unitScale": bpy.context.scene.unit_settings.scale_length,
            "sourceUp": "+Z",
            "sourceForward": "-Y",
            "exportUp": "+Y",
            "exportForward": "+Z",
            "fps": FRAME_RATE,
            "absoluteOrExternalPaths": 0,
            "hiddenExportObjects": 0,
        },
        "geometry": validation["geometry"],
        "rig": validation["rig"],
        "animations": validation["animations"],
        "materials": {
            "slots": MATERIAL_NAMES,
            "workflow": "glTF PBR metallic-roughness",
            "sourceMaps": [definition["semantic"] for definition in TEXTURE_DEFINITIONS],
        },
        "export": glb,
        "files": [file_fact(path, root) for path in files],
        "budgets": budgets,
        "findings": sorted(set(findings)),
        "result": "pass" if not findings else "fail",
    }


def provenance_entry(
    entry_id: str,
    path: str,
    category: str,
    origin: str,
    creation_method: str,
    license_name: str,
    redistribution: str,
    allowed_use: str,
    root: Path,
    notes: str = "",
) -> dict[str, Any]:
    entry = {
        "id": entry_id,
        "path": path,
        "category": category,
        "origin": origin,
        "author": "Mortal Combat project / Codex MK-006A workflow",
        "creationMethod": creation_method,
        "sourceVersion": ASSET_VERSION if origin != "external-tool" else BLENDER_VERSION,
        "license": license_name,
        "redistribution": redistribution,
        "allowedUse": allowed_use,
        "notes": notes,
    }
    if not path.startswith("http"):
        resolved = root / path
        if resolved.exists() and resolved.name != "provenance.json":
            entry["sha256"] = sha256_file(resolved)
    return entry


def build_provenance(paths: dict[str, Path]) -> dict[str, Any]:
    root = paths["root"]
    entries = [
        provenance_entry("source-blend", repository_relative(paths["source"], root), "source", "deterministic-generated", "Original geometry, UV, PBR, rig, weights, and actions built by versioned Blender scripts", "Original project content", "allowed", "Project source and derivative browser export", root),
        provenance_entry("runtime-glb", repository_relative(paths["glb"], root), "export", "deterministic-generated", "Blender glTF exporter from the project-authored source scene", "Original project content", "allowed", "Browser runtime", root),
        provenance_entry("turnaround-render", repository_relative(paths["turnaround"], root), "render", "deterministic-generated", "Blender Eevee render of project-authored source", "Original project content", "allowed", "Technical-art review evidence", root),
        provenance_entry("deformation-render", repository_relative(paths["deformation"], root), "render", "deterministic-generated", "Blender Eevee pose sheet of project-authored source", "Original project content", "allowed", "Deformation review evidence", root),
        provenance_entry("validation-report", repository_relative(paths["report"], root), "report", "deterministic-generated", "Versioned Blender scene/export validator", "Project metadata", "allowed", "Asset validation", root),
        provenance_entry("runtime-manifest", repository_relative(paths["manifest"], root), "manifest", "deterministic-generated", "Versioned pipeline manifest builder", "Project metadata", "allowed", "Runtime and contract validation", root),
        provenance_entry("provenance-self", repository_relative(paths["provenance"], root), "manifest", "deterministic-generated", "Versioned pipeline provenance builder; self checksum intentionally omitted", "Project metadata", "allowed", "Provenance review", root),
    ]
    for definition in TEXTURE_DEFINITIONS:
        path = paths["texture_root"] / definition["filename"]
        entries.append(
            provenance_entry(
                f"texture-{definition['semantic']}",
                repository_relative(path, root),
                "texture",
                "deterministic-generated",
                f"Original 512x512 {definition['semantic']} atlas generated numerically by fighter_pipeline.py",
                "Original project content",
                "allowed",
                "Prototype fighter PBR material",
                root,
            )
        )
    for filename in [
        "build_test_fighter.py",
        "fighter_pipeline.py",
        "validate_test_fighter.py",
        "build-test-fighter.sh",
        "README.md",
    ]:
        script_path = SCRIPT_DIRECTORY / filename
        entries.append(
            provenance_entry(
                f"script-{filename}",
                repository_relative(script_path, root),
                "script",
                "project-authored",
                "Reviewed versioned offline asset automation",
                "Project repository source",
                "allowed",
                "Reproduce and validate MK-006A asset",
                root,
            )
        )
    for entry_id, script_path, purpose in [
        (
            "script-validate-fighter-assets.mjs",
            root / "tools/assets/validate-fighter-assets.mjs",
            "Independent manifest, GLB, checksum, provenance, evidence, and binary-policy validation",
        ),
        (
            "script-run-two-client.cjs",
            root / "tests/evidence/run-two-client.cjs",
            "Mac/Windows runtime, animation-state, performance, fallback, and combat evidence",
        ),
    ]:
        entries.append(
            provenance_entry(
                entry_id,
                repository_relative(script_path, root),
                "script",
                "project-authored",
                "Reviewed versioned validation/evidence automation",
                "Project repository source",
                "allowed",
                purpose,
                root,
            )
        )
    evidence_root = paths["asset_root"] / "evidence"
    for evidence_path in sorted(evidence_root.glob("mk006a-*.png")):
        entries.append(
            provenance_entry(
                f"evidence-{evidence_path.stem}",
                repository_relative(evidence_path, root),
                "evidence",
                "recorded-test-evidence",
                "Isolated Playwright capture from the MK-006A Mac/Windows two-client scenario",
                "Original project test evidence",
                "allowed",
                "Cross-platform visual and runtime review",
                root,
            )
        )
    evidence_record = root / "tests/evidence/mk006a-2026-08-01.json"
    if evidence_record.exists():
        entries.append(
            provenance_entry(
                "evidence-machine-record",
                repository_relative(evidence_record, root),
                "evidence",
                "recorded-test-evidence",
                "Safe machine-readable summary of the MK-006A Mac/Windows two-client scenario",
                "Project metadata",
                "allowed",
                "Cross-platform acceptance and traceability",
                root,
            )
        )
    entries.append(
        {
            "id": "tool-blender-4.5.12",
            "path": "https://download.blender.org/release/Blender4.5/blender-4.5.12-macos-arm64.dmg",
            "category": "tool",
            "origin": "external-tool",
            "author": "Blender Foundation",
            "creationMethod": "Official checksum-verified portable distribution; not retained in repository",
            "sourceVersion": BLENDER_VERSION,
            "license": "GPL-2.0-or-later tool distribution",
            "termsUrl": "https://www.blender.org/about/license/",
            "redistribution": "not-redistributed-tool",
            "allowedUse": "Offline DCC generation/export",
            "sha256": "f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0",
            "notes": "Official arm64 DMG; mounted read-only outside repository",
        }
    )
    return {
        "schemaVersion": 1,
        "assetId": ASSET_ID,
        "assetVersion": ASSET_VERSION,
        "policy": {
            "originalOnly": True,
            "officialExtractedAssets": False,
            "paidOrCredentialedServices": False,
            "externalContentAssets": False,
            "publicRedistribution": "allowed for every retained content asset",
        },
        "entries": entries,
    }


def build_asset(repository_root: Path) -> dict[str, Any]:
    paths = repository_paths(repository_root)
    ensure_output_directories(paths)
    reset_scene()

    export_collection = bpy.data.collections.new("PV_EXPORT")
    bpy.context.scene.collection.children.link(export_collection)
    render_collection = bpy.data.collections.new("PV_RENDER")
    bpy.context.scene.collection.children.link(render_collection)

    images = create_textures(paths)
    materials = create_materials(images)
    armature = create_armature(export_collection)
    mesh = create_fighter_mesh(export_collection, materials, armature)
    create_actions(armature)

    create_render_environment(render_collection)
    render_sheet(paths["turnaround"], armature, mesh, render_collection, "turnaround")
    render_sheet(paths["deformation"], armature, mesh, render_collection, "deformation")
    clean_render_collection(render_collection)

    armature.animation_data.action = bpy.data.actions[CLIP_SPECS["idle"]["action"]]
    bpy.context.scene.frame_set(1)
    validation, findings = collect_scene_validation(mesh, armature)
    if findings:
        raise RuntimeError("Source validation failed: " + "; ".join(findings))

    bpy.ops.wm.save_as_mainfile(filepath=str(paths["source"]), check_existing=False)
    export_glb(paths["glb"], mesh, armature)
    glb, glb_findings = glb_validation(paths["glb"])
    findings.extend(glb_findings)

    report = build_report(paths, validation, glb, findings)
    write_json(paths["report"], report)
    manifest = build_manifest(paths, validation, glb)
    write_json(paths["manifest"], manifest)
    provenance = build_provenance(paths)
    write_json(paths["provenance"], provenance)
    if report["result"] != "pass":
        raise RuntimeError("Export validation failed: " + "; ".join(report["findings"]))
    return {"report": report, "manifest": manifest, "provenance": provenance}


def validate_open_asset(repository_root: Path) -> dict[str, Any]:
    paths = repository_paths(repository_root)
    if Path(bpy.data.filepath).resolve() != paths["source"].resolve():
        raise RuntimeError("Validator must open the retained prototype source blend")
    mesh = bpy.data.objects.get("PV_FighterMesh")
    armature = bpy.data.objects.get("PV_Armature")
    if mesh is None or armature is None:
        raise RuntimeError("Retained source is missing fighter mesh or armature")
    validation, findings = collect_scene_validation(mesh, armature)
    glb, glb_findings = glb_validation(paths["glb"])
    findings.extend(glb_findings)
    report = json.loads(paths["report"].read_text(encoding="utf-8"))
    comparisons = [
        (report.get("geometry"), validation["geometry"], "geometry report drift"),
        (report.get("rig"), validation["rig"], "rig report drift"),
        (report.get("animations"), validation["animations"], "animation report drift"),
        (report.get("export"), glb, "GLB report drift"),
    ]
    for expected, actual, label in comparisons:
        if expected != actual:
            findings.append(label)
    if findings:
        raise RuntimeError("Independent Blender validation failed: " + "; ".join(findings))
    return {
        "result": "pass",
        "assetId": ASSET_ID,
        "source": repository_relative(paths["source"], paths["root"]),
        "geometry": validation["geometry"],
        "rig": {
            "bones": len(validation["rig"]["bones"]),
            "deformBones": validation["rig"]["deformBones"],
            "maximumInfluences": validation["rig"]["maximumInfluences"],
        },
        "animations": len(validation["animations"]),
        "glb": {"bytes": glb["bytes"], "triangles": glb["triangles"]},
    }
