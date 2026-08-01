# Data Model: First Roster-Quality Fighter

## RosterFighterManifest

The strict same-origin JSON contract for one replaceable fighter asset.

| Field                                     | Type                                     | Rules                                                               |
| ----------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| `schemaVersion`                           | integer                                  | `2` for the roster-quality contract                                 |
| `assetId`                                 | string                                   | Stable kebab-case `kestrel-vale`                                    |
| `assetVersion`                            | semver string                            | Changes when retained asset content changes                         |
| `pipelineVersion`                         | string                                   | Stable MK-006B build workflow identifier                            |
| `displayName`                             | string                                   | `Kestrel Vale`; presentation only                                   |
| `biography`                               | string                                   | Short original identity text; no gameplay authority                 |
| `visualRole`                              | string                                   | Concise silhouette/temperament statement                            |
| `glb` / `source`                          | FileFact                                 | Repository path, bytes, SHA-256; GLB also has same-origin URL       |
| `coordinateSystem`                        | object                                   | Meter, +Y up, +Z forward, ground-between-feet pivot, no root motion |
| `bounds`                                  | object                                   | Valid finite minimum and maximum vectors                            |
| `geometry`                                | object                                   | Mesh/primitive/vertex/triangle/material measured facts              |
| `textures`                                | TextureFact[]                            | Three embedded 1024² original maps and color spaces                 |
| `skeleton`                                | SkeletonContract                         | Names, root, semantic map, bone/influence facts                     |
| `clips`                                   | Record<AnimationSemantic, AnimationClip> | Exactly one entry for every required semantic                       |
| `variants`                                | Record<amber\|cyan, PaletteVariant>      | Instance-local palette and non-color marker rules                   |
| `presentation`                            | PresentationProfile                      | Effect, hit-stop, camera, and audio-hook bounds                     |
| `fallback`                                | object                                   | Existing playable capsule dimensions                                |
| `budgets`                                 | AssetBudgets                             | Hard caps copied into machine validation                            |
| `provenancePath` / `validationReportPath` | string                                   | Safe repository-relative references                                 |

## FileFact / TextureFact

`FileFact` contains `repositoryPath`, `bytes`, and lowercase SHA-256. A public runtime file additionally declares a leading-slash same-origin `url`. `TextureFact` also declares semantic, width, height, color space, and embedded status. Paths cannot be absolute, parent-relative, remote, or credential-bearing.

## SkeletonContract

| Field                                  | Meaning                                                      |
| -------------------------------------- | ------------------------------------------------------------ |
| `armatureName`, `skinName`, `rootBone` | Exact GLB/source identifiers                                 |
| `bones`                                | Complete declared bone-name list                             |
| `deformBones`                          | Measured deform count, max 48                                |
| `maxInfluences`                        | Maximum non-zero weights per vertex, max 4                   |
| `semanticMap`                          | Stable generic semantic to `KV_` bone mapping                |
| `prototypeRetargetMap`                 | MK-006A `PV_` semantic bone to compatible `KV_` bone mapping |

Validation requires all declared deform groups to exist, all skinned vertices to have normalized weights, and zero unknown/unweighted/excess-influence vertices.

## AnimationSemantic / AnimationClip

`AnimationSemantic` is one of:

`idle`, `forward`, `backward`, `strafeLeft`, `strafeRight`, `turn`, `light`, `heavy`, `block`, `blockedHit`, `guardBreak`, `hitLeft`, `hitRight`, `knockout`, `reset`, `victory`, `defeat`.

Each `AnimationClip` declares:

- exact unique action name;
- loop flag and positive duration;
- blend-in seconds and presentation priority;
- `rootMotion: none` plus measured root translation/yaw drift;
- optional presentation-only markers (`windup`, `contact`, `recovery` as normalized clip fractions or frames).

The animation controller selects semantics from replicated state/events. A clip never changes authoritative position, hit timing, contact, damage, block, resource, round, or result.

## PaletteVariant

| Field                                  | Rules                                                  |
| -------------------------------------- | ------------------------------------------------------ |
| `base`, `secondary`, `accent`, `metal` | Finite RGB arrays in `[0,1]`                           |
| `marker`                               | `solid-chevron` for amber or `double-bars` for cyan    |
| `valueClass`                           | Different light/dark ordering for grayscale separation |

Each instance receives cloned editable materials. Geometry, GLB URL, skeleton, actions, and manifest are shared; material objects, animation groups, marker object, effects, and disposal are not.

## PresentationCue

| Field           | Meaning                                                                    |
| --------------- | -------------------------------------------------------------------------- |
| `sequence`      | Monotonic authoritative combat event sequence used for deduplication       |
| `semantic`      | `blockedHit`, `hitLeft`, `hitRight`, or `reset`                            |
| `attack`        | Existing `light`/`heavy` metadata when available                           |
| `worldPosition` | Presentation-only point derived from current replicated actor/target poses |
| `effectId`      | Stable `impact.normal` or `impact.blocked` identifier                      |
| `audioCueId`    | Stable future hook; no playback in MK-006B                                 |
| `hitStopMs`     | 0–70 ms animation-only bound                                               |
| `shake`         | Duration/intensity within manifest cap and runtime preference              |
| `expiresAt`     | Client monotonic time; cue cannot survive disposal/reset                   |

Lifecycle: `unseen → active → expired/disposed`. A sequence can activate at most once per client. Network state continues through every state.

## FighterPresentationState

Transient per-instance state owned by the scene:

- selected animation semantic and transition timestamp;
- terminal outcome: `none`, `victory`, or `defeat`;
- last processed cue sequence;
- current visual hit-stop deadline;
- variant marker mesh/material;
- active bounded effect objects;
- disposal flag.

It has no serialization path to the server and cannot mutate a `MatchSnapshot` or protocol message.

## AssetValidationReport

Machine-generated, checksum-bound facts for Blender/tool identity, scene safety, geometry, rig/weights, animation inventory/markers/root drift, materials/textures, GLB inventory, files, hard budgets, findings, and pass/fail result. Result is `pass` only when findings are empty and every hard budget passes.

## CrossPlatformEvidenceRecord

Contains only safe facts:

- test date and exact git branch/commit-or-working-tree marker;
- exact manifest, GLB, pipeline, and report SHA-256;
- physical-Windows attempt outcome and fallback reason if used;
- anonymized platform/browser/graphics path descriptors;
- isolated client roles and one-load/two-instance observations;
- state/effect/palette/fallback/reconnect/rematch coverage;
- renderer, FPS/frame time, below-30 interval, load/decode/instantiate facts;
- matching authoritative events/resources/results;
- repository-relative screenshot paths and findings;
- explicit statement that credentials, private host data, and absolute paths are absent.
