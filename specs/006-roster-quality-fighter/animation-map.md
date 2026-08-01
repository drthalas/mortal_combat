# Animation Map: Kestrel Vale

## Authority rule

All clips are presentation-only and in place. Authoritative position, facing, collision, attack admission, active frames, hit/block decision, damage, Guard/Health, round, and result remain on the existing server. Animation markers can trigger only bounded visual/audio-hook presentation.

The runtime uses 30 FPS authored clips and time-based Babylon blending. Root translation must remain at or below `0.005 m`; root yaw drift must remain at or below `0.5°` for every gameplay clip.

## Frozen semantic inventory

| Semantic      | Action                   | Frames | Loop | Blend in | Priority | Presentation markers / source                                            |
| ------------- | ------------------------ | -----: | ---: | -------: | -------: | ------------------------------------------------------------------------ |
| `idle`        | `KV_idle_combat`         |     60 |  yes |   0.14 s |       10 | breathing/weight loop from replicated idle                               |
| `forward`     | `KV_locomotion_forward`  |     24 |  yes |   0.12 s |       20 | planted cycle from replicated forward velocity                           |
| `backward`    | `KV_locomotion_backward` |     30 |  yes |   0.12 s |       20 | guarded retreat; stable backward foot contacts                           |
| `strafeLeft`  | `KV_strafe_left`         |     28 |  yes |   0.12 s |       20 | target-relative lateral cycle                                            |
| `strafeRight` | `KV_strafe_right`        |     28 |  yes |   0.12 s |       20 | authored mirror with asymmetry compensation                              |
| `turn`        | `KV_turn_support`        |     24 |  yes |   0.12 s |       30 | facing-delta support; root yaw remains zero                              |
| `block`       | `KV_block_idle`          |     30 |  yes |   0.12 s |       50 | compact forearm guard from authoritative blocking action                 |
| `light`       | `KV_attack_light`        |     14 |   no |   0.08 s |       60 | windup 4, contact 6, recovery 8; server timing remains 100/67/250 ms     |
| `heavy`       | `KV_attack_heavy`        |     28 |   no |   0.08 s |       60 | windup 10, contact 13, recovery 16; server timing remains 300/100/500 ms |
| `blockedHit`  | `KV_hit_blocked`         |     12 |   no |   0.04 s |       70 | event-sequence cue; returns to block/action state                        |
| `hitLeft`     | `KV_hit_left`            |     15 |   no |   0.04 s |       80 | actor-relative replicated pose selects left reaction                     |
| `hitRight`    | `KV_hit_right`           |     15 |   no |   0.04 s |       80 | actor-relative replicated pose selects right reaction                    |
| `guardBreak`  | `KV_guard_break`         |     18 |   no |   0.08 s |       85 | authoritative guard-break action                                         |
| `knockout`    | `KV_knockout`            |     38 |   no |   0.08 s |       90 | authoritative knocked-out action before terminal settle                  |
| `reset`       | `KV_round_reset`         |     28 |   no |   0.08 s |       95 | authoritative countdown/reset event; no root lift                        |
| `victory`     | `KV_victory`             |     54 |   no |   0.08 s |      100 | authoritative match-ended winner ID                                      |
| `defeat`      | `KV_defeat`              |     46 |   no |   0.08 s |      100 | authoritative match-ended non-winner ID                                  |

A separate non-runtime `KV_validation_poses` action may be retained for deformation evidence and is excluded from runtime semantic completeness.

## Motion language

- **Idle**: low stable center, open leading hand, loaded rear hip, restrained breath; no generic upright mannequin sway.
- **Forward**: pressure step with heel-to-ball transfer and hand counter-motion; the model moves in the clip visually but root stays fixed.
- **Backward**: guarded toe-to-heel retreat with continuous weight acceptance and no direction inversion or loop jitter.
- **Strafe/turn**: maintain opponent-facing chest intent and compensate the asymmetric collar/mantle so silhouette does not pop.
- **Light**: compact leading palm/forearm strike with visible anticipation, sharp contact line, and quick recoil aligned to existing server windows.
- **Heavy**: committed rear-side rotational elbow/hammer strike with hip/chest sequencing and longer recovery; no root displacement.
- **Block/blocked**: forearms close the center line; blocked reaction compresses through elbows/spine rather than sliding the root.
- **Directional hits**: torso/head/shoulder reaction bends away from the actor side and recovers without crossing the feet.
- **KO/defeat**: KO is the immediate fall; defeat is the terminal settled posture. Both avoid floor penetration and protected fatality/gore language.
- **Victory**: controlled upright reset and one raised open hand; no franchise pose, taunt audio, or special-effect motif.

## Transition and interruption review

Runtime priority is terminal > reset > KO/guard break > hit cue > attack > block > turn > locomotion > idle. Cue sequences are deduplicated. One-shot actions do not restart every snapshot. Cross-fades preserve independent animation groups per instance. Visual hit stop may hold animation time only within the manifest bound; transforms and networking continue.

Manual review covers idle↔each locomotion loop, forward↔backward, strafe direction change, turn↔locomotion, attack interruption by hit/KO, blockedHit→block, hit→locomotion, KO→reset, and KO→victory/defeat. Blocking defects are foot pop/slide, hard pose snap, collar/hand/body clipping, balance discontinuity, unintended root drift, missing anticipation/contact/recovery, or a generic unrefined feel.

## Measured result

The retained source contains 17 runtime actions plus the non-runtime `KV_validation_poses` action;
the GLB exports all 18 unique names. Independent source/export comparison found no missing,
renamed, duplicated, or duration-mismatched action. Measured runtime durations are:

| Semantics                | Durations                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------- |
| Idle / locomotion / turn | idle 2.000 s; forward 0.800 s; backward 1.000 s; strafe L/R 0.933 s; turn 0.800 s       |
| Attacks / defense        | light 0.433 s; heavy 0.900 s; block 1.000 s; blockedHit 0.367 s; guardBreak 0.567 s     |
| Reactions / terminal     | hitLeft/right 0.467 s; knockout 1.233 s; reset 0.900 s; victory 1.767 s; defeat 1.500 s |

Every runtime action measured exactly `0.000 m` root translation and `0.000°` root yaw. Light and
heavy retained their three ordered windup/contact/recovery markers; no presentation marker changes
server attack windows. The physical two-client run observed all 17 semantic states independently on
Mac/WebGPU and Windows/WebGL2, including both directional hits, guard break, reset, victory, and
defeat. No missing transition, repeated one-shot restart, loop-direction inversion, root slide, or
acceptance-blocking pose pop was observed.
