# Camera / Pointer Lock Controls

## Blocking gate

Roster implementation may begin only after:

1. deterministic Pointer Lock/camera/movement/attack-intent regressions pass;
2. an isolated feature build is available on Mac and LAN;
3. Owner manually accepts capture/release, yaw/pitch, sensitivity, W/S/A/D, and attack-facing feel.

Automated evidence cannot replace step 3.

**Current gate state (2026-08-01)**: **Accepted / Frozen for controls gate.** After the rejected first build and the scoped root-cause remediation below, the Owner repeated the physical playtest and accepted exact-canvas Pointer Lock, cursor confinement until Escape, Minecraft-style mouse look, W/S/A/D, strafe, and the complete input scheme. The hard roster gate is open. Final cross-platform evidence for the complete roster slice remains required later in MK-006C.

## Owner rejection and root cause

- The previous `blur` reducer transition changed `captured → free`, requested `releaseCapture`, and `App.tsx` called `document.exitPointerLock()`. `visibilitychange(hidden)` reused that path. A vertical sweep reaching browser/macOS UI could therefore generate focus/visibility signals and cause the application itself to release lock.
- Camera look never used `clientX`, `clientY`, `screenX`, `screenY`, drag offsets, or pointer position; it already received relative deltas. The remediation now guards this with source-contract tests.
- Pointer Capture was never used. Babylon `attachControl()` was never called; the scene now additionally executes `camera.inputs.clear()` so built-in camera input cannot run in parallel.
- Pointer/mouse leave, mouse release, canvas boundaries, blur, and visibility change now record telemetry and may clear held movement/block state, but cannot release Pointer Lock. Native Escape remains the normal release. Arena disposal is the sole explicit application exit and is reason-tagged.
- The previous App fallback derived a movement basis from `replica.localTransform.facing` while the scene was unavailable. That fallback is removed: movement is disabled until the scene camera exists, and all active samples use horizontal camera yaw only.

## Initial data-driven values

The control constants are frozen for the remainder of MK-006C except for the Owner-requested minor sensitivity tuning recorded here.

| Setting                         |             Initial |        Allowed review range |
| ------------------------------- | ------------------: | --------------------------: |
| Sensitivity                     |              `0.85` |    `0.25–2.00`, step `0.05` |
| Yaw scale                       |  `0.0022 rad/pixel` |             `0.0010–0.0040` |
| Pitch scale                     |  `0.0018 rad/pixel` |             `0.0008–0.0030` |
| Max yaw speed                   |            `540°/s` |                `240–720°/s` |
| Max pitch speed                 |            `300°/s` |                `120–420°/s` |
| Yaw acceleration/deceleration   | `4,800 / 6,000°/s²` | bounded by regression tests |
| Pitch acceleration/deceleration | `3,000 / 4,200°/s²` | bounded by regression tests |
| Pitch min/max                   |        `-18° / 42°` |        no horizon inversion |
| Boom distance                   |             `6.2 m` |                 `4.5–8.0 m` |
| Target height                   |            `1.15 m` |                 `0.8–1.5 m` |
| Vertical offset                 |            `1.25 m` |                 `0.5–2.0 m` |
| Shoulder offset                 |            `0.55 m` |                   `0–1.0 m` |
| Look-ahead                      |            `1.15 m` |                   `0–2.0 m` |
| Minimum obstruction distance    |            `1.25 m` |                `0.75–2.0 m` |
| Obstruction padding             |            `0.20 m` |                 `0.1–0.5 m` |
| Maximum simulation step         |            `0.05 s` |           hard cap `0.10 s` |

## Lifecycle

```text
free --start/continue or primary canvas click--> requesting --pointerlockchange(canvas)--> captured
requesting --pointerlockerror--> free + safe message
captured --native Escape/real browser-system loss--> free + clear held input + continue overlay
captured --blur/visibility/pointerleave/mouseleave/mouse release/boundary--> captured + telemetry
captured --arena disposal--> explicit exit(reason=arena_dispose)
```

The request/recapture click is consumed. Captured primary presses attack. Captured secondary press/release controls block. Pointer release clears block with at most one `block_end` command; it never releases lock.

## Camera intent and movement

