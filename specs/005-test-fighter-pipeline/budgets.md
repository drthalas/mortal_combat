# MK-006A Asset and Runtime Budgets

**Status**: Frozen before binary generation; final actuals verified 2026-08-01

## Measurement basis

The accepted MK-005 representative scene already renders two primitive participants at 60 FPS on Mac Chrome/WebGPU and Windows Edge/WebGL2, with a 30 FPS hard floor. The pre-MK-006A production build measured:

- initial application chunk: `288.30 kB` minified / `87.68 kB` gzip;
- lazy Babylon primitive-scene chunk: `1,139.02 kB` / `274.54 kB` gzip;
- scene asset bytes: no external fighter binary;
- physical baseline: 60 FPS / 16.67 ms on both environments.

MK-006A keeps the engine code lazy and places the GLB outside JavaScript. The first asset caps intentionally limit two identical instances to fewer than 24,000 visible fighter triangles, four shared 512 maps, and one full asset fetch so the physical run can measure a meaningful first baseline without roster-scale assumptions.

## Regular-Git and retained-binary policy

| Budget                                | Target / hard cap                           | Failure action                                                               |
| ------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| Runtime GLB                           | target ≤ 2 MiB; regular-Git hard cap 10 MiB | Optimize before review; any hard-cap breach stops for Owner storage decision |
| Source `.blend`                       | target ≤ 8 MiB; hard cap 10 MiB             | Purge packed caches/intermediates or stop for storage decision               |
| Any texture/render/evidence image     | target ≤ 1 MiB; hard cap 2 MiB              | Resize/compress losslessly or exclude non-essential artifact                 |
| Total retained MK-006A binary payload | target ≤ 12 MiB; hard cap 20 MiB            | Remove reproducible intermediate or stop for Owner decision                  |
| Downloaded Blender/tool distribution  | 0 bytes in repository                       | Always external temporary verified prerequisite                              |

Git LFS is not installed. No LFS pointer is created in this phase. Every binary remains reproducible, checksum-pinned, reviewable, and below these regular-Git caps; any breach requires a separate decision among Git LFS, release/object storage, or reproducible generation/download.

## Per-fighter source/export budget

| Metric                                      |                                       Target / cap | Measurement source                               |
| ------------------------------------------- | -------------------------------------------------: | ------------------------------------------------ |
| Character height                            |                                  `2.00 m ± 0.02 m` | Blender evaluated bounds and GLB accessor bounds |
| Root/pivot                                  |             ground plane, midpoint between feet, ` | x                                                | /   | z   | ≤ 0.02 m` | Blender armature/root and mesh bounds |
| Triangles                                   |                                           ≤ 12,000 | Blender evaluated mesh + GLB primitive indices   |
| Unique vertices                             |                                            ≤ 8,000 | Blender mesh + GLB position accessor counts      |
| Skinned mesh objects                        |                                      1 target, ≤ 2 | Blender inventory and GLB skin references        |
| Material slots / skinned draw-call estimate |                                                ≤ 4 | Blender slots and GLB primitives                 |
| Deform bones                                |                               target 20–24, cap 32 | armature/skin inventory                          |
| Bone influences per vertex                  |      ≤ 4; 0 unweighted; normalized sum `1 ± 0.001` | Blender vertex groups and GLB joints/weights     |
| Gameplay clips                              |             13 required + 1 validation-only action | Blender actions and GLB animations               |
| Unintended root translation                 |                        ≤ 0.005 m per gameplay clip | sampled root track report                        |
| Unintended root yaw                         |                           ≤ 0.5° per gameplay clip | sampled root track report                        |
| Texture atlas maps                          | 3 required: base color, normal, metallic/roughness | manifest and GLB image inventory                 |
| Texture dimensions                          |                               exactly 512×512 each | PNG/GLB image inspection                         |
| Decoded texture memory                      |                         ≤ 4 MiB shared asset total | width × height × 4 bytes × map count             |
| External GLB resource URIs                  |                                                  0 | GLB JSON buffer/image URI inspection             |
| Unsupported/absolute paths                  |                                                  0 | Blender packed path and manifest scan            |

Decoded texture memory assumes RGBA upload for a conservative `512 × 512 × 4 × 3 = 3.0 MiB`; the fourth MiB is reserved for driver alignment/mips observation. Both fighter instances share the same texture objects.

## Animation timing budget

| Clip                                 |   Target duration | Loop | Gameplay alignment                    |
| ------------------------------------ | ----------------: | ---- | ------------------------------------- |
| `PV_idle`                            | 2.000 s ± 1 frame | yes  | neutral waiting/fighting              |
| `PV_locomotion_forward`              | 0.800 s ± 1 frame | yes  | velocity-based presentation           |
| `PV_locomotion_backward`             | 1.000 s ± 1 frame | yes  | backward velocity, facing preserved   |
| `PV_strafe_left` / `PV_strafe_right` | 0.900 s ± 1 frame | yes  | signed lateral velocity               |
| `PV_turn`                            | 0.800 s ± 1 frame | yes  | angular motion support                |
| `PV_attack_light`                    | 0.417 s ± 1 frame | no   | 100/67/250 ms windup/active/recovery  |
| `PV_attack_heavy`                    | 0.900 s ± 1 frame | no   | 300/100/500 ms windup/active/recovery |
| `PV_block_idle`                      | 1.000 s ± 1 frame | yes  | blocking action                       |
| `PV_hit_blocked`                     | 0.350 s ± 1 frame | no   | blocked-event cue                     |
| `PV_hit_normal`                      | 0.450 s ± 1 frame | no   | hit-event cue                         |
| `PV_knockout`                        | 1.200 s ± 1 frame | no   | knocked-out state                     |
| `PV_round_reset`                     | 0.850 s ± 1 frame | no   | countdown/reset cue                   |

