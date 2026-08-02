# Research and Decisions: Camera Controls and Four-Fighter Roster MVP

## Decision 1 — Pointer Lock lifecycle and capture-click rule

**Decision**: The arena canvas is the only Pointer Lock target. The first overlay says `Нажмите, чтобы начать`; its activation or a primary canvas click while unlocked requests native canvas lock and is consumed. After native Escape release the overlay says `Нажмите, чтобы продолжить`; recapture is also consumed. Combat buttons are honored only while that exact canvas owns Pointer Lock. `pointerlockchange` is the sole observed ownership transition. Blur, visibility change, pointer leave, mouse leave, mouse release, and boundaries clear held input where appropriate but never call `exitPointerLock()`; arena disposal is the only application-owned exit and records its reason.

**Rationale**: Consuming start/continue prevents accidental light attacks while making Pointer Lock practically invisible in normal play. Native Escape preserves browser security behavior. Avoiding app-triggered release on environment signals removes the confirmed vertical escape path; real browser/system losses remain observable and recoverable.

**Rejected**: attack on the first click (conflict), click-drag look (violates Owner baseline), page-wide lock (ambiguous focus), synthetic Escape handling (browser owns release), Pointer Capture, absolute cursor coordinates, Babylon default camera input, and application release on blur/visibility/leave/button/boundary events.

## Decision 2 — Pure smoothed yaw/pitch controller

**Decision**: Add a framework-independent camera controller that accumulates relative mouse intent into target yaw/pitch, advances current angles and angular velocities with bounded acceleration/deceleration and stopping-distance braking, normalizes yaw, clamps pitch, caps long-frame delta, and exposes a planar forward/right basis. Sensitivity is a bounded local multiplier. Initial values are recorded in `camera-controls.md` and finalized after Owner playtest.

**Rationale**: Pure deterministic math is regression-testable and avoids coupling Pointer Lock/browser events to Babylon rendering. Acceleration/deceleration proves smoothness structurally rather than hiding it with a visual tolerance.

**Rejected**: Babylon default input plugin (harder lifecycle/mapping control), direct angle jumps (Owner defect), DOM-only easing (untestable authority intent), target following/lock-on (product violation).

## Decision 3 — Camera orbit and obstruction foundation

**Decision**: Keep a third-person boom around the local authoritative anchor using independent camera yaw/pitch, configurable target height/distance/height/shoulder offset, and existing bounded shake. Cast a scene ray from target to desired position against meshes explicitly marked as camera obstructions; shorten the boom by a padding margin down to a minimum distance and smoothly restore it when clear.

**Rationale**: This proves the collision/obstruction seam without adding production arena collision, target lock, or physics dependency.

**Rejected**: camera follows fighter facing (recreates feedback), production occlusion fading (arena scope), physics package (unnecessary dependency), forced target framing (hard lock behavior).

## Decision 4 — Continuous camera-relative movement and facing intent

**Decision**: W/S/A/D is sampled from the current camera yaw every simulation sample. Movement and facing remain independent: movement follows the camera basis; desired facing follows camera forward and is smoothed by the shared locomotion step. Strafe/backward never directly requests a 180-degree movement-facing flip. The old per-key-combination frozen basis is removed because camera yaw no longer derives from fighter facing.

**Rationale**: Players expect held W to follow a turning camera. Separating the camera breaks the MK-004 feedback loop, so the old frozen basis is no longer needed and would feel stale.

**Rejected**: retain frozen basis (not truly camera-relative while turning), face movement direction (breaks strafe/backward), client-only mesh rotation (authority divergence).

## Decision 5 — Authoritative bounded attack-start turn

**Decision**: Light/heavy command intent carries a normalized camera-facing vector. At server acceptance, compute a target from actual authoritative facing toward the requested direction capped to `12°`. Store that target for the attack windup and use the normal bounded angular transition; activation geometry uses the actual resulting facing. Block commands carry no facing. No target ID is sent or inferred.

**Rationale**: The cap matches the GDD playtest proposal and produces responsive attacks without auto-hit. The server owns the cap and geometry. A miss beyond the actual arc remains valid.

**Rejected**: client reports target/hit (authority violation), snap to camera (Owner defect), uncapped windup turn (soft lock), post-active bending (guaranteed correction).

## Decision 6 — Input map

**Decision**: Captured LMB=`light`, captured RMB hold/release=`block_start`/`block_end`, `E` non-repeat keydown=`heavy`, W/S/A/D movement, mouse yaw/pitch, Escape native release. Context menu is suppressed only over the arena. Keyboard arrows and legacy Shift behavior are removed from the playtest map to prevent hidden conflicts; no alternate mapping is introduced without later usability evidence.

**Rationale**: This is the exact Owner baseline and makes press/hold/release semantics explicit.

## Decision 7 — Protocol v3 and selection lifecycle

**Decision**: Bump `PROTOCOL_VERSION` to 3. `create_room` and `join_room` require `{fighterId,paletteId}`. Participant/room/snapshot state includes both fields. The server validates against frozen config and owns the lock. The guest selects after name entry and before room actions; reconnect and rematch reuse participant state; deliberate room leave returns the UI to selection.

**Rationale**: Selection and per-fighter authority are incompatible mandatory state, so pretending v2 compatibility would create unsafe defaults. Pre-room selection preserves immediate waiting-arena entry and countdown timing.

