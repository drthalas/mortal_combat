# MK-005 Controls and Combat Tuning

**Status**: Validated for `mk005-v1` on the physical Mac Mini + Windows pair; Ready for Review.

## Root cause

MK-004 coupled every non-zero movement vector to facing. Because the camera followed predicted facing and the next movement basis came from that camera, backward input created a 180° feedback loop: facing flip → camera flip → reversed next world movement → repeated flip. Shared movement also had no velocity/angular-velocity state, and remote facing used linear vector interpolation rather than a signed shortest angle.

The remediation must remain structural: independent move/desired-facing intent, shared full locomotion state, bounded acceleration/turning, full-state replay, and shortest-arc remote interpolation. Reconciliation remains enabled and measured.

## Implemented remediation

- Participant simulation now carries planar velocity and angular velocity on both server and predicting client.
- Shared fixed-step logic applies bounded linear/angular acceleration and deceleration, stopping-distance turn braking, overshoot prevention, arena-bound velocity cancellation, and shortest-angle rotation.
- Browser input captures a normalized camera-relative world basis when the active key combination begins and holds it until that combination changes. Camera-follow motion therefore cannot rotate an in-progress gesture's reference frame.
- Backward and pure strafe preserve the current desired facing; forward-bearing input establishes one stable desired-facing target for that gesture.
- Reconciliation restores authoritative position, velocity, facing, and angular velocity before replaying unacknowledged inputs.
- Remote facing interpolation uses signed shortest angles across ±180°.
- The browser bounds outstanding predicted movement inputs to the existing 30-command burst capacity. This fixes transport-buffer burst flushes observed on Windows without increasing server tolerance or disabling reconciliation.
- A planned countdown/round reset clears obsolete pending inputs and is excluded from correction drift; normal reconciliation remains measured.
- Deterministic movement/input/replica/network tests and the physical pair pass with reconciliation enabled.

## Validated MK-005 values

| Value                | Initial           | Final                                                                | Physical observation                                                       |
| -------------------- | ----------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Maximum move speed   | 6 m/s             | 6 m/s                                                                | Responsive direction variants and stable ten-second backward holds         |
| Linear acceleration  | 30 m/s²           | 30 m/s²                                                              | Smooth start; every direction produced non-zero displacement               |
| Linear deceleration  | 36 m/s²           | 36 m/s²                                                              | Stable release with zero measured backward tail jitter                     |
| Maximum turn speed   | 300°/s            | 300°/s                                                               | Continuous turn without Owner-reported instant snap pattern                |
| Angular acceleration | 1,440°/s²         | 1,440°/s²                                                            | Bounded deterministic shortest-turn tests pass                             |
| Angular deceleration | 1,800°/s²         | 1,800°/s²                                                            | No facing overshoot in regression/physical observation                     |
| Light attack         | research baseline | 100/67/250 ms; 417 ms cooldown; 2 m/90°; 8 damage; blocked 2/10      | Blocked light produced exactly `Health -2`, `Guard -10` on both clients    |
| Heavy attack         | research baseline | 300/100/500 ms; 900 ms cooldown; 2.35 m/75°; 18 damage; blocked 5/24 | Six heavy inputs per round produced two authoritative KOs                  |
| Block / guard break  | research baseline | 120° frontal block; 750 ms guard break                               | Direction/state/Guard rules pass automated coverage; physical block passes |

Attack phase triples are windup/active/recovery. These are final constants for the reviewed `mk005-v1` primitive slice, not frozen balance for later fighter-specific kits.

## Physical observations

- Direction displacement on Mac: forward `2.50 m`, backward `2.60 m`, left/right strafe `2.60 m`, forward-diagonal `2.602 m`, reversal/release `1.711 m`.
- Mac ten-second backward hold: `6.53 m` travel, zero direction reversals, zero tail jitter.
- Windows ten-second backward hold: `6.00 m` travel, zero direction reversals, zero tail jitter; remote observed maximum sample delta `0.69 m`.
- Correction p95 with reconciliation enabled: `0.00 m` on Mac and Windows.
- Browser-generated movement input rate stayed bounded: Mac mean `58.915/s`, max `61/s`; Windows mean `53.88/s`, max `61/s`. Server rejected zero movement/combat messages during the observation window.
- Both clients sustained 60 FPS and observed the same block, hit, KO, round, match and rematch events.

No tolerance was increased, and reconciliation was neither disabled nor bypassed. The two structural root causes—camera/facing feedback and browser transport backlog—were fixed at their source.
