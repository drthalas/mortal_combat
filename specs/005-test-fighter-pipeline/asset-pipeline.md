# MK-006A Blender and Asset Pipeline

**Workflow**: Official portable Blender 4.5.12 LTS + offline versioned repository scripts

**MCP status**: Not used; no trusted Blender MCP is installed or required

## Security and permission model

| Surface               | Policy                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------- |
| Blender distribution  | Official Blender Foundation arm64 DMG only; filename and SHA-256 pinned in this document |
| Installation          | Read-only temporary mount; no system-wide install or add-on                              |
| Python                | Blender-bundled Python; only reviewed files under `tools/blender/`                       |
| Network               | No network call from Blender or project scripts                                          |
| Secrets               | No token, key, credential-store access, environment credential, or secret scene property |
| Read scope            | Versioned script/config inputs and generated source scene under this repository          |
| Write scope           | Exact allowlisted prototype source, texture, render, report, and public GLB directories  |
| Execution             | Non-interactive `--background --factory-startup --python ... -- ...`                     |
| External add-ons      | None                                                                                     |
| Arbitrary code bridge | None; no MCP/socket/HTTP eval endpoint                                                   |

Pinned distribution:

```text
filename: blender-4.5.12-macos-arm64.dmg
version: Blender 4.5.12 LTS
build hash: 84afd5f785f7
sha256: f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0
source: https://download.blender.org/release/Blender4.5/
```

The distribution, checksum manifest, mount, caches, and Blender user preferences are temporary local prerequisites and never enter Git.

## Repository asset layout

```text
assets/fighters/prototype-vanguard/
├── evidence/
│   ├── mk006a-mac-blocked-hit.png
│   ├── mk006a-mac-result.png
│   ├── mk006a-mac-waiting.png
│   ├── mk006a-windows-blocked-hit.png
│   └── mk006a-windows-result.png
├── provenance.json
├── reports/validation-report.json
├── renders/deformation-sheet.png
├── renders/turnaround.png
├── source/prototype-vanguard.blend
└── textures/
    ├── prototype-vanguard-base-color.png
    ├── prototype-vanguard-metallic-roughness.png
    └── prototype-vanguard-normal.png

apps/web/public/assets/fighters/prototype-vanguard/
├── manifest.json
└── prototype-vanguard.glb
```

Temporary `.blend1`, render frames, unpacked `.gltf/.bin`, caches, downloaded tools, and experimental exports are ignored and not retained.

## Clean-machine setup

1. Download the exact official DMG and adjacent official SHA-256 manifest from the pinned Blender release directory.
2. Compare `shasum -a 256` with the pinned and official manifest values before mounting.
3. Mount the image read-only to a temporary directory.
4. Confirm `Blender --background --version` reports the pinned LTS version/build hash.
5. Review the current `tools/blender/` diff before execution.
6. Run the build wrapper with the explicit Blender executable path.
7. Run independent Node/Vitest validators after Blender exits.

No API account, license server, paid subscription, browser extension, or Blender preference migration is needed.

## Pipeline stages

### 1. Scene bootstrap and source construction

- Start from factory settings and delete every default object/data block not explicitly created.
- Set metric units, unit scale 1.0, 30 FPS, world axis conventions, color management, deterministic names, and render settings.
- Construct only original mesh geometry from reviewed numeric primitives/profile data.
- Use an explicit internal identity `prototype-vanguard`; the display label remains separate configuration data.

### 2. Geometry cleanup and normalization

- Apply object transforms before binding/export.
- Set source height to 2.00 m and place the armature/root on `y=0` ground between the feet.
- Use Blender `Z` up and glTF export conversion to runtime `Y` up; facing convention is documented in the manifest and tested after GLB parse/load.
- Merge redundant vertices, remove degenerate faces, calculate outward normals, create UVs, and compute tangents during export.
- Run edit-mode non-manifold and loose-geometry checks on the evaluated export mesh.
- Retain no hidden helper geometry in the exported collection.

### 3. UV and PBR authoring

- Generate three deterministic original 512×512 PNG maps: sRGB base color, linear normal, and linear metallic/roughness.
- Use UV regions for skin, cloth, metal, and configurable accent surfaces.
- Set `base_color` image to sRGB; normal and metallic/roughness to Non-Color.
- Use glTF-compatible Principled BSDF inputs only; no unsupported procedural shader is required at runtime.
- Pack/embed all GLB images while retaining authored source PNGs for review/reproduction.

### 4. Humanoid rig and skinning

- Create the stable `PV_` hierarchy with one ground root and a deform skeleton.
- Normalize rest transforms and consistent roll; do not use constraints or drivers required at runtime.
- Bind the consolidated export mesh through named vertex groups.
- Validate no unweighted vertex, no influence outside deform bones, at most four influences, and normalized sums.
- Render/report shoulder, elbow, wrist, hip, knee, foot, and combined attack/block poses.

### 5. Animation authoring

- Create the action names and timings in the manifest contract.
- Author in-place root and hips motion; root translation/yaw drift must stay inside budget.
- Use consistent frame 1 start and inclusive frame ranges at 30 FPS.
- Add semantic timing markers for attack windup/active/recovery observation; these markers never become hit authority.
- Set loop behavior in the manifest/runtime map, not by guessing from action names.
- Keep `PV_validation_poses` in the source scene and exclude it from runtime state selection.

