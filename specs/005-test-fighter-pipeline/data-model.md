# Data Model: Original Test Fighter Art Pipeline

## Naming and coordinate conventions

- Stable asset ID: `prototype-vanguard`; display name is replaceable presentation configuration.
- Blender source: metres, `Z` up, forward along local `-Y`; runtime/glTF: metres, `Y` up, forward convention normalized and validated by manifest/runtime tests.
- Runtime participant root stays at authoritative horizontal position on ground. Mesh/armature local offsets may not encode gameplay displacement.
- All paths in manifests are POSIX repository-relative or public URL paths; absolute paths and parent traversal are forbidden.
- All checksums are lowercase SHA-256 hex.

## FighterAssetManifest

| Field                                     | Type                        | Rule                                                                |
| ----------------------------------------- | --------------------------- | ------------------------------------------------------------------- |
| `schemaVersion`                           | literal `1`                 | Manifest compatibility                                              |
| `assetId`                                 | stable string               | `prototype-vanguard` for MK-006A                                    |
| `assetVersion`                            | semver-like string          | Changes with retained binary/contract change                        |
| `pipelineVersion`                         | string                      | Versioned Blender pipeline identity                                 |
| `displayName`                             | string                      | Replaceable UI fallback; not authoritative identity                 |
| `glb.url`                                 | public absolute-path string | Same-origin Vite path; no hostname/credential/query                 |
| `glb.repositoryPath`                      | repo-relative path          | Exactly one retained runtime GLB                                    |
| `glb.sha256` / `bytes`                    | checksum/integer            | Must match file                                                     |
| `source.repositoryPath`                   | repo-relative `.blend` path | Must exist and stay under binary cap                                |
| `source.sha256` / `bytes`                 | checksum/integer            | Must match file                                                     |
| `coordinateSystem`                        | object                      | unit, up, forward, height, pivot/root policy                        |
| `bounds`                                  | object                      | measured min/max and total height                                   |
| `geometry`                                | object                      | mesh, primitive, triangle, vertex, material/draw-call facts         |
| `textures[]`                              | array                       | map semantic, dimensions, color space, bytes/checksum, embedding    |
| `skeleton`                                | object                      | skin/armature names, root, required bones, counts, influence policy |
| `clips`                                   | semantic map                | runtime key → exported action, loop, duration, priority             |
| `variants`                                | record                      | amber/cyan accent values/material targets                           |
| `fallback`                                | object                      | primitive type/scale/color behavior                                 |
| `budgets`                                 | object                      | accepted caps and pass state                                        |
| `provenancePath` / `validationReportPath` | paths                       | Required paired records                                             |

### Manifest invariants

- Runtime consumes only declared asset/clip/variant fields; it never derives a final fighter identity from an avatar color or participant array index.
- Each required semantic clip appears exactly once and maps to one exported animation group.
- Validation-only actions may exist in source but cannot be selected by runtime state.
- Checksums/sizes are facts, not optional documentation.
- One manifest describes both amber/cyan instances; geometry/GLB is not duplicated by variant.

## ProvenanceManifest

| Field                      | Rule                                                                    |
| -------------------------- | ----------------------------------------------------------------------- |
| `schemaVersion`            | literal `1`                                                             |
| `assetId` / `assetVersion` | Must match fighter manifest                                             |
| `policy`                   | Original-only, no extracted assets, external-content approval boundary  |
| `entries[]`                | One entry per retained/generated/tool prerequisite item                 |
| `entries[].id`             | Stable and unique                                                       |
| `entries[].path`           | Repo-relative retained file or official external tool URL               |
| `entries[].category`       | source/texture/animation/export/render/evidence/script/tool             |
| `entries[].origin`         | project-authored/deterministic-generated/existing-project/external-tool |
| `entries[].license`        | Explicit identifier/project-content term                                |
| `entries[].redistribution` | allowed/not-redistributed-tool/forbidden                                |
| `entries[].sha256`         | Required for retained files except declared self-reference              |

`forbidden` entries cannot coexist with a review-ready retained path.

## AssetValidationReport

