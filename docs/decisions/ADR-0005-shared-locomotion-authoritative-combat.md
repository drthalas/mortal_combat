# ADR-0005 — Shared Locomotion State and Authoritative Combat Events

**Status**: Proposed for Review; implemented and evidence-backed by MK-005
**Date**: 2026-07-31
**Decision source**: ALE-339 / MK-005

## Context

The MK-004 primitive slice derived every non-zero movement vector into desired facing while its chase camera followed predicted facing. Backward input therefore formed a feedback loop: the fighter turned 180 degrees, the camera-relative basis reversed, and the next sample reversed the world direction again. Position-only movement and linear facing interpolation added visible snapping and jitter. Physical MK-005 validation also exposed a separate transport problem: an independent Windows browser could buffer upstream frames and later flush a burst even though the input sampler's average and maximum generated rates were legal.

The first combat loop additionally needs irreversible Health, Guard, round and match effects to remain identical after snapshot repetition or reconnect.

## Decision

Represent locomotion as one engine-independent fixed-step state containing position, planar velocity, facing and angular velocity. Server authority and local prediction run the same bounded transition with data-driven speed, linear acceleration/deceleration, turn speed and angular acceleration/deceleration. Reconciliation restores this full state and replays only unacknowledged intent; remote presentation interpolates facing along the signed shortest arc.

The browser converts a held key combination to one normalized world-space move vector using the camera-relative basis captured when that combination begins. It keeps that basis stable until the combination changes. Backward and pure strafe preserve desired facing; forward-bearing intent may establish one stable desired-facing target. This preserves camera-relative controls between gestures without letting predicted camera motion alter an in-progress gesture.

Bound outstanding predicted movement inputs by the existing accepted burst capacity before sending or predicting another command. Keep the server rate limits and reconciliation thresholds unchanged.

Run light/heavy/block combat only on the authoritative server tick. Clients submit sequenced intent; the server admits at most one pending combat command per participant for the next tick, validates phase, state, cooldown, range and frontal arc, mutates Health/Guard/round state, and emits uniquely identified ordered events. Snapshots repeat a bounded recent event window; clients apply events through a monotonic watermark. Reconnect restores the full snapshot and watermark without replaying damage or results.

## Evidence

- Deterministic locomotion, shortest-turn, backward, interpolation, reconciliation and movement-input tests.
- Server combat geometry/state/cooldown/rate/lifecycle integration tests.
- Physical Mac Mini Chrome/WebGPU plus Windows Edge/WebGL2 run: 60 FPS each, 59.98 Hz simulation, 19.99 Hz snapshots, zero rejected messages, zero correction p95, zero backward reversals/tail jitter, and 35 matching unique combat events.
- Seeded application-frame impairment run: 104.74 ms observed RTT at configured 2% loss with consistent block/damage/KO-round/event state.

See [controls tuning](../../specs/004-playable-combat/controls-tuning.md), [test report](../../specs/004-playable-combat/test-report.md), and [network evidence](../../specs/004-playable-combat/network-evidence.md).

## Consequences

- Locomotion constants and transition logic remain shared and testable without Babylon.js or transport code.
- Camera motion cannot recursively change a held movement gesture, while a changed key combination samples the current camera again.
- Prediction stays responsive but cannot build an unbounded transport backlog.
- Planned spawn/reset transitions clear obsolete pending input and are not misreported as reconciliation drift.
- Combat presentation may repeat or arrive late without applying an authoritative effect twice.
- The current model intentionally has no rollback or server rewind; fairness beyond the validated envelope remains a later measured decision.

## Rejected Alternatives

- **Increase reconciliation tolerance or disable replay**: hides disagreement and contradicts the Owner's acceptance rule.
- **Instantly set facing from every movement sample**: recreates abrupt turns and the backward feedback loop.
- **Use mutable render-camera orientation every frame of a held gesture**: creates a rotating reference frame and non-zero forward/diagonal cancellation.
- **Raise server input burst limits**: masks browser transport buffering and weakens admission control.
- **Client-authoritative hit/damage**: permits divergent and replayable outcomes.
- **Full rollback now**: expands MK-005 beyond the minimal vertical slice without evidence that baseline authority is insufficient.

## Reversal Triggers

Revisit locomotion sampling only if broader camera controls or gamepad evidence demonstrates that per-gesture basis capture is unintuitive. Revisit combat networking only with repeatable physical evidence outside the accepted latency envelope showing that bounded server rewind or rollback materially improves fairness without violating browser/runtime budgets.