One Blender frame is `1/30 s`. Clip duration validation permits one-frame rounding around MK-005 millisecond totals. Animation playback never changes the authoritative transform.

## Runtime budget

| Metric                          | Target / failure threshold                                     | Evidence                                 |
| ------------------------------- | -------------------------------------------------------------- | ---------------------------------------- |
| Full GLB requests per scene/URL | exactly 1 for two fighters                                     | Resource Timing / loader instrumentation |
| Asset ready on physical LAN     | target ≤ 2.0 s, record exact p95/observations                  | client telemetry                         |
| Primitive fallback              | available until success and after forced failure               | runtime test + browser scenario          |
| Graphics                        | Mac WebGPU and Windows WebGL2                                  | engine telemetry                         |
| Frame rate                      | target 60 FPS; fail if <30 FPS for >5 s                        | both physical clients                    |
| Frame time                      | target around 16.67 ms; floor corresponds to 33.33 ms          | derived/observed telemetry               |
| New application JS impact       | target ≤ 60 kB minified / ≤ 20 kB gzip beyond baseline         | Vite build comparison                    |
| Browser console/page errors     | 0 acceptance-blocking errors                                   | evidence collector                       |
| Missing/unknown clip fallback   | 0 in valid asset; safe idle/capsule fallback in forced failure | tests and diagnostics                    |
| Cross-client combat mismatch    | 0 Health/Guard/event/result mismatches                         | physical scenario                        |

## LOD trigger

LOD0-only is accepted for MK-006A only when both physical paths pass the frame/load/draw-call budgets with two fighters. A later LOD task is triggered by any of:

- observed sustained frame rate below 60 attributable to fighter geometry, or any failure of the 30 FPS floor;
- more than two visible fighters in an accepted mode;
- per-fighter triangles above 12,000 after final-character anatomy refinement;
- material/draw-call budget above four;
- GPU memory/load measurements exceeding the asset caps.

## Final actuals

Machine-generated actuals live in `assets/fighters/prototype-vanguard/reports/validation-report.json`; browser actuals live in `test-report.md` and `tests/evidence/mk006a-2026-08-01.json`.

| Asset metric                                               |                                           Actual |                                Budget | Result |
| ---------------------------------------------------------- | -----------------------------------------------: | ------------------------------------: | ------ |
| Source / GLB triangles                                     |                                `5,196` / `5,196` |                            ≤ `12,000` | Pass   |
| Source / GLB vertices                                      |                                `2,662` / `3,298` |                             ≤ `8,000` | Pass   |
| Mesh / primitives / materials                              |                                  `1` / `4` / `4` |                     ≤ `2` / `4` / `4` | Pass   |
| Bones / deform bones / max influences                      |                                `20` / `19` / `1` | ≤ `32` / target `20–24` total / ≤ `4` | Pass   |
| Unweighted / non-normalized / excessive-influence vertices |                                  `0` / `0` / `0` |                       `0` / `0` / `0` | Pass   |
| Runtime / source size                                      |                      `811,400 B` / `2,583,105 B` |                   ≤ `2 MiB` / `8 MiB` | Pass   |
| Review sheets                                              |                  `1,385,484 B` and `1,385,485 B` |                        ≤ `2 MiB` each | Pass   |
| Source maps                                                | `90,766 B`, `5,732 B`, `6,111 B`; each `512×512` |          ≤ `2 MiB`; exactly `512×512` | Pass   |
| Decoded texture memory                                     |                                    `3,145,728 B` |                             ≤ `4 MiB` | Pass   |
| Retained binary package                                    |                       `12` files / `7,123,182 B` |       target ≤ `12 MiB`; cap `20 MiB` | Pass   |
| Root translation / yaw drift                               |        `0.000 m` / `0.0°` for all gameplay clips |                  ≤ `0.005 m` / `0.5°` | Pass   |

| Runtime metric            | Mac Chrome/WebGPU | Windows Edge/WebGL2 | Result             |
| ------------------------- | ----------------: | ------------------: | ------------------ |
| Asset ready               |         `60.7 ms` |          `208.1 ms` | Pass, both ≤ `2 s` |
| Full GLB load / fetch     |           `1 / 1` |             `1 / 1` | Pass               |
| Independent instances     |               `2` |                 `2` | Pass               |
| Final / minimum FPS       |         `60 / 46` |           `60 / 39` | Pass               |
| Longest below 30 FPS      |            `0 ms` |              `0 ms` | Pass               |
| Acceptance console errors |               `0` |                 `0` | Pass               |

The post-integration build measured `292.22 kB / 89.18 kB gzip` for the initial chunk and `1,153.83 kB / 264.85 kB gzip` for the lazy scene chunk. Relative to the frozen baseline, the increases are `3.92 kB / 1.50 kB gzip` and `14.81 kB / -9.69 kB gzip`; both stay inside the `60 kB / 20 kB gzip` impact budget. All hard caps pass. LOD0 therefore remains sufficient for this one-prototype/two-instance phase; the trigger remains binding for later roster work.