**Rejected**: client-only selection (cross-client mismatch), selection after countdown (load race), optional v2 fields (ambiguous authority), a new lobby service (scope expansion).

## Decision 8 — Four original identities

**Decision**: Use four replaceable internal identities:

| ID             | Display name | Archetype        | MVP visual/gameplay emphasis                                                               |
| -------------- | ------------ | ---------------- | ------------------------------------------------------------------------------------------ |
| `aster-rime`   | Aster Rime   | frost/control    | tall crystalline guard silhouette, deliberate movement, longest controlled heavy reach     |
| `kestrel-vale` | Kestrel Vale | flame/aggression | accepted asymmetric pressure silhouette, warm value language, fastest pressure timings     |
| `orun-coil`    | Orun Coil    | storm/range      | broad conductor/ring silhouette, measured movement, strongest non-projectile basic spacing |
| `sena-gale`    | Sena Gale    | blade/mobility   | lean paired-blade presentation silhouette, fastest movement/turn, lower basic commitment   |

All names, biographies, palettes, modules, and profiles are original project configuration. No identity claims mapping to a protected character. No projectile/signature action is added; basic-profile distinction is sufficient for this phase.

## Decision 9 — One accepted heavy source, four non-recolor presentations

**Decision**: Reuse the exact accepted Kestrel Vale GLB and animation inventory for all four local MVP entries. Apply per-instance non-uniform proportions within safe visual bounds, independent material palettes, and original procedural non-colliding silhouette modules (crystal plates, collar/mantle, conductor rings, paired blade forms). Slot markers remain a second mirror cue. Geometry modules never change hit/collision shape.

**Rationale**: The regular-Git budget has only 916,405 B remaining; three roster-quality `.blend`/GLB packages cannot be committed safely. Shared rig reuse is explicitly allowed, while proportion/accessory/value/marker differences are materially more than recolor and can be reviewed at match distance.

**Rejected**: commit three new GLBs (budget violation), LFS/cloud migration (not authorized), simple palettes only (fails distinction), runtime-generated gameplay colliders (authority change), protected reference models (rights violation).

## Decision 10 — Bounded gameplay profiles

**Decision**: Add four strict config profiles with Health/Guard fixed at the accepted 100 baseline and bounded variations only in movement/turn plus current light/heavy timing, reach, arc, damage, and Guard pressure. Shared safe envelopes reject invalid configs. Server selects by participant fighter ID; the slice config sends profile facts required for matching local prediction.

**Rationale**: It creates observable identity without changing resources, special systems, or authority. Fixed Health/Guard avoids silently changing an accepted GDD baseline.

## Decision 11 — Local heavy-asset workspace and backup

**Decision**: Track a platform-neutral JSON manifest and Node verify/sync tool. Runtime/source logical paths live under an environment-selected `MK_LOCAL_ASSET_ROOT`; a second `MK_LOCAL_ASSET_BACKUP_ROOT` is required for final evidence. Initial proof copies the already accepted Kestrel `.blend` and GLB into both ignored roots and verifies bytes/checksums. Git ignores `.local-assets/` and `.local-assets-backup/`; no committed file contains their absolute roots.

**Rationale**: This proves the local storage/backup contract without creating new heavy content or a cloud dependency and leaves a later Bucket migration able to preserve logical paths/checksums.

**Rejected**: new Git binaries (budget), symlink-only policy (fragile across platforms), hard-coded Mac paths (privacy/portability), Railway Bucket now (explicitly excluded), no backup (Owner risk).

## Decision 12 — Physical evidence and manual gates

**Decision**: First run the automated control gate, then expose an isolated LAN build for Owner camera/movement acceptance. After roster completion, retry the physical Windows laptop and run instrumented Mac Mini Chrome/WebGPU plus physical Windows Edge/WebGL2 through select, mirror, all four identities, full match, rematch, reconnect, return, fallback, and performance. The Owner's final environment rule classifies Screen Sharing/VM as diagnostic only; future native manual verdicts require direct physical MacBook Chrome and physical Windows Edge/Chrome.

**Rationale**: Automated math cannot judge camera feel or visual differentiation; two tabs cannot prove cross-platform network/runtime behavior.

## Resolved Questions

| Question                                        | Resolution                                                                |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| Does first canvas click attack?                 | No; it captures only.                                                     |
| Does mouse require button hold?                 | No; relative motion while captured controls yaw/pitch.                    |
| Does strafe face movement?                      | No; camera intent controls a bounded facing transition.                   |
| Is attack assisted toward an opponent?          | No; only a 12° server-owned turn toward camera intent, with valid misses. |
| Does character select occur inside the arena?   | No; selection is confirmed before create/join.                            |
| Do reconnect/rematch lose selection?            | No; participant state reuses it.                                          |
| Are three new heavy fighter binaries committed? | No; one accepted GLB plus distinct lightweight presentation modules.      |
| Is a projectile/signature move required?        | No; bounded basic-profile differentiation is sufficient and safer.        |
| Is deployment/storage migration included?       | No.                                                                       |

## Remaining Evidence Facts

- Final camera sensitivity/smoothing/boom values depend on the mandatory Owner control playtest.
- Final profile tuning, visual distinction, animation-transition findings, platform FPS/load facts, local-backup status, and exact evidence counts are recorded only after implementation and physical runs.
