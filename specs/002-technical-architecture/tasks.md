---
description: "Dependency-ordered implementation backlog for the separately authorized technical MVP"
---

# Tasks: Technical Architecture and MVP

**Input**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`, budgets, tests, risks, ADRs and roadmap in `specs/002-technical-architecture/`

**Phase rule**: These are future implementation tasks. MK-003 creates this backlog only; no task is executed or checked off. Application code, dependencies, Railway changes, commit, push and merge require separate authorization.

**Format**: `[ID] [P?] [US#?] Description with exact path`

## Phase 1: Authorized Setup

**Purpose**: Create the smallest buildable workspace after MK-003 approval.

- [ ] T001 Confirm implementation authorization, Accepted ADR statuses, TOQ-001/TOQ-002 gate dates, and current dependency versions in `docs/implementation-log.md`
- [ ] T002 Create the proposed `pnpm` workspace and strict TypeScript project zones in `pnpm-workspace.yaml`, `package.json`, `apps/web/`, `apps/game-server/`, `packages/game-core/`, `packages/protocol/`, `packages/game-config/`, and `packages/observability/`
- [ ] T003 [P] Configure formatting, linting, typechecking, dependency-boundary checks, and repository scripts in root configuration files and `.github/workflows/ci.yml`
- [ ] T004 [P] Create test zones and shared evidence metadata schema in `tests/contract/`, `tests/integration/`, `tests/e2e/`, `tests/network/`, `tests/performance/`, and `tests/evidence/`
- [ ] T005 Add build SHA, protocol/config identifiers, deterministic test seed, and evidence-output conventions to `packages/observability/src/evidence.ts` and `docs/development-workflow.md`

**Checkpoint**: Build/typecheck/lint/test commands run with no product behavior and record a build identity.

---

## Phase 2: Foundational Contracts

**Purpose**: Establish boundaries that block all user-story implementation.

**⚠️ CRITICAL**: Do not start runtime/gameplay stories until these contracts and tests pass.

- [ ] T006 [P] Add failing architecture-boundary tests forbidding browser/server/engine imports from `packages/game-core` in `tests/contract/package-boundaries.test.ts`
- [ ] T007 [P] Add failing protocol compatibility and golden-envelope tests in `tests/contract/protocol-compatibility.test.ts` and `tests/fixtures/protocol/`
- [ ] T008 [P] Add failing identifier, participant/team collection, session, room, match, round, snapshot, and event schema tests in `packages/protocol/tests/domain-schemas.test.ts`
- [ ] T009 [P] Add failing fighter/arena/action/tuning manifest validation and roster-replacement tests in `packages/game-config/tests/config-validation.test.ts`
- [ ] T010 [P] Add failing model-based connection/room/match/round state-machine tests in `packages/game-core/tests/state-machines.test.ts`
- [ ] T011 Implement engine-independent fixed-step time, numeric/vector primitives, opaque IDs, and bounded collections in `packages/game-core/src/foundation/`
- [ ] T012 Implement validated data-driven fighter/arena/action/tuning schemas and config hashing in `packages/game-config/src/`
- [ ] T013 Implement protocol envelope, discriminated control/simulation schemas, stable error codes, and compatibility policy in `packages/protocol/src/`
- [ ] T014 [P] Implement structured event names, correlation fields, redaction allowlist, and evidence record types in `packages/observability/src/`
- [ ] T015 Implement pure connection/room/match/round transition reducers in `packages/game-core/src/state/`
- [ ] T016 Implement JSON control/simulation codecs with byte/depth/type limits in `packages/protocol/src/codecs/`
- [ ] T017 Run T006–T010 tests and record the foundational contract result in `tests/evidence/EV-FOUNDATION-001.json`

**Checkpoint**: Pure core and protocol are repeatable, versioned and engine-free; invalid transitions/data fail before runtime mutation.

---

## Phase 3: User Story 1 — Evidence-Based Browser Runtime (Priority: P1)

**Goal**: Render and control a representative graybox through Babylon.js with WebGPU/WebGL2 capability handling and measurable budgets, without authoritative gameplay in the scene.

**Independent Test**: Run a standalone graybox with representative skinned/primitive entities and input on the supported browser matrix; scene state is driven by a read-only replica.

### Tests first

- [ ] T018 [P] [US1] Add failing browser capability/WebGPU-to-WebGL2 fallback tests in `apps/web/tests/browser-capability.test.ts`
- [ ] T019 [P] [US1] Add failing asset-manifest load/error/retry tests in `apps/web/tests/asset-loader.test.ts`
- [ ] T020 [P] [US1] Add failing keyboard/mouse/gamepad mapping and device-switch tests in `apps/web/tests/input-mapping.test.ts`
- [ ] T021 [P] [US1] Add bundle, cold-load, frame-time, memory, and degradation-budget collection scenarios in `tests/performance/client-runtime.spec.ts`

### Implementation

- [ ] T022 [US1] Implement Babylon canvas/runtime, WebGPU preference, WebGL2 fallback, scene lifecycle, camera, asset loader, read-only replica adapter, and quality degradation in `apps/web/src/game/`
- [ ] T023 [US1] Implement React/DOM shell, accessible HUD diagnostics, capability/error UX, and input mapping outside the render loop in `apps/web/src/app/`, then capture provisional `EV-PERF-001` through `EV-PERF-008` on the available local device without claiming final physical-matrix acceptance

**Checkpoint**: Runtime choice has executable evidence; scene/DOM cannot authoritatively mutate combat state.

---

## Phase 4: User Story 2 — Network-First Authoritative Combat (Priority: P1) 🎯 Vertical Slice

**Goal**: Complete guest → create/find/join → select/ready → primitive movement/combat → result/rematch/reconnect on two clients under server authority.

**Independent Test**: Walk the full lifecycle against one server while forged, late, duplicate, impossible and over-rate input cannot change authority.

### Tests first

- [ ] T024 [P] [US2] Add fixed-step repeatability, movement/facing bounds, and reconciliation fixtures in `packages/game-core/tests/simulation-repeatability.test.ts`
- [ ] T025 [P] [US2] Add guest/reconnect-claim lifecycle and secret-redaction tests in `apps/game-server/tests/session-security.test.ts`
- [ ] T026 [P] [US2] Add room discovery/create/join/selection/ready/rematch integration tests in `apps/game-server/tests/room-lifecycle.test.ts`
- [ ] T027 [P] [US2] Add 60 Hz scheduler, timeout/tie, 5-second pause/30-second return, and terminal-state tests in `apps/game-server/tests/match-lifecycle.test.ts`
- [ ] T028 [P] [US2] Add directional geometry, multi-target outcome, Health/Guard/Energy and data-driven tuning property tests in `packages/game-core/tests/combat-geometry.test.ts` and `packages/game-core/tests/resources.test.ts`
- [ ] T029 [P] [US2] Add forged-state, invalid-sequence/tick, impossible-action, size/rate, and replay abuse tests in `apps/game-server/tests/authority-abuse.test.ts`
- [ ] T030 [P] [US2] Add snapshot/event ordering, local replay/reconciliation, remote interpolation, loss/jitter, and old-tab compatibility tests in `tests/network/replication.test.ts`

### Implementation

- [ ] T031 [US2] Implement HTTP health shell, WSS upgrade negotiation, Origin/version/size/rate gates, and typed errors in `apps/game-server/src/http/` and `apps/game-server/src/ws/`
- [ ] T032 [US2] Implement ephemeral guest sessions, connection binding, short-lived one-use reconnect claims, rotation, and cleanup in `apps/game-server/src/session/`
- [ ] T033 [US2] Implement in-memory public room index, membership, selection, ready and rematch transitions in `apps/game-server/src/lobby/`
- [ ] T034 [US2] Implement fixed 60 Hz authoritative match scheduler, input queues, 20 Hz snapshots, ordered combat events, and recent reconnect history in `apps/game-server/src/match/`
- [ ] T035 [US2] Implement authoritative movement/facing, action eligibility, directional hit geometry, resources, 90-second timeout and one short exact-tie sudden death in `packages/game-core/src/simulation/`
- [ ] T036 [US2] Implement browser WSS transport, hello/time sync, room/lobby client, typed errors and protocol compatibility UX in `apps/web/src/net/`
- [ ] T037 [US2] Implement local movement prediction, acknowledged-input replay/reconciliation, 100 ms remote interpolation, capped visual extrapolation, and quality observations in `apps/web/src/net/replica/`
- [ ] T038 [US2] Connect semantic snapshots/events to the Babylon read-only replica and DOM HUD without client-authoritative outcomes in `apps/web/src/game/replica-adapter.ts` and `apps/web/src/app/match/`
- [ ] T039 [US2] Implement 5-second grace pause, 30-second process-local resume, expiry/forfeit configuration, resync, and user-facing reconnect states across `apps/game-server/src/session/`, `apps/game-server/src/match/`, and `apps/web/src/app/reconnect/`
- [ ] T040 [US2] Complete two-browser-context lifecycle and network-impairment automation in `tests/e2e/full-match.spec.ts` and `tests/network/accepted-envelope.spec.ts`
- [ ] T041 [US2] Run the preferred Mac Mini + physical Windows client full match (VM fallback only with recorded reason) and save correlated `EV-NET-001` through `EV-NET-008` plus TT-023/TT-024 evidence under `tests/evidence/`

**Checkpoint**: A primitive/original-content physical two-client 1×1 vertical slice passes before full roster/arena/VFX work. If feel/correction budgets fail, stop for the bounded network-model spike described by ADR-0003.

---

## Phase 5: User Story 3 — Railway Topology (Priority: P1)

**Goal**: Later publish the reviewed web/game topology with health, secrets, compatibility and restart behavior, without unjustified persistence.

**Independent Test**: A deployed build serves HTTPS/WSS, passes health and soak, survives client reconnect behavior, and makes restart loss explicit.

### Tests first

- [ ] T042 [P] [US3] Add environment/secret/public-variable validation and health readiness tests in `apps/game-server/tests/runtime-config.test.ts`
- [ ] T043 [P] [US3] Add graceful drain, readiness failure, active-room restart and old-client compatibility tests in `apps/game-server/tests/deploy-lifecycle.test.ts`
- [ ] T044 [P] [US3] Add deployed HTTPS/WSS, idle/active 30-minute soak and ten-room load scenarios in `tests/integration/railway-smoke.spec.ts` and `tests/performance/server-load.ts`

### Implementation and authorized deployment

- [ ] T045 [US3] Implement validated Railway runtime variables, `/health/live`, `/health/ready`, shutdown drain and `service.restart` behavior in `apps/game-server/src/runtime/`
- [ ] T046 [US3] Add reviewed Railway web/game service configuration and path-watch documentation in the repository deployment-config zone selected during authorized deployment
- [ ] T047 [US3] Configure generated/custom domains, WSS URL reference variables, secret values, exact production/preview origins, restart policy and CI-gated `main` autodeploy in Railway only after separate deployment authorization
- [ ] T048 [US3] Execute Railway smoke, active/idle socket soak, forced restart, protocol rollout, 20-connection/10-room load and secret/log review; store TT-019…022 evidence under `tests/evidence/`
- [ ] T049 [US3] Record the accepted single-replica capacity, TOQ-001 disposition, restart limitation, preview-environment decision and any ADR-0004 deviation in `docs/architecture.md`, `docs/implementation-log.md`, and `specs/002-technical-architecture/traceability.md`

**Checkpoint**: Railway is reviewably deployable and measured; no Redis/PostgreSQL exists unless an Accepted requirement and superseding ADR justify it.

---

## Phase 6: User Story 4 — Incremental Technical MVP Completion (Priority: P2)

**Goal**: Add only the content, browser polish, security and evidence needed for the complete technical MVP after the network slice passes.

**Independent Test**: Four selectable definitions and one arena complete the same authoritative full-match journey without breaking budgets or asset/legal boundaries.

- [ ] T050 [P] [US4] Expand stable error, degraded-network/performance, unsupported-browser, stale-room, asset-failure and service-unavailable UX tests in `apps/web/tests/recoverable-errors.test.ts`
- [ ] T051 [P] [US4] Complete origin/schema/rate/replay/token/log-redaction and dependency/secret abuse coverage in `tests/integration/security-baseline.spec.ts`
- [ ] T052 [P] [US4] Add one validated arena manifest, spawn/boundary/camera-obstruction records, and only permitted asset references in `packages/game-config/src/arenas/`
- [ ] T053 [P] [US4] Add replaceable Sub-Zero, Scorpion, Raiden and Kitana definitions/manifests with no simulation branching on public names in `packages/game-config/src/fighters/`
- [ ] T054 [US4] Integrate one arena, four selectable definitions, animation semantic events, readable HUD, quality tiers and asset failure handling in `apps/web/src/game/` and `apps/web/src/app/`
- [ ] T055 [US4] Run the complete browser/input/performance/security matrix TT-015…020 and record phase P4 evidence, asset provenance, open deviations and stop-gate result under `tests/evidence/`

**Checkpoint**: Content follows and does not alter the proven network authority; public publication remains blocked until TOQ-003 is resolved.

---

## Phase 7: User Story 5 — Future Team-Mode Extensibility Without Implementation (Priority: P3)

**Goal**: Prove contract/data shapes can represent future four/six participants and multi-target outcomes without shipping team-mode rules.

**Independent Test**: Schema/model fixtures with 4/6 participants serialize, validate and respect explicit capacity/performance limits while current mode rejects capacity above 2.

- [ ] T056 [P] [US5] Add four/six-participant room/bootstrap/snapshot golden fixtures in `tests/fixtures/protocol/future-capacity/`
- [ ] T057 [P] [US5] Add zero-to-many target outcome and opaque ID/index-independence tests in `packages/game-core/tests/future-shape.test.ts`
- [ ] T058 [P] [US5] Add protocol size/serialization budget tests for four/six-participant fixtures in `tests/performance/future-capacity.ts`
- [ ] T059 [US5] Enforce current 1×1 capacity while preserving bounded collection/config fields in `packages/game-core/src/state/` and `packages/protocol/src/`
- [ ] T060 [US5] Review source/file scope to prove no 2×2/3×3 rules, HUD, camera, targeting, scoring or gameplay implementation exists; record result in `tests/evidence/EV-EXT-001.json`

**Checkpoint**: Extensibility is demonstrated by contracts and limits only.

---

## Phase 8: Completion Package

- [ ] T061 Update `docs/architecture.md`, ADR statuses, `docs/context-map.md`, `docs/implementation-log.md`, product/technical traceability, risks and Open Questions with implementation paths and `EV-*` results
- [ ] T062 Run CI, the commands in `specs/002-technical-architecture/quickstart.md`, `git diff --check`, secret/dependency/link/ID/scope audits, then publish the task-format completion report with `Ready for Review`, `Needs Fix`, or `Blocked`

## Dependencies and Execution Order

```text
Phase 1 Setup
  → Phase 2 Foundation
      → US1 Browser runtime ─┐
      → US2 Network slice ───┼→ US4 Technical MVP content/hardening
      → US3 Railway plan* ───┘          ↓
           (*deployment waits for US2/US4 and authorization)
      → US5 contract-shape proof ───────┤
                                       ↓
                              Completion package
```

- T001–T005 precede every source task.
- T006–T017 block all stories.
- US1 and headless portions of US2 may proceed in parallel after foundation; T038 requires T022/T023 and T031–T037.
- T041 is the network-first gate and must pass before T052–T055.
- T042–T045 can be developed locally after foundation; T046–T049 require P4 readiness plus separate deployment authorization.
- US5 uses foundation contracts and may run before content, but T060 must inspect the final desired MVP scope.
- T061/T062 follow every story included in the release.

## Parallel Opportunities

- T003/T004, T006–T010, T014, T018–T021, T024–T030, T042–T044, T050–T053, and T056–T058 touch independent files and are marked `[P]`.
- Avoid parallel edits to the same state/protocol files in T011–T016, T033–T39 and T059; use one dependency-ordered owner.
- Physical-device, Railway and evidence tasks are serialized at their phase gates.

## Incremental Delivery Strategy

1. Stop after P0/P1 foundation and inspect boundaries.
2. Prove Babylon viability independently.
3. Deliver the smallest primitive authoritative two-client slice (T024–T041).
4. Add complete combat and content only after the network gate.
5. Deploy to Railway only after separate authorization and local evidence.
6. Keep future team modes as schema/performance fixtures.
7. Claim readiness only from the completion evidence package.

## Notes

- Tests are included because ALE-337 explicitly requires unit, integration, two-client, network, performance, security and Railway validation.
- `[P]` means different files/no unresolved dependency; it is not permission to bypass phase gates.
- Do not add a database, rollback, team modes, extracted official assets, deployment or a scope-changing dependency without an Accepted requirement and updated ADR.
- Do not commit, push, merge or deploy merely because a future task mentions the action; the active Owner authorization controls.
