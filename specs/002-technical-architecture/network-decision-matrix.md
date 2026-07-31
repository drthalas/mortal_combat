# Networking Model Decision Matrix

**Decision**: Authoritative server with bounded local prediction, server reconciliation, remote interpolation, and reliable combat events.
**MVP excludes**: deterministic peer lockstep, full rollback, peer authority, and client-authoritative hit decisions.

**Scoring**: 1 = poor/high risk, 5 = strong/low risk. Weighted total is out of 500.

| Criterion | Weight | Authority + prediction/interpolation | Deterministic lockstep | Rollback-style | Hybrid authority + selective rewind |
|-----------|-------:|-------------------------------------:|-----------------------:|---------------:|------------------------------------:|
| Server authority / abuse resistance | 15 | 5 | 2 | 3 | 5 |
| Browser feasibility | 10 | 5 | 4 | 3 | 4 |
| Responsiveness at ≤100 ms RTT | 14 | 4 | 2 | 5 | 5 |
| 3D collision/simulation tolerance | 12 | 4 | 2 | 2 | 4 |
| Implementation/diagnostic cost | 12 | 4 | 3 | 1 | 2 |
| Reconnect and late join state | 8 | 5 | 3 | 3 | 5 |
| Packet loss behavior | 8 | 4 | 2 | 5 | 4 |
| Future 2×2/3×3 growth | 9 | 5 | 3 | 2 | 4 |
| Railway topology fit | 5 | 5 | 3 | 3 | 5 |
| Reversal/extensibility | 7 | 4 | 2 | 4 | 5 |
| **Weighted total / 500** | **100** | **447** | **254** | **306** | **425** |

## Selected Timing Model

- Server fixed step: 60 Hz, monotonic `serverTick`, no variable-delta combat rules.
- Client input sampling/commands: up to 60 Hz; commands carry monotonic sequence, intended tick/time estimate, axes, camera/facing intent, and a button bitset.
- Server snapshots: 20 Hz baseline plus reliable ordered lifecycle/combat/result events.
- Local prediction: movement/facing and reversible presentation only. The client never predicts confirmed damage, Guard/Energy changes, hit stun, round result, or room state as truth.
- Reconciliation: every snapshot acknowledges the latest processed input sequence; the client rewinds the local kinematic replica to authoritative state, replays unacknowledged legal inputs, and smooths small visual correction.
- Remote rendering: default 100 ms interpolation buffer, adaptive only inside bounded configuration; short extrapolation is visual-only and never drives hit tests.
- Hit validation: server evaluates action eligibility and directional geometry at the authoritative tick. A bounded server-side historical rewind is deferred until measured disadvantage justifies it and tests prove fairness.
- Degraded network: show quality state; increase interpolation within bounds; stop extrapolating before it becomes misleading; preserve server truth; use reconnect state machine on transport loss.

## Why Not the Alternatives

### Deterministic lockstep

It minimizes state bandwidth but makes every player wait for input or requires speculative execution. Cross-browser floating-point/physics determinism, late input, reconnect, and 3D scene separation create disproportionate risk.

### Full rollback

Rollback is compelling for traditional deterministic fighters. Here it would require snapshot/restore and repeatable resimulation of custom 3D movement, multi-target directional geometry, resources, projectiles, future six-player state, animation triggers, and collision. It is not rejected forever; it is deferred until the simpler authoritative baseline has measured input-feel evidence.

### Hybrid with selective rewind

This scores close to the selected model because bounded server rewind may improve fairness. It is not the day-one baseline because rewind policy can be added behind the authoritative history buffer once real measurements identify which attacks need it. Adding it before evidence increases exploit and debugging surface.

## Authority Table

| State/action | Client behavior | Server behavior |
|--------------|-----------------|-----------------|
| Raw device input | Samples and maps | Never receives raw browser events |
| Movement/facing | Predicts local replica | Validates rate/bounds and owns result |
| Remote movement | Interpolates snapshots | Owns result |
| Attack request | Plays cancelable startup cue | Validates eligibility and resolves action |
| Hit/damage/resources | May show pending cue | Sole authority; emits event/snapshot |
| Camera/VFX/audio | Sole presentation owner | Emits semantic events only |
| Room/ready/selection | Requests and renders | Validates and owns transitions |
| Round/match result | Renders announcement | Sole authority |
| RTT/clock estimate | Calculates display/offset | Returns timestamps and records coarse metrics |

## Reversal Triggers

Run a bounded technical spike in a later authorized phase if physical two-client evidence shows:

- local attack response is unacceptable within the Accepted envelope even with cancelable presentation;
- server-confirmed hits feel materially unfair without historical rewind;
- correction frequency/amplitude exceeds the performance budget;
- multi-target interactions cannot be represented consistently at snapshot/event rates.

The spike must compare baseline, bounded server rewind, and rollback on the same deterministic fixture and must state whether it is retained or deleted.