### 6. Source validation

The Blender validator emits or fails on:

- Blender version and build hash;
- object/data/material/action naming;
- evaluated bounds, scale, origin, axes, triangles, vertices, meshes, and material slots;
- non-manifold, loose, degenerate, normal, and UV findings;
- texture paths, dimensions, color spaces, and packing/export status;
- armature hierarchy, deform bones, weight influence and normalization facts;
- action inventory, frame ranges, seconds, loop contract, markers, and sampled root drift;
- source/output sizes and SHA-256 values;
- budget pass/fail and exact failure list.

The source `.blend` is saved only after scene-level validation passes.

### 7. GLB export

- Export only the named fighter collection/armature and all required actions.
- Use binary GLB, materials/images, skins, animations, tangents, and Y-up conversion.
- Do not export cameras, lights, validation-only helper meshes, absolute paths, custom secrets, or external buffers/images.
- Save to the fixed Vite public asset location and compute checksum/size.

### 8. Independent validation

The Node/Vitest path reads the manifest and GLB directly, without Blender:

- validate JSON schemas and file checksums;
- parse the GLB header and JSON/BIN chunks;
- reject external buffer/image URIs and unsupported path forms;
- inventory scenes/nodes/meshes/primitives/materials/textures/images/skins/joints/animations;
- compare accessor counts and animation names with report/manifest budgets;
- validate runtime URL, variant/clip map, root-motion policy, dimensions, and provenance references;
- enforce repository binary limits and forbid unknown asset files.

### 9. Babylon integration

- Fetch/parse the manifest before attaching the model.
- Lazy-load one `AssetContainer` promise per scene/URL and validate animation-group names.
- Instantiate one independent model/skeleton/animation-group set per participant.
- Apply data-driven accent material values for amber/cyan without duplicating the GLB.
- Parent the instance root to the existing participant transform and leave gameplay scale/collision constants untouched.
- Keep the primitive capsule visible until ready, restore it on failure, and expose a safe asset status for evidence.

### 10. Reproduction and drift check

1. Copy tracked source/export/report/renders to a temporary comparison location if needed.
2. Re-run Blender from factory startup.
3. Re-run independent validators.
4. Compare semantic manifest/report facts and retained-file checksums.
5. If Blender binary serialization or PNG metadata is not byte-stable, document it and compare normalized semantic reports; do not claim bitwise reproducibility falsely or replace a physically tested checksum silently.

The MK-006A clean reruns produced identical GLB JSON, names, counts, bounds, accessors, budgets, and visual/runtime meaning, but not a stable BIN checksum on every Blender 4.5.12 export. The variance was confined to index ordering in three accessors and six normal-accessor bytes. The accepted runtime artifact remains the exact Mac/Windows-tested GLB at SHA-256 `e06b2b925e40d629aa3f6abdb0d55df78547cc3221f76aaa45cb7726386ce214`. The wrapper validates a rebuilt artifact semantically, then intentionally fails against the retained evidence checksum when its bytes differ; a new checksum requires a fresh cross-platform evidence run.

## Binary policy

- `.blend`, `.glb`, and evidence PNGs are marked binary in `.gitattributes` and are not LFS pointers.
- The runtime GLB, final source, three authored maps, two `960×480` RGB review renders, and five required platform screenshots are retained.
- Blender download, caches, temporary frames, experiments, unpacked exports, and duplicate GLBs are excluded.
- SHA-256 and tool/asset version are recorded in machine manifests.
- Checked-in assets are validated in normal test/CI without Blender or LFS. Blender-enabled regeneration is a documented local gate.
- Any file above 10 MiB or feature binary total above 20 MiB stops before staging and requires Owner storage approval.

## Failure handling

| Failure                                      | Required behavior                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Pinned Blender unavailable/checksum mismatch | Stop; do not execute or substitute an unpinned build silently                              |
| Script output escapes allowlist              | Fail before write                                                                          |
| Source validation failure                    | Do not publish `.blend`/GLB as accepted output                                             |
| GLB inventory/checksum mismatch              | Build/test fails; runtime uses primitive fallback                                          |
| Missing animation group                      | Runtime rejects fighter instance and keeps fallback                                        |
| Asset request fails/arrives after disposal   | No unhandled rejection; no orphan instance; fallback/cleanup remains                       |
| Binary cap exceeded                          | Stop for Owner storage decision                                                            |
| Unknown license/provenance                   | Exclude the item and stop readiness claim                                                  |
| Mac or Windows graphics-path failure         | `Needs Fix` if scoped; `Blocked` only after allowed environment alternatives are exhausted |

## Retargeting contract

- Source skeleton semantics are captured by stable names and parent relationships in the manifest.
- Future character meshes may bind to an equivalent humanoid semantic hierarchy or pass through an explicit mapping table.
- Animation retargeting must preserve root/hips separation, in-place gameplay policy, joint orientations, clip names/semantic keys, and timing markers.
- A future asset that needs extra twist/facial/accessory bones may add non-gameplay bones without changing the semantic spine/limb contract.
- Retarget quality always requires deformation review; a tool reporting success is insufficient.
