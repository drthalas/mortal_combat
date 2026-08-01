# Implementation Plan: Playable 1×1 Combat Slice

**Branch**: `agent/mk-005-playable-combat` | **Date**: 2026-07-31 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-playable-combat/spec.md`

## Summary

Remediate the accepted MK-004 control defects at their shared-simulation root, then extend the existing two-client slice with an in-arena waiting state, synchronized pre-round lifecycle, original fighting-game UI shell, and the smallest server-authoritative light/heavy/block combat loop that completes a best-of-three match. The implementation keeps the accepted Node/TypeScript/React/Babylon/Fastify/WebSocket workspace, 60 Hz authority, 20 Hz snapshots, in-memory two-seat rooms, and reconnect foundation. No new dependency, final character content, special move, final arena, persistence, deployment, or unrelated scaffold change is planned.

## Technical Context

**Language/Version**: TypeScript 6.0.3 in strict mode; Node.js 24 Active LTS

**Primary Dependencies**: Existing React 19.2.8, Babylon.js 9.19.0, Fastify 5.11.0, `ws` 8.21.1, Zod 4.4.3; no new runtime dependency planned

**Storage**: Process-local room/session/match state only; no database or durable persistence

**Testing**: Vitest 4.1.10 unit/contract/server/integration/network suites; deterministic impairment proxy; real Mac Mini plus Windows Edge browser validation

**Target Platform**: Desktop evergreen browser with WebGPU preferred / WebGL2 fallback; single Node.js game-server process on macOS/Linux-compatible runtime

**Project Type**: pnpm web-client + authoritative game-server monorepo with shared pure packages

**Performance Goals**: Preserve 60 Hz authoritative simulation, 20 Hz snapshots, at least 30 FPS per physical client, position correction p95 ≤ 0.15 m, and single-application combat events

**Constraints**: Server-authoritative state; prediction/reconciliation remains enabled; deterministic shared locomotion math; 90-second best-of-three rounds; two participants only; 16 KiB inbound message bound; no protected assets, database, Railway configuration, or deployment

**Scale/Scope**: One process, one public two-seat room per match instance, two concurrent fighters per room, primitive arena and avatars, basic light/heavy/block only

## Constitution Check

_GATE: Passed before research and re-checked after design._

The repository constitution is an unratified template, so the effective gates are `AGENTS.md`, `docs/development-workflow.md`, accepted ADRs, and Linear ALE-339.

| Gate                                                       | Result | Evidence                                                                                                                       |
| ---------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Canonical requirements come from Linear and Owner comments | PASS   | `spec.md` maps ALE-339 plus ALE-338 carry-over without adding final content                                                    |
| Full SpecKit for a large/risky phase                       | PASS   | specify → clarify → plan → tasks → implement artifacts live in this feature directory                                          |
| Minimal, scoped changes only                               | PASS   | Existing workspace and dependencies retained; changes limited to controls, waiting, UI shell, combat, tests, and required docs |
| Significant decisions documented                           | PASS   | `research.md`, protocol contract, and ADR-0005 capture deterministic controls/combat authority                                 |
| Unknowns are not invented                                  | PASS   | Slice tuning is evidence-backed; its non-final product status and the impairment abstraction are disclosed                     |
| Relevant tests and physical two-client evidence required   | PASS   | TDD suites, Mac+Windows run, reconnect, and controlled impairment are explicit gates                                           |
| No commit/push before review acceptance                    | PASS   | Implementation stops at Ready for Review until Review ChatGPT records acceptance; publication then follows the ALE-339 gate    |

**Post-design re-check**: PASS. The design adds no service, dependency, persistence, deployment surface, final asset, or architecture replacement. Protocol version 2 is an intentional compatibility boundary for required combat/simulation state.

## Project Structure

### Documentation (this feature)

```text
specs/004-playable-combat/
├── checklists/
│   └── requirements.md
├── contracts/
│   └── playable-combat.md
├── controls-tuning.md
├── data-model.md
├── known-limitations.md
├── network-evidence.md
├── plan.md
├── quickstart.md
├── research.md
├── spec.md
├── tasks.md
├── test-report.md
└── traceability.md
```

### Source Code (repository root)

```text
apps/
├── game-server/
│   ├── src/
│   │   ├── lobby/room-registry.ts
│   │   ├── match/match-scheduler.ts
│   │   ├── match/combat-system.ts
│   │   └── server.ts
│   └── tests/
│       ├── combat.test.ts
│       ├── match.test.ts
│       └── room.test.ts
└── web/
    ├── src/
    │   ├── app/App.tsx
    │   ├── game/primitive-scene.ts
    │   ├── net/network-client.ts
    │   ├── net/replica/client-replica.ts
    │   └── styles.css
    └── tests/
        ├── network-client.test.ts
        └── replica.test.ts

