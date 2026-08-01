# ADR-0003 — Authoritative Server with Prediction and Interpolation

**Status**: Accepted / Frozen; primitive movement and basic combat subsets verified by MK-004/MK-005
**Date**: 2026-07-31
**Decision source**: ALE-337 / MK-003

## Context

The MVP is network-first browser 1×1 with directional 3D combat, server-safe guest rooms, 5-second reconnect pause, 30-second process-local return, 60/30 FPS and a playtest envelope through 100 ms RTT/2% loss. Future 2×2/3×3 should extend the data shape without current implementation.

## Decision

Run an authoritative fixed 60 Hz server simulation over WSS. Clients send sequenced input intent, predict bounded local movement/facing, reconcile using acknowledged authoritative snapshots, and interpolate remote state from 20 Hz snapshots with a default 100 ms buffer. Reliable semantic events carry hit/resource/result outcomes.

The server alone owns identity, legal actions, movement bounds, hit geometry/outcomes, Health/Guard/Energy, round/match state and results. Full rollback, deterministic peer lockstep and client authority are outside MVP. Bounded server rewind is a future measured option.

## Evidence

See [network-decision-matrix.md](../../specs/002-technical-architecture/network-decision-matrix.md), [network-protocol.md](../../specs/002-technical-architecture/contracts/network-protocol.md), and primary references in [research.md](../../specs/002-technical-architecture/research.md). MK-005 verifies protocol v2 light/heavy/block authority, full-state locomotion replay, ordered combat-event idempotence, reconnect resync and controlled application-frame impairment; see the [MK-005 test report](../../specs/004-playable-combat/test-report.md) and [ADR-0005](./ADR-0005-shared-locomotion-authoritative-combat.md).

## Consequences

- Security and state consistency are simpler than peer/client authority.
- Shared movement/geometry must be engine-independent and reproducible.
- Local attack presentation can be immediate only when cancelable; confirmed outcomes await the server.
- Reconciliation and network quality are measurable user-facing concerns.
- A 30-second recent-state/event buffer is held in process; it does not survive restart.

## Rejected Alternatives

- **Deterministic lockstep**: high latency coupling and cross-browser/3D determinism/reconnect risk.
- **Full rollback**: excellent potential responsiveness but high snapshot/restore/resimulation and diagnostic cost before the core is proven.
- **Hybrid selective rewind from day one**: promising but adds fairness/exploit policy before physical evidence identifies a need.

## Reversal Triggers

If physical two-client evidence fails correction or combat-feel budgets, run a bounded comparison of baseline, selective server rewind and rollback on identical fixtures, then supersede this ADR if evidence supports it.
