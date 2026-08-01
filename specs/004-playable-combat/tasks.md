# Tasks: Playable 1×1 Combat Slice

**Input**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/playable-combat.md`, accepted MK-002/MK-003 artifacts, and merged MK-004 implementation

**Tests**: Required by ALE-339. Every behavior task begins with a failing focused test; test thresholds may not be weakened to conceal reconciliation/control defects.

## Phase 1: Setup and Scope Baseline

- [x] T001 Record ALE-339 start, branch, canonical Owner findings, scope, and Full SpecKit path in `docs/implementation-log.md`
- [x] T002 Update root format scripts to include `specs/004-playable-combat/**/*.md` without changing dependencies in `package.json`
- [x] T003 [P] Create initial MK-005 documentation/evidence shells in `specs/004-playable-combat/controls-tuning.md`, `network-evidence.md`, `known-limitations.md`, `test-report.md`, and `traceability.md`
- [x] T004 Run baseline unit/contract/integration/build checks and record any pre-existing failure before code edits

## Phase 2: Foundational Simulation and Protocol Contracts

**Purpose**: Establish shared deterministic state and strict protocol/config shape before any UI/server story.

- [x] T005 [P] Add failing locomotion state, acceleration/deceleration, shortest-turn, overshoot, and arena-bound velocity tests in `packages/game-core/tests/movement.test.ts`
- [x] T006 [P] Add failing melee range/arc, frontal block, action phase, and simultaneous-resolution helper tests in `packages/game-core/tests/combat.test.ts`
- [x] T007 [P] Add failing locomotion/combat/round configuration validation tests in `packages/game-config/tests/config.test.ts`
- [x] T008 [P] Add failing protocol-v2 movement state, combat command, match/event snapshot, strictness, size, and incompatible-v1 tests in `packages/protocol/tests/protocol.test.ts`
- [x] T009 Implement full locomotion state, vector acceleration/deceleration, bounded shortest-arc turning, boundary velocity handling, and angle interpolation helpers in `packages/game-core/src/index.ts`
- [x] T010 Implement pure combat geometry/action-phase primitives in `packages/game-core/src/index.ts`
- [x] T011 Implement validated data-driven controls/combat/round/network constants and `mk005-v1` identity in `packages/game-config/src/index.ts`
- [x] T012 Implement protocol major 2 schemas/types/codecs for simulation state, combat commands, match lifecycle, recent events, rematch, and safe errors in `packages/protocol/src/index.ts`
- [x] T013 Run foundational package tests, strict typecheck, and package builds

## Phase 3: User Story 1 - Stable Movement and Turning (P1)

**Goal**: Remove the movement-derived facing/camera feedback loop and keep authority, prediction, reconciliation, and interpolation mathematically compatible.

**Independent Test**: Sustained backward input, pure strafe, forward-diagonal turn, release/reversal, ±180° remote facing, and replayed prediction all pass without tolerance changes or disabled reconciliation.

### Tests for User Story 1

- [x] T014 [P] [US1] Add failing replica tests for full-state replay, sustained backward input, bounded correction, and shortest-arc remote interpolation in `apps/web/tests/replica.test.ts`
- [x] T015 [P] [US1] Add failing scheduler tests for waiting/active full locomotion state and server/prediction parity in `apps/game-server/tests/match.test.ts`
- [x] T016 [P] [US1] Extend two-socket network regression for backward direction stability and authoritative velocity/angular state in `tests/network/replication.test.ts`

### Implementation for User Story 1

- [x] T017 [US1] Extend mutable participant and snapshots with velocity/angular velocity while preserving reconnect watermarks in `apps/game-server/src/lobby/room-registry.ts`
- [x] T018 [US1] Apply the shared full-state locomotion transition in `apps/game-server/src/match/match-scheduler.ts`
- [x] T019 [US1] Reconcile/replay full locomotion state and shortest-arc interpolate remote facing in `apps/web/src/net/replica/client-replica.ts`
- [x] T020 [US1] Decouple move/facing sampling, preserve facing for backward/strafe, clear held keys on blur, and retain measured reconciliation in `apps/web/src/app/App.tsx`
- [x] T021 [US1] Follow bounded rendered facing without recreating the camera-basis feedback loop in `apps/web/src/game/primitive-scene.ts`
- [x] T022 [US1] Run all focused controls tests and record the proven root cause/remediation in `specs/004-playable-combat/controls-tuning.md`

## Phase 4: User Story 2 - Arena Waiting and Synchronized Start (P1)

**Goal**: Put the host in a movable arena immediately and transition both clients through one authoritative countdown when the second player joins.

**Independent Test**: Create → host scene/wait/move/listed → second join → reset → synchronized `3-2-1-FIGHT` → closed-to-join.

### Tests for User Story 2

- [x] T023 [P] [US2] Add failing room tests for waiting-playable status, listing/join race, second-join reset, and active closure in `apps/game-server/tests/room.test.ts`
- [x] T024 [P] [US2] Add failing scheduler phase/timer tests for waiting movement, countdown reset, no combat/timer before fight, and synchronized transition in `apps/game-server/tests/match.test.ts`
- [x] T025 [P] [US2] Update two-client integration tests for immediate host slice and countdown in `tests/integration/two-client-room.test.ts`
- [x] T026 [P] [US2] Add failing browser message-flow tests for host waiting scene and match phase updates in `apps/web/tests/network-client.test.ts`

### Implementation for User Story 2

- [x] T027 [US2] Add room match state, playable-room enumeration, reset helpers, and second-join countdown transition in `apps/game-server/src/lobby/room-registry.ts`
- [x] T028 [US2] Simulate/snapshot waiting rooms and advance authoritative countdown in `apps/game-server/src/match/match-scheduler.ts`
- [x] T029 [US2] Send `slice_started` immediately on create/resume and expanded config/state on join in `apps/game-server/src/server.ts`
- [x] T030 [US2] Treat waiting slices as gameplay-ready and route phase snapshots through `apps/web/src/net/network-client.ts` and `apps/web/src/app/App.tsx`
- [x] T031 [US2] Render waiting/countdown/FIGHT overlays while keeping movement enabled and combat disabled in `apps/web/src/app/App.tsx`
- [x] T032 [US2] Run room/countdown integration and local browser smoke

## Phase 5: User Story 3 - Server-Authoritative Basic Combat and Match (P1)

**Goal**: Complete an authoritative light/heavy/block best-of-three loop with deterministic events, KO/timeout/tie, rematch, and cleanup.

**Independent Test**: Two programmatic clients prove hit/miss/block/guard break/cooldown/stale/duplicate/trade/KO/timeout/tie/round reset/match/rematch and identical snapshots.

### Tests for User Story 3

- [x] T033 [P] [US3] Add failing server combat command sequence/rate/state/cooldown tests in `apps/game-server/tests/combat.test.ts`
- [x] T034 [P] [US3] Add failing server hit/miss/block/Guard/guard-break/trade/KO idempotence tests in `apps/game-server/tests/combat.test.ts`
- [x] T035 [P] [US3] Add failing round timer/sudden-death/double-KO/replay/best-of-three/reset/rematch tests in `apps/game-server/tests/combat.test.ts`
- [x] T036 [P] [US3] Add failing two-socket full match and stale/duplicate combat rejection test in `tests/integration/combat-match.test.ts`
- [x] T037 [P] [US3] Add failing browser combat-command and event-deduplication tests in `apps/web/tests/network-client.test.ts` and `apps/web/tests/replica.test.ts`

### Implementation for User Story 3

- [x] T038 [US3] Implement server-only command queues, tick-derived attacks/block/guard break, range/arc resolution, events, KO, and round/match transitions in `apps/game-server/src/match/combat-system.ts`
- [x] T039 [US3] Integrate combat/lifecycle advancement and bounded recent events into `apps/game-server/src/match/match-scheduler.ts`
- [x] T040 [US3] Add participant combat state, match reset, round reset, result, and rematch helpers to `apps/game-server/src/lobby/room-registry.ts`
- [x] T041 [US3] Validate/route combat and rematch messages, safe stable errors, diagnostics, reconnect resync, and room cleanup in `apps/game-server/src/server.ts`
- [x] T042 [US3] Add typed combat/rematch send methods and gameplay phase gating in `apps/web/src/net/network-client.ts`
- [x] T043 [US3] Track authoritative resources/action/score/events and deduplicate repeated event presentation in `apps/web/src/net/replica/client-replica.ts`
- [x] T044 [US3] Wire pointer light/heavy, Shift block start/end, blur release, match-result rematch, and lobby return in `apps/web/src/app/App.tsx`
- [x] T045 [US3] Run pure/server/contract/integration combat suites and inspect event/state determinism

## Phase 6: User Story 4 - Fighting-Game UI Shell (P2)

**Goal**: Present the complete slice as an original readable fighting game without final art or protected assets.

**Independent Test**: Entry, lobby, waiting, countdown, HUD, round result, match result, rematch, focus, and hover states are readable at supported desktop viewports.

### Tests for User Story 4

- [x] T046 [P] [US4] Add structural UI assertions for required HUD/phase/control labels and accessibility state in `apps/web/tests/network-client.test.ts`
- [x] T047 [P] [US4] Extend documentation/scope contract checks to reject protected/final assets and unplanned dependencies in `tests/contract/package-boundaries.test.ts`

### Implementation for User Story 4

- [x] T048 [US4] Restructure entry/lobby and arena overlays into the required fighting-game information hierarchy in `apps/web/src/app/App.tsx`
- [x] T049 [US4] Add mirrored Health/Guard/round/timer/connection HUD, countdown/results, control legend, and accessible labels in `apps/web/src/app/App.tsx`
- [x] T050 [US4] Implement original responsive visual language, transitions, resource bars, and visible hover/focus states in `apps/web/src/styles.css`
- [x] T051 [US4] Add minimal primitive attack/block/guard-break visual cues without final models or animation assets in `apps/web/src/game/primitive-scene.ts`
- [x] T052 [US4] Build and visually inspect lobby/wait/countdown/fight/result at Mac and Windows desktop viewport sizes

## Phase 7: User Story 5 - Reconnect and Controlled Impairment (P2)

**Goal**: Preserve authoritative event/result consistency across reconnect and reproducible 100 ms RTT / 2% application-frame loss.

**Independent Test**: Reconnect during combat and a seeded impaired two-client run produce no duplicate damage/result and record exact delivery metrics.

### Tests for User Story 5

- [x] T053 [P] [US5] Extend reconnect integration for combat state/event watermark/no duplicate damage or result in `tests/integration/reconnect.test.ts`
- [x] T054 [P] [US5] Implement a seeded 50 ms each-way / 2% application-frame impairment proxy helper in `tests/helpers/impaired-websocket-proxy.ts`
- [x] T055 [US5] Add an impaired movement/block/attack/round scenario and metric assertions in `tests/network/impaired-combat.test.ts`

### Implementation for User Story 5

- [x] T056 [US5] Correct any scoped reconnect/idempotence defect exposed by T053 without weakening authority in server/client match paths
- [x] T057 [US5] Run the seeded impairment suite repeatedly and record seed, configured/observed delay/loss, event consistency, and abstraction limits in `specs/004-playable-combat/network-evidence.md`

## Phase 8: Physical Evidence, Documentation, and Review Gate

- [x] T058 Extend safe evidence schema/collector for controls, combat, phase, event, and impairment facts in `tests/evidence/evidence.schema.json`, `tests/evidence/run-two-client.cjs`, and `packages/observability/src/evidence.ts`
- [x] T059 Start a LAN-reachable final build and verify health/readiness/origin/server URL from the Mac Mini
- [x] T060 Execute the required full Mac Mini + physical Windows-laptop browser scenario; use the existing VM only after recording an exact laptop blocker
- [x] T061 Record final control/attack constants only after manual playtest in `specs/004-playable-combat/controls-tuning.md` and safe machine evidence under `tests/evidence/`
- [x] T062 Record physical FPS/RTT/corrections/tick/snapshot/traffic/event consistency, full match/reconnect result, and impairment result in `specs/004-playable-combat/test-report.md`
- [x] T063 Update living product behavior, GDD tuning status, architecture, ADR-0005, context map, implementation log, MK-002/MK-003 evidence, and MK-005 traceability in `docs/` and `specs/`
- [x] T064 Run Prettier, ESLint, strict TypeScript, all Vitest suites, all builds, audit, `git diff --check`, JSON/local-link/secret/license/dependency/scope checks, and record exact results
- [x] T065 Inspect the complete diff for final models/kits/specials/Energy/combos/final arena/database/team/deployment/unrelated drift and publish the ALE-339 report with Ready for Review, Needs Fix, or Blocked

## Phase 9: Post-Acceptance Publication Cycle

**Gate**: Do not execute until Review ChatGPT records accepted/frozen for the reviewed ALE-339 diff.

- [ ] T066 Re-read latest Owner and Review ChatGPT comments and prove the accepted diff is unchanged
- [ ] T067 Create one scoped MK-005 commit and push `agent/mk-005-playable-combat`
- [ ] T068 Open a PR to `main`; verify base/head/SHA/diff/checks/review and stop on conflict or failed check
- [ ] T069 Merge only after checks/review permit it, retain the feature branch unless directed otherwise, then switch to `main` and pull `--ff-only`
- [ ] T070 Confirm PR merged, local `main` equals `origin/main`, `git status` is clean, and no later development phase has started

## Dependencies and Execution Order

```text
Setup → shared config/core/protocol
             └→ US1 controls (mandatory root-cause gate)
                    └→ US2 waiting/countdown
                           └→ US3 combat/match
                                  ├→ US4 UI
                                  └→ US5 reconnect/impairment
                                         └→ physical evidence/docs/review
                                                └→ accepted/frozen publication
```

- T005–T008 must fail for the intended reason before T009–T012.
- T014–T016 precede T017–T021; control regression must pass before combat work.
- T023–T026 precede T027–T031.
- T033–T037 precede T038–T044.
- T053–T055 precede any corrective T056.
- T060 is mandatory physical evidence; programmatic sockets and two Mac tabs do not replace it.
- T066–T070 remain gated by external review acceptance and are not part of the review diff.

## Scope Guard

Do not add final roster models/animations, character-specific kits, special moves, Energy, combo/cancel systems, parry, breaker, grabs, throws, gore/finishers, final arena art/lighting, team mode, accounts, database, analytics, Railway configuration, deployment, new framework/dependency, or unrelated refactor. Stop for Owner direction if any scoped requirement would genuinely require one of these.