packages/
├── game-config/src/index.ts
├── game-core/
│   ├── src/index.ts
│   └── tests/
│       ├── combat.test.ts
│       └── movement.test.ts
├── observability/src/evidence.ts
└── protocol/
    ├── src/index.ts
    └── tests/protocol.test.ts

tests/
├── contract/
├── evidence/
├── helpers/
├── integration/
│   ├── combat-match.test.ts
│   └── reconnect.test.ts
└── network/
    ├── impaired-combat.test.ts
    └── replication.test.ts
```

**Structure Decision**: Extend the accepted MK-004 package boundaries. Pure deterministic locomotion and combat geometry remain in `game-core`; validated tuning remains in `game-config`; wire shape remains in `protocol`; mutable room/match authority remains server-only; prediction/interpolation and presentation remain web-only. A separate service, physics package, UI framework, or persistence layer would add risk without satisfying an ALE-339 requirement.

## Implementation Phases

### Phase 0 - Research and root cause

1. Preserve the Owner's four findings as failing regression tests.
2. Prove the backward feedback loop from movement-derived facing → following camera → changed camera basis → reversed next input.
3. Select one shared state transition for linear velocity and angular velocity and one shortest-arc presentation rule.
4. Freeze protocol, lifecycle, combat geometry, impairment, and temporary tie decisions in design artifacts before code changes.

### Phase 1 - Shared contracts

1. Extend validated configuration with locomotion, countdown, attack, block, round, and match values.
2. Introduce simulation state containing velocity and angular velocity; make server and predicting client replay the same transition.
3. Bump the incompatible wire contract to protocol major 2 and cover all new messages/state with strict schemas and size tests.
4. Add pure attack geometry and phase helpers before mutable server combat orchestration.

### Phase 2 - Control remediation

1. Decouple camera-relative move intent from desired facing in browser sampling.
2. Keep backward and pure strafe intent from reversing desired facing; forward-diagonal intent may request a bounded turn.
3. Reconcile full locomotion state, not only transform, and interpolate remote facing by signed shortest angle.
4. Validate sustained backward input, acceleration/deceleration, turn bounds, prediction parity, and correction metrics before combat.

### Phase 3 - Arena waiting and match lifecycle

1. Simulate and snapshot a one-participant waiting room.
2. Enter the scene immediately after create and keep the room listed/joinable.
3. On second join, reset both participants and transition through authoritative countdown into fighting.
4. Add round timer, KO/timeout/tie handling, score, inter-round reset, match result, rematch handshake, and cleanup.

### Phase 4 - Server-authoritative combat

1. Accept sequenced intent only; never trust client hits/damage.
2. Advance light/heavy windup-active-recovery and block/guard-break state on server ticks.
3. Resolve range/arc/state/cooldown once, generate monotonic identified events, and include authoritative state/event watermark in snapshots.
4. Make reconnect/resync and repeated snapshots idempotent for damage and results.

### Phase 5 - Fighting UI shell

1. Restyle entry/lobby/room discovery as an original fighting-game front end.
2. Overlay mirrored Health/Guard/round HUD, phase/timer/connection readouts, countdown, results, and control legend.
3. Add visible hover/focus states and keep primitive avatars/arena intentional without final art.

### Phase 6 - Evidence and documentation

1. Run all automated gates plus deterministic 100 ms RTT / 2% application-frame impairment.
2. Run the complete physical Mac Mini + Windows-laptop scenario, including backward control, combat, round/match, reconnect, and performance observation.
3. Record final tuning, latency/loss limitations, evidence JSON, traceability, architecture/ADR/living-spec changes, and implementation log.
4. Audit the full diff and report Ready for Review, Needs Fix, or Blocked. Publication remains gated on Review ChatGPT acceptance.

## Complexity Tracking

No constitution violation or exceptional complexity is planned. The new combat module separates mutable orchestration from pure geometry/state transitions within existing boundaries; it is not a new service or architectural layer.
