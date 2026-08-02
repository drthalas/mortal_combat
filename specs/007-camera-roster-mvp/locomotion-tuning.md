# Locomotion and Transition Tuning

## Structural baseline

- Authority and prediction retain position, planar velocity, facing, and angular velocity.
- Movement basis now follows independent camera yaw; it never derives from predicted fighter facing.
- Desired facing follows camera forward and remains a separate intent from W/S/A/D movement.
- All gameplay clips remain in place; runtime root translation/yaw never drives the fighter anchor.
- Per-fighter movement profiles stay inside config bounds and use the same pure transition for server and prediction.

## Control root cause and remediation gate

The accepted MK-006B client still derived its camera basis from replicated fighter facing and froze that basis when the first movement key was pressed. Camera intent, visual heading, fighter turn and movement sampling therefore formed one feedback loop: a held key could keep an obsolete world vector while the rendered fighter/camera changed, and backward/strafe input deliberately preserved a different facing rule. Legacy RMB-heavy and Shift-block mappings also conflicted with the Owner baseline.

MK-006C removes that structural coupling:

1. mouse input owns an independent smoothed camera yaw/pitch;
2. every simulation sample reconstructs W/S/A/D from the current camera yaw;
3. movement and desired facing remain separate vectors, so backward and strafe never invert their movement vector to fake a turn;
4. server and prediction still execute the same velocity/facing/angular-velocity transition;
5. attack camera intent is a bounded server-owned startup turn, not lock-on;
6. reconciliation remains enabled and its existing `0.15 m` evidence gate is unchanged.

The rejected first MK-006C build still had one scene-unavailable fallback that constructed movement basis from `replica.localTransform.facing`. The replacement removes that fallback: active movement is disabled until the camera scene exists, then every local intent uses the horizontal camera-yaw basis. Exact sign tests cover W/S/A/D at 0°/90°/180°/270°, every diagonal is length-normalized, pitch is excluded, and the same world intent is processed by shared `stepParticipant` in prediction, authoritative simulation, and reconciliation replay.

Focused and full regressions pass. Owner accepted the replacement control baseline, then the final Mac/WebGPU plus physical Windows/WebGL2 roster run repeated the movement checks with reconciliation enabled.

## Playback and blending plan

- Locomotion semantic comes from velocity projected into current authoritative facing basis.
- Playback rate uses bounded speed ratio with a nonzero low-speed floor and smooth convergence.
- Forward/backward/strafe loop seams are not restarted when only playback speed changes.
- Turn support blends only when angular motion materially exceeds the threshold and does not suppress a clear translational semantic.
- Attack/block/hit/guard-break/KO/reset/victory/defeat priorities remain event/state driven and deduplicated.
- Camera turning during attack never restarts the one-shot clip or moves the root.

## Review matrix

| Transition                     | Blocking findings                                                |
| ------------------------------ | ---------------------------------------------------------------- |
| idle ↔ forward/backward/strafe | foot pop, immediate full-speed playback, root slide              |
| forward ↔ backward             | loop inversion, teleport, facing flip                            |
| strafe left ↔ right            | hard pose mirror, collar/module pop                              |
| movement ↔ turn                | repeated restart or locked feet while translating                |
| movement ↔ light/heavy         | missing anticipation, attack root displacement, snap on recovery |
| block ↔ blocked/guard break    | duplicate one-shot or stuck block                                |
| hit ↔ movement                 | reaction replays from repeated snapshot                          |
| KO/result ↔ reset/rematch      | outcome race, terminal restart, anchor lift                      |

## Implemented profile movement baseline

| Fighter      |     Speed |  Accel / decel | Turn speed | Character          |
| ------------ | --------: | -------------: | ---------: | ------------------ |
| Aster Rime   | `5.4 m/s` | `26 / 32 m/s²` |   `260°/s` | deliberate control |
| Kestrel Vale | `6.1 m/s` | `34 / 40 m/s²` |   `320°/s` | forward pressure   |
| Orun Coil    | `5.6 m/s` | `28 / 34 m/s²` |   `280°/s` | measured spacing   |
| Sena Gale    | `6.8 m/s` | `38 / 44 m/s²` |   `360°/s` | mobility           |

Angular acceleration/deceleration remain bounded per profile and preserve the accepted shared transition. These are local-MVP playtest values, not final balance.

## Implemented playback and transition result

- Playback follows authoritative planar speed through a bounded `0.72–1.25×` ratio with smooth convergence.
- Translational semantics take priority over turn while velocity is material; semantic hysteresis prevents low-speed loop chatter.
- Changing only playback rate does not restart the active locomotion loop.
- One-shot identity includes authoritative action/event/tick identity, so repeated snapshots caused zero observed restart.
- Runtime root translation/yaw remains disabled and the physical run recorded zero root-motion displacement.
- Mac and Windows ten-second backward holds travelled `6.3 m` and `6.0 m` respectively with zero reversal, zero tail jitter, reconciliation enabled, and correction p95 `0 m` on both clients.
- Required semantic mapping is covered automatically; the physical run observed generic hit through `hitRight`, while `hitLeft` remains an explicit automated-map case.

Owner qualitative judgment of foot contact, silhouette readability, and transition polish remains the final review action; machine telemetry does not pre-accept it.

## Evidence to record

- ten-second backward travel/reversal/tail-jitter per physical client;
- cardinal/diagonal displacement and release/reversal;
- correction p95/max with reconciliation enabled;
- clip/state coverage and max playback ratio per fighter;
- Owner visual findings for feet, loop seams, turns, attacks, hit/KO/reset (pending review);
- any profile value changed after evidence and the reason.
