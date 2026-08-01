# Implementation Research: Playable 1×1 Combat Slice

**Date**: 2026-07-31

## Decisions

### Root cause of MK-004 backward jitter and turn snapping

**Decision**: Treat the defect as a deterministic feedback loop and state-model omission, not a tolerance problem.

**Observed chain**:

1. `MatchView` converts camera-relative keys to a world `move` vector.
2. It sends `facing = move` whenever movement is non-zero.
3. `stepParticipant` replaces facing immediately with that vector; there is no turn rate or angular state.
4. `PrimitiveScene` places the camera behind local facing and derives the next movement basis from that camera.
5. Holding backward therefore flips facing and camera by 180°, which reverses the next world move basis; repeated samples alternate direction and reconciliation exposes the disagreement as vibration.
6. Remote facing is interpolated by linear vector blending, which can cross a near-zero vector or take the visually wrong path around ±180°.

**Remediation**: Movement intent and desired-facing intent remain distinct. Backward and pure strafe do not reverse desired facing. Shared simulation carries linear velocity and angular velocity, applies bounded acceleration/deceleration, and rotates through the signed shortest angle. Reconciliation restores and replays the complete locomotion state; remote presentation interpolates angles by shortest arc.

**Rejected alternatives**:

- Increase the correction threshold/tolerance: hides symptoms while server/client state still disagrees.
- Disable reconciliation: violates accepted authority and allows drift.
- Smooth only the rendered mesh: leaves prediction/server divergence and backward basis feedback intact.
- Freeze facing permanently: removes a required control instead of fixing it.

### Deterministic locomotion state

**Decision**: Extend each participant from transform-only state to position, facing, planar velocity, and scalar angular velocity. All units are metres, seconds, and radians. The fixed-step transition is pure and shared by server and client.

Initial provisional controls, subject to physical playtest:

| Value                | Initial setting | Purpose                                              |
| -------------------- | --------------- | ---------------------------------------------------- |
| Maximum move speed   | 6 m/s           | Preserve MK-004 arena traversal baseline             |
| Linear acceleration  | 30 m/s²         | Reach useful speed quickly without a step change     |
| Linear deceleration  | 36 m/s²         | Responsive release/reversal without persistent slide |
| Maximum turn speed   | 300°/s          | Fast fighting-game response with bounded rotation    |
| Angular acceleration | 1,440°/s²       | Smooth ramp to turn speed                            |
| Angular deceleration | 1,800°/s²       | Shortest-path braking without overshoot              |

Velocity uses vector `moveToward` toward normalized desired velocity. Facing uses signed shortest-angle error, stopping-distance braking, and overshoot clamping. Arena clamping zeroes only the velocity component pressing into a boundary. Exact final values and observations are recorded in `controls-tuning.md` after the physical run.

### Browser control semantics

**Decision**: Preserve WASD/arrow camera-relative locomotion. Forward input with a lateral component may request facing toward its world movement direction; backward or pure lateral input preserves the current desired facing so it behaves as backward movement/strafe. Key release and browser blur clear held state. Light/heavy use primary/secondary pointer press; Left Shift starts/ends block.

**Rationale**: This directly fixes the Owner's backward finding without adding a hard lock, mouse-look system, gamepad completion, or character-specific control grammar. It keeps desired facing on the wire as an explicit intent and allows later control iteration without server architecture change.

### Protocol compatibility boundary

**Decision**: Bump `PROTOCOL_VERSION` from 1 to 2.

**Rationale**: Required velocity/angular state, combat commands, match state, events, and expanded startup config are not understandable by an MK-004 client. The strict protocol already rejects incompatible major versions; claiming wire compatibility would be misleading. There is no deployed mixed-version population to migrate.

**Rejected alternative**: Make every new field optional under version 1. This would multiply fallback behavior and still leave old clients unable to understand new server message types.

### Server-authoritative combat state machine

**Decision**: Keep combat simulation inside the existing fixed room tick. Clients send sequenced attack/block intent; the server starts actions, advances phases, resolves geometry, applies Health/Guard, emits events, and transitions round/match state.

MK-005 slice attack values, all validated data-driven configuration:

| Value                   | Light  | Heavy  |
| ----------------------- | ------ | ------ |
| Windup                  | 100 ms | 300 ms |
| Active                  | 67 ms  | 100 ms |
| Recovery                | 250 ms | 500 ms |
| Cooldown from start     | 417 ms | 900 ms |
| Range                   | 2.0 m  | 2.35 m |
| Full frontal arc        | 90°    | 75°    |
| Unblocked Health damage | 8      | 18     |
| Blocked Health damage   | 2      | 5      |
| Guard pressure          | 10     | 24     |

Block uses a 120° frontal arc. Guard depletion enters a 750 ms guard-break state. Guard does not regenerate within a round in this minimal slice; Health and Guard reset to 100 at each normal round. These values are not character kits and may be tuned only with recorded manual evidence.

**Resolution order**:

