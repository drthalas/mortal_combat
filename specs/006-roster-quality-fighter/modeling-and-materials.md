# Modeling, Materials, Rig, and Deformation

## Source contract

- Source: `assets/fighters/kestrel-vale/source/kestrel-vale.blend`.
- Builder: official portable Blender 4.5.12 LTS, background/factory startup, repository-owned scripts, no network/add-on/MCP/credential.
- Export: one embedded-texture GLB at `apps/web/public/assets/fighters/kestrel-vale/kestrel-vale.glb`.
- Scene unit: meters; source +Z up / -Y forward; runtime +Y up / +Z forward; pivot at floor midpoint; object transforms applied.
- All runtime motion is in place. The authoritative fighter anchor owns position and facing.

## Topology and shape standard

The model uses closed, consistently wound modular surfaces with joint overlap hidden inside clothing/guard transitions. Deforming anatomical modules receive longitudinal edge density around shoulders, elbows, wrists, hips, knees, ankles, and fingers; rigid guard/sole/belt pieces do not spend deform loops unnecessarily.

Machine gates:

- zero non-manifold edges, loose vertices, degenerate faces, inverted normals, hidden export duplicates, or unapplied mesh transforms;
- no acceptance-blocking interpenetration in neutral, locomotion extremes, light/heavy contact, block, directional hit, KO, reset, victory, or defeat poses;
- one joined skinned fighter hierarchy with no external resource or absolute path;
- finite position/normal/tangent/UV/joint/weight accessors.

## Rig hierarchy

The new hierarchy uses a `KV_` namespace and remains semantically retargetable from MK-006A.

| Semantic    | MK-006A source              | MK-006B target                                                | Notes                                                    |
| ----------- | --------------------------- | ------------------------------------------------------------- | -------------------------------------------------------- |
| root        | `PV_root`                   | `KV_root`                                                     | In-place, floor pivot, non-gameplay translation          |
| pelvis      | `PV_hips`                   | `KV_hips`                                                     | Main body parent                                         |
| spine lower | `PV_spine`                  | `KV_spine`                                                    | Preserved                                                |
| spine upper | `PV_chest`                  | `KV_spine_02` → `KV_chest`                                    | Added segment improves twist distribution                |
| neck/head   | `PV_neck` / `PV_head`       | `KV_neck` / `KV_head`                                         | Stable semantic pair                                     |
| arm chain   | clavicle/upper/forearm/hand | same semantic names under `KV_` plus upper-arm/forearm twist  | Twist bones reduce candy-wrapper deformation             |
| leg chain   | thigh/shin/foot             | same semantic names under `KV_` plus thigh/shin twist and toe | Toe supports planted roll/readability                    |
| fingers     | hand only                   | thumb/index/middle/pinky simplified groups per side           | Visible hand silhouette; not a full hand-performance rig |

Hard cap: 48 deform bones and four influences per vertex. Every vertex has a declared deform group, normalized weight sum, and no unknown group. Rigid accessories use an appropriate adjacent deform bone rather than an untracked object constraint.

## Weighting and deformation gates

Retained deformation evidence covers:

- arm elevation and shoulder/chest volume;
- elbow flexion plus forearm twist;
- wrist bend and thumb/finger clearance;
- combined spine bend/twist;
- hip abduction/flexion and mantle clearance;
- knee flexion, shin twist, ankle dorsiflexion, toe/sole contact;
- light contact extension, heavy rotational contact, compact block, directional hit, KO floor pose, and reset rise.

Blocking findings are collapse, inversion, detachment, hard clipping, visible weight discontinuity, implausible joint axis, major volume loss, or a planted foot leaving the contact plane at a loop seam.

## Materials and atlases

Exactly three original 1024×1024 maps are numerically authored by the versioned Blender script and embedded in the GLB:

| Semantic           | Color space | Channels / use                                                 |
| ------------------ | ----------- | -------------------------------------------------------------- |
| Base color         | sRGB        | Four atlas regions for skin, cloth, metal base, and accent     |
| Tangent normal     | Non-Color   | Low-amplitude woven/brushed/skin breakup; no downloaded detail |
| Metallic/roughness | Non-Color   | G=roughness, B=metallic; bounded values by material region     |

At most five material slots/primitives are allowed. Runtime palette mutation is restricted to cloned editable base/secondary/accent/metal material parameters; source texture objects and another instance cannot be mutated.

## LOD decision gate

MK-006B ships one LOD0 only if both exact-artifact two-fighter paths meet all of:

- final/median target 60 FPS and no continuous sub-30 interval above five seconds;
- observed fighter readiness at or below two seconds;
- no sustained rendering regression attributed to the fighter;
- hard GLB/decoded-texture/draw-call budgets pass.

Create LOD1 in the next content/storage phase before roster scaling if any evidence path sustains below 45 FPS, readiness exceeds two seconds, or projected four-fighter payload exceeds the documented cumulative threshold.

## Measured result

The final Blender 4.5.12 LTS build and independent retained-source reopen both passed.

| Measurement                                             |                                               Actual |                         Gate | Result |
| ------------------------------------------------------- | ---------------------------------------------------: | ---------------------------: | ------ |
| Source triangles / vertices                             |                                       17,768 / 9,034 |            ≤20,000 / ≤14,000 | Pass   |
| GLB triangles / vertices                                |                                      17,768 / 10,654 |            ≤20,000 / ≤14,000 | Pass   |
| Meshes / primitives / materials                         |                                            1 / 4 / 4 | 1 joined hierarchy / ≤5 / ≤5 | Pass   |
| Total / deform bones                                    |                                              39 / 38 |                   deform ≤48 | Pass   |
| Maximum skin influences                                 |                                                    2 |                           ≤4 | Pass   |
| Unweighted / non-normalized / excess-influence vertices |                                            0 / 0 / 0 |                    0 / 0 / 0 | Pass   |
| Non-manifold edges / loose vertices / degenerate faces  |                                            0 / 0 / 0 |                    0 / 0 / 0 | Pass   |
| Bounds / height / ground                                | min Z 0.000 m, max Z 1.959 m / 1.959 m / floor pivot |  1.92–1.96 m and ground at 0 | Pass   |
| Texture set                                             |               3 embedded 1024² maps / 12 MiB decoded |    exactly 3×1024² / ≤12 MiB | Pass   |
| External buffers / images                               |                                                0 / 0 |                        0 / 0 | Pass   |

The concept, turnaround, wireframe, deformation, and animation sheets were inspected after the
final rebuild. The open face and individual eye/brow/nose/mouth/cheek forms, simplified articulated
fingers, raised left collar, split mantle/hip panels, layered guards, and wedge boots remain readable;
no detached joint, inverted surface, floor penetration, or protected visual motif was found.

LOD0 is the accepted MK-006B decision. Exact two-instance evidence recorded asset readiness of
75.2 ms on Mac/WebGPU and 924 ms on physical Windows/WebGL2. Both HUDs settled at 60 FPS; Mac had
no sub-30 interval and Windows recorded one 583.7 ms shader/load warm-up interval, well below the
5,000 ms hard gate. LOD1 is therefore deferred and must be reconsidered before roster scaling or
after production arena/VFX cost is introduced.
