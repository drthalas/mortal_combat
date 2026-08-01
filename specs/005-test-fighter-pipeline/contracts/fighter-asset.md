# Fighter Asset Contract v1

## Compatibility

- Contract version: `1`.
- Asset ID: `prototype-vanguard`; asset version is independent of protocol/config version.
- Existing network protocol remains version `2`; no message or authoritative state shape changes in MK-006A.
- Runtime accepts only a manifest whose schema, checksums, inventory, budgets, coordinate policy, and required semantic clip map pass validation.

## Public asset paths

```text
/assets/fighters/prototype-vanguard/manifest.json
/assets/fighters/prototype-vanguard/prototype-vanguard.glb
```

The manifest URL is same-origin. Hostnames, query credentials, `..`, filesystem paths, and external buffer/image URIs are forbidden.

## Required manifest shape

```json
{
  "schemaVersion": 1,
  "assetId": "prototype-vanguard",
  "assetVersion": "1.0.0",
  "pipelineVersion": "mk006a-blender-1",
  "displayName": "Vanguard Prototype",
  "glb": {
    "url": "/assets/fighters/prototype-vanguard/prototype-vanguard.glb",
    "repositoryPath": "apps/web/public/assets/fighters/prototype-vanguard/prototype-vanguard.glb",
    "bytes": 0,
    "sha256": "<64 lowercase hex>"
  },
  "source": {
    "repositoryPath": "assets/fighters/prototype-vanguard/source/prototype-vanguard.blend",
    "bytes": 0,
    "sha256": "<64 lowercase hex>"
  },
  "coordinateSystem": {
    "unit": "meter",
    "up": "+Y",
    "forward": "+Z",
    "heightMeters": 2.0,
    "rootMotion": "none",
    "pivot": "ground-between-feet"
  },
  "geometry": {
    "meshes": 1,
    "primitives": 4,
    "vertices": 0,
    "triangles": 0,
    "materialSlots": 4
  },
  "textures": [],
  "skeleton": {
    "skinName": "PV_Skin",
    "armatureName": "PV_Armature",
    "rootBone": "PV_root",
    "bones": [],
    "deformBones": 0,
    "maxInfluences": 4
  },
  "clips": {},
  "variants": {
    "amber": { "accent": [1.0, 0.35, 0.04] },
    "cyan": { "accent": [0.03, 0.65, 1.0] }
  },
  "fallback": { "type": "capsule", "heightMeters": 2.1, "radiusMeters": 0.48 },
  "provenancePath": "assets/fighters/prototype-vanguard/provenance.json",
  "validationReportPath": "assets/fighters/prototype-vanguard/reports/validation-report.json"
}
```

The final machine file contains measured non-zero facts and full texture/bone/clip/budget objects. Unknown keys are rejected by the independent schema validator unless the schema version changes.

## Required semantic clips

| Key           | Exported action          | Loop | Runtime source                                                       |
| ------------- | ------------------------ | ---- | -------------------------------------------------------------------- |
| `idle`        | `PV_idle`                | yes  | no movement/action                                                   |
| `forward`     | `PV_locomotion_forward`  | yes  | positive facing-basis velocity                                       |
| `backward`    | `PV_locomotion_backward` | yes  | negative facing-basis velocity                                       |
| `strafeLeft`  | `PV_strafe_left`         | yes  | negative right-basis velocity                                        |
| `strafeRight` | `PV_strafe_right`        | yes  | positive right-basis velocity                                        |
| `turn`        | `PV_turn`                | yes  | angular motion, including a translational turn-in-place presentation |
| `light`       | `PV_attack_light`        | no   | authoritative attacking/light state                                  |
| `heavy`       | `PV_attack_heavy`        | no   | authoritative attacking/heavy state                                  |
| `block`       | `PV_block_idle`          | yes  | authoritative blocking state                                         |
| `blockedHit`  | `PV_hit_blocked`         | no   | new authoritative blocked event targeting participant                |
| `hit`         | `PV_hit_normal`          | no   | new authoritative hit event targeting participant                    |
| `knockout`    | `PV_knockout`            | no   | authoritative knocked-out state                                      |
| `reset`       | `PV_round_reset`         | no   | authoritative round reset/countdown transition                       |

Each maps to exactly one Babylon animation group after instantiation. Missing or duplicate required groups invalidate the model and preserve the primitive fallback.

## GLB structural contract

- Magic `glTF`, version 2, one JSON chunk and one BIN chunk.
- At least one scene, one root node, one skinned mesh, one skin, one armature root, and the required animation inventory.
- Exactly three embedded images for base color, normal, and metallic/roughness; no image URI.
- No external buffer URI, absolute path, parent traversal, remote URL, data containing a secret-like field, camera, or exported light.
- Position/normal/tangent/UV/joints/weights accessors exist for skinned primitives.
- Index/position accessor counts reconcile with manifest triangles/vertices.
- Joints reference the declared skeleton, and inverse bind matrices exist.
- Bounds/height/pivot and root-drift facts remain inside `budgets.md`.

## Loader contract

```text
load(manifest URL, scene)
  ├─ validate manifest and same-origin paths
  ├─ return existing in-flight/ready container for same scene+URL
  ├─ LoadAssetContainerAsync(GLB URL)
  ├─ validate skeleton + required animation groups
  ├─ ready → instantiate(participant, variant)
  └─ failure → safe status + existing capsule fallback
```

- Exactly one full load is allowed for two identical fighter instances.
- Each instance owns its cloned nodes/skeletons/groups and may play a different semantic clip.
- A disposed scene/instance ignores late async completion and creates no orphan mesh.
- Errors include stable safe categories (`manifest`, `fetch`, `inventory`, `instantiate`, `disposed`) and never include credentials or full local paths.

## Presentation priority contract

```text
knockout
  > blockedHit / hit / reset event overrides
  > light / heavy
  > block
  > forward / backward / strafe / turn
  > idle
```

- Repeated `eventSequence` never replays a hit/reset cue.
- Gameplay state, Health, Guard, damage, collision, event order, round winner, and authoritative position are read-only inputs.
- Blend/playback may affect only presentation. Root motion is ignored/disabled.

## Fallback contract

- The existing capsule is visible while loading.
- On success it is hidden and the fighter is attached at the same authoritative transform.
- On any invalid/missing asset path or instance failure it remains/restores visible and gameplay continues.
- Forced failure is covered by automated and browser smoke tests.

## Versioning

- Change `assetVersion` for any retained source/export/texture/rig/animation/manifest semantic change.
- Change `schemaVersion` only for incompatible manifest shape; runtime must reject unknown versions.
- Change `pipelineVersion` for output-affecting script/tool setting changes.
- None of these versions changes `PROTOCOL_VERSION` unless a separate authoritative-network requirement is accepted.