1. Accept valid sequenced commands for the tick.
2. Advance both participants' action phases.
3. Collect attacks entering their first active tick.
4. Evaluate both collected attacks against the same pre-damage tick state.
5. Apply collected effects once and emit monotonic events.
6. Resolve KO/double-KO and then phase/timer transitions.

This allows fair simultaneous trades. A double KO replays the round without awarding a point.

### Melee geometry and block validation

**Decision**: Use horizontal distance plus dot-product frontal cone. An attack can target only the other participant in the same room; the event explicitly contains attacker and target identifiers. Block independently checks that the defender faces the attacker inside the configured block arc.

**Rationale**: It matches the GDD and tests cleanly without adding a physics engine, mesh collider, hit rewind, team logic, or client-reported collision.

### Match lifecycle and timing

**Decision**: Use authoritative tick-derived phases:

```text
waiting → countdown → fighting → round_result
                       ↑              │
                       └──────────────┘ (next round)
                                      └→ match_result → countdown (both rematch)
                                                       └→ closed/lobby
```

- Host movement is simulated in `waiting`; combat and timer are disabled.
- Countdown is three seconds (`3`, `2`, `1`); the transition event displays `FIGHT` while combat becomes active.
- Normal timer is 90 seconds.
- Exact timeout tie enters one 15-second sudden-death extension without resource reset.
- A remaining tie or double KO replays the round; no round point is awarded.
- Round result presentation lasts two seconds, then full spawn/resource reset and a new countdown.
- First to two round wins produces `match_result`.
- Both rematch requests reset the whole match; leaving closes the process-local room.

### Combat event idempotence and reconnect

**Decision**: Every authoritative event receives a room-local monotonic `eventSequence`, opaque `eventId`, and `serverTick`. Snapshots include current state, `latestEventSequence`, and a bounded recent event window. Clients deduplicate by event sequence/id and treat snapshot state as authoritative even if a visual event was missed.

**Rationale**: State correctness cannot depend on one transient message. Reconnect gets the current state plus watermark, while repeated snapshots cannot duplicate damage/result presentation.

### UI shell

**Decision**: Build the shell with existing React/CSS/Babylon surfaces. Use original geometric panels, compressed uppercase display typography from system fallbacks, amber/cyan identity, high-contrast resource bars, arena overlays, and short CSS transitions. No font download, image asset, UI dependency, protected logo, final character model, or final arena art is added.

**Rationale**: The task requires a fighting-game presentation, not final production art. Existing tools are sufficient and avoid scope/dependency expansion.

### Controlled 100 ms RTT / 2% loss evidence

**Decision**: Add a seeded test-only WebSocket impairment proxy that delays each direction by 50 ms and drops 2% of selected application frames, then run two real protocol clients through it for movement/combat/round consistency.

**Rationale**: It is reproducible, scoped, safe, and does not mutate host or laptop network settings. Because WebSocket rides ordered reliable TCP, this is an application-frame impairment model rather than operating-system packet loss; `network-evidence.md` and the final report state that limitation explicitly.

**Rejected alternatives**:

- Change macOS/Windows firewall or traffic-control settings: risky and environment-wide.
- Claim normal LAN RTT as the requested envelope: false evidence.
- Skip the scenario silently: violates ALE-339.

### Dependency and asset policy

**Decision**: Add no package or binary asset. Reuse existing test/runtime dependencies and primitive meshes.

**Rationale**: The accepted stack already supports every scoped behavior. This also provides a simple review audit: lockfile and dependency manifests should change only if a verified tool defect makes it unavoidable, in which case implementation stops for Owner review.

## Resolved Questions

| Question                                           | Resolution                                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Does backward input rotate the fighter?            | No; it preserves desired facing and produces backward displacement.                         |
| Is there a hard opponent lock?                     | No. The first slice uses explicit desired facing derived from bounded movement semantics.   |
| Is combat client-authoritative for responsiveness? | No. Client may present input feedback, but hit/damage/result state is server-authoritative. |
| Is Energy included?                                | No. Only Health and Guard are present.                                                      |
| Does Guard regenerate?                             | Not within the MK-005 round; it resets between rounds.                                      |
| What happens on exact tie or double KO?            | One timeout sudden-death extension, then replay; double KO directly replays.                |
| Is the impairment test raw packet loss?            | No; it is deterministic application-frame loss and is labeled as such.                      |
| Are new dependencies or assets needed?             | No.                                                                                         |

## Evidence Outcomes

- The provisional control/attack values were retained as `mk005-v1` after the physical pair showed stable direction variants, two ten-second backward holds, readable block/damage and a complete match.
- Physical Windows Edge/WebGL2 and Mac Chrome/WebGPU each sustained 60 FPS with the fighting HUD and event presentation.
- Reconciliation stayed enabled; correction p95 was `0.00 m` on both clients and no backward reversal/tail jitter was observed.
- The seeded application-frame harness completed a KO round at `104.74 ms` observed RTT/configured `2%` eligible-frame loss. It does not model raw TCP packet shaping, reorder, congestion or jitter.
- Physical Windows input was automation-driven in an isolated headless Edge profile; interactive Windows feel remains an explicit limitation rather than an implied claim.