```text
AssetValidationReport
├── schema/pipeline/asset/tool identities
├── generatedAt and environment (safe versions only)
├── files[]: path, role, bytes, sha256
├── scene
│   ├── unit/axes/fps/color management
│   ├── object/collection inventory
│   └── absolute/external path findings
├── geometry
│   ├── bounds/height/pivot
│   ├── vertices/triangles/meshes/material slots
│   └── non-manifold/degenerate/loose/normal/UV facts
├── materials/textures
├── rig
│   ├── hierarchy/bones/deform bones
│   ├── unweighted/excess influence/normalization facts
│   └── required joint presence
├── animations[]
│   ├── action/semantic/range/duration/loop
│   ├── markers
│   └── root translation/yaw drift
├── export
│   └── GLB inventory and embedding facts
├── budgets[]: metric, actual, cap, pass
└── result: pass/fail plus stable findings[]
```

A report is accepted only when `result=pass` and every hard budget row passes.

## HumanoidRig

Required semantic hierarchy:

```text
PV_root
└── PV_hips
    ├── PV_spine
    │   └── PV_chest
    │       ├── PV_neck
    │       │   └── PV_head
    │       ├── PV_clavicle.L → PV_upper_arm.L → PV_forearm.L → PV_hand.L
    │       └── PV_clavicle.R → PV_upper_arm.R → PV_forearm.R → PV_hand.R
    ├── PV_thigh.L → PV_shin.L → PV_foot.L
    └── PV_thigh.R → PV_shin.R → PV_foot.R
```

Additional toe/twist/accessory bones are allowed only inside the total cap and must be declared. `PV_root` remains stationary for gameplay clips. Deform groups reference declared deform bones only.

## AnimationClipDefinition

| Field             | Rule                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `semantic`        | idle/forward/backward/strafeLeft/strafeRight/turn/light/heavy/block/blockedHit/hit/knockout/reset |
| `action`          | Stable exported `PV_*` name                                                                       |
| `loop`            | Explicit boolean                                                                                  |
| `durationSeconds` | Measured export duration inside one-frame budget                                                  |
| `blendInSeconds`  | Presentation transition duration                                                                  |
| `priority`        | KO > hit/reset > attack > block > locomotion > idle                                               |
| `markers`         | Optional presentation-only windup/active/recovery observations                                    |
| `rootMotion`      | Literal `none` for every gameplay clip                                                            |

## FighterPresentationCue

The browser derives one cue without mutating authoritative state:

```text
knocked_out state                     → knockout
new normal hit event targeting self  → hit (bounded non-loop override)
new blocked event targeting self     → blockedHit (bounded non-loop override)
countdown entered after result        → reset (bounded non-loop override)
attacking(light/heavy)                → light/heavy
blocking                              → block
velocity in facing basis              → forward/backward/strafeLeft/strafeRight
angular velocity at/above threshold   → turn (before translational locomotion)
otherwise                             → idle
```

Event overrides are keyed by `eventSequence`, deduplicated, and expire by clip duration or replacement by a higher-priority authoritative state.

## FighterAssetCache

| State      | Meaning                                            |
| ---------- | -------------------------------------------------- |
| `idle`     | No request started                                 |
| `loading`  | One shared in-flight container promise             |
| `ready`    | Validated container reusable for instantiation     |
| `failed`   | Stable safe error retained; fallback stays visible |
| `disposed` | Scene no longer accepts late instances             |

Cache key is scene identity plus GLB URL. One successful cache may create multiple independently controlled instances. Asset container disposal happens once with scene teardown.

## FighterInstance

| Field             | Rule                                                                        |
| ----------------- | --------------------------------------------------------------------------- |
| `participantId`   | Existing authoritative participant identity                                 |
| `root`            | Babylon transform root controlled from current render participant transform |
| `skeletons`       | Instance-local cloned skeleton inventory                                    |
| `animationGroups` | Instance-local semantic map                                                 |
| `fallbackMesh`    | Existing capsule retained for failure/recovery                              |
| `activeCue`       | Current semantic cue and event sequence/source                              |
| `variant`         | Amber or cyan material accent only                                          |
| `status`          | loading/ready/fallback/disposed                                             |

Instance removal stops/disposes its animations/nodes but does not dispose the shared container or another participant.

## CrossPlatformEvidence

Extends existing MK-005 evidence with:

- asset/pipeline/manifest/GLB checksums and byte sizes;
- per-client asset request count, asset-ready duration, loaded/fallback status, semantic clips observed, material/mesh/skeleton counts;
- WebGPU/WebGL2 path, FPS/frame-time observation, browser errors, screenshot paths;
- local/remote locomotion/combat/KO/reset state coverage and authoritative event/resource/result consistency;
- visual/deformation/transition findings and explicit limitations.

It contains no reconnect claim, access route, token, key, credential, profile path, or private machine detail.