- Mouse target yaw/pitch is independent from fighter facing.
- Yaw consumes only `MouseEvent.movementX`; pitch consumes only `MouseEvent.movementY`. Absolute browser/screen/page/offset/drag/pointer coordinates have no input path.
- Current yaw/pitch catches the target using bounded angular velocity and acceleration/deceleration.
- Current horizontal yaw yields planar forward/right every input sample; pitch and animated fighter facing are excluded.
- Current yaw forward is also the desired facing/attack intent.
- Camera shake adds presentation offset after basis/aim computation and therefore cannot change movement or attack direction.

## Obstruction foundation

The scene marks only intended meshes as camera obstructions. A ray from target to desired boom endpoint reports the nearest eligible hit. The resolved distance is `max(minDistance, hitDistance - padding)` and restores smoothly toward the configured distance after clearance. Floor, fighters, effects, UI, and non-colliding silhouette modules are excluded.

## Regression assertions

- capture request is issued once per free click; request click emits no attack;
- native release and real loss clear movement/block; blur/visibility/leave signals do not request release;
- exact canvas ownership, change/error counts, last 20 relative deltas, yaw/pitch, exit reason, environment signals, and movement vectors are visible in development telemetry;
- invalid/NaN/extreme deltas remain finite and bounded;
- pitch cannot leave bounds; yaw crosses ±π continuously;
- zero input decelerates velocities to exact zero;
- current camera yaw maps W/S/A/D and normalized diagonals exactly at 0°, 90°, 180°, and 270°;
- shake/obstruction do not mutate movement basis;
- attack-start turn is ≤12° and valid misses remain;
- reconciliation remains enabled with unchanged `0.15 m` p95 gate.

## Owner physical acceptance matrix

Run in Mac Chrome and physical Windows Edge or Chrome:

- [x] Arena shows `Нажмите, чтобы начать`; one click locks the exact canvas and does not attack.
- [x] Dev overlay reads `LOCK CANVAS`; cursor is completely hidden.
- [x] Move continuously up for 10 seconds: pitch continues, lock remains canvas, browser/macOS UI is not activated.
- [x] Move continuously down for 10 seconds with the same result.
- [x] Move continuously left for 10 seconds with the same result.
- [x] Move continuously right for 10 seconds with the same result.
- [x] Only Escape releases the cursor during the active-arena test and shows `Нажмите, чтобы продолжить` (Owner manual acceptance).
- [x] Continue click restores lock and does not attack.
- [x] At visible yaw 0°/90°/180°/270°, W/S/A/D are respectively forward/backward/left/right; all four diagonals are normalized.
- [x] Backward and strafe show no reversal, jitter, camera snap, or reconciliation fight.
- [x] LMB light, RMB hold block/release, and `E` heavy do not conflict.
- [x] Camera turning during light/heavy/block/hit/KO remains readable; off-axis attacks may miss.

Owner verdict: **Accepted / Frozen for controls gate**. The default sensitivity moved from `1.00` to `0.85` (15% lower) after acceptance; the `0.25–2.00` slider and `0.05` step remain unchanged. No input mapping, acceleration/deceleration, pitch bound, camera geometry, attack-facing, prediction, reconciliation, or authority setting changed.

## Implemented control boundary

- Camera target/current yaw and pitch are independent from authoritative fighter facing.
- Pointer deltas update targets only while the canvas owns Pointer Lock; bounded acceleration/deceleration moves current angles toward those targets.
- The current camera yaw creates the movement and attack-intent basis. Presentation shake is applied after that basis is sampled.
- A camera ray considers only meshes explicitly marked `cameraObstruction`; nearest-hit padding/minimum-distance resolution and bounded restoration are in place.
- Light/heavy protocol-v3 commands require a normalized camera-facing vector. The server computes one frozen target at acceptance, caps it to `12°`, turns through the existing authoritative angular transition during windup, and still resolves actual range/arc misses.
- Native Pointer Lock loss, capture error, blur/hidden document, and scene cleanup clear movement and held combat state. Blur/visibility/leave/button/boundary paths do not exit lock. A held block emits no more than one cleanup `block_end`.

No opponent identifier, nearest-target lookup, forced camera turn, reconciliation threshold increase, or client-owned hit result was introduced.

Final evidence repeated the relative-axis checks on instrumented Mac Mini Chrome/WebGPU and physical Windows Edge/WebGL2 with zero unexpected exit. Because CDP cannot trigger browser-level Escape, automated inter-phase UI access used and recorded explicit harness exits; native Windows behavior is supported by Owner physical acceptance and is not inferred from CDP. Mac Mini Screen Sharing is diagnostic rather than native Mac evidence, so direct physical MacBook Chrome verification is mandatory in the next interactive phase.
