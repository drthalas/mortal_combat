# Tasks: Primitive Two-Client Network Slice

**Input**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/network-slice.md`, and accepted MK-002/MK-003 artifacts

**Tests**: Required by ALE-338. Tests precede corresponding implementation.

## Phase 1: Workspace Setup

- [x] T001 Record MK-004 start, branch, scope, and selected package versions in `docs/implementation-log.md`
- [x] T002 Create the pnpm workspace, root scripts, pinned package manager, Node engine, strict shared TypeScript config, and lockfile in `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, and `pnpm-lock.yaml`
- [x] T003 [P] Configure ESLint, Prettier, and required ignore patterns in `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, and `.gitignore`
- [x] T004 [P] Create application/package/test directory manifests in `apps/web/`, `apps/game-server/`, `packages/game-core/`, `packages/protocol/`, `packages/game-config/`, `packages/observability/`, and `tests/`
- [x] T005 Install with Node.js 24 and prove empty workspace lint/typecheck/test/build scripts execute

## Phase 2: Foundational Contracts

- [x] T006 [P] Add failing package-boundary tests in `tests/contract/package-boundaries.test.ts`
- [x] T007 [P] Add failing movement, facing, and arena-bound tests in `packages/game-core/tests/movement.test.ts`
- [x] T008 [P] Add failing configuration validation tests in `packages/game-config/tests/config.test.ts`
- [x] T009 [P] Add failing protocol envelope, message, size, and compatibility tests in `packages/protocol/tests/protocol.test.ts`
- [x] T010 Implement fixed-step vectors, normalization, movement, facing, and arena clamping in `packages/game-core/src/`
- [x] T011 Implement validated data-driven runtime/network/arena configuration in `packages/game-config/src/`
- [x] T012 Implement opaque domain identifiers and versioned Zod protocol schemas/codecs in `packages/protocol/src/`
- [x] T013 [P] Implement safe structured event/evidence types and redaction helpers in `packages/observability/src/`
- [x] T014 Run foundational tests and all workspace quality gates

## Phase 3: User Story 1 - Create and Join an Open Room (P1)

**Independent Test**: Two programmatic clients complete hello → create → list → join and receive one active room.

- [x] T015 [P] [US1] Add failing guest/session and reconnect-claim tests in `apps/game-server/tests/session.test.ts`
- [x] T016 [P] [US1] Add failing room create/list/join/race/cleanup tests in `apps/game-server/tests/room.test.ts`
- [x] T017 [P] [US1] Add failing two-client real-time room-flow integration test in `tests/integration/two-client-room.test.ts`
- [x] T018 [US1] Implement ephemeral guest sessions, one-use reconnect claims, rotation, expiry, and cleanup in `apps/game-server/src/session/`
- [x] T019 [US1] Implement public two-seat room registry and lifecycle in `apps/game-server/src/lobby/`
- [x] T020 [US1] Implement Fastify health/diagnostics and validated WebSocket gateway in `apps/game-server/src/http/`, `apps/game-server/src/ws/`, and `apps/game-server/src/server.ts`
- [x] T021 [US1] Implement browser transport, guest hello, room list/create/join commands, and typed recoverable errors in `apps/web/src/net/`
- [x] T022 [US1] Implement functional guest/lobby/waiting React UI in `apps/web/src/app/`
- [x] T023 [US1] Run server room-flow tests, browser build, and local lobby smoke

## Phase 4: User Story 2 - Server-Authoritative Primitive Movement (P1)

**Independent Test**: Two clients enter one slice, move independently, receive bounded authoritative snapshots, and invalid input cannot mutate state.

- [x] T024 [P] [US2] Add failing scheduler, snapshot-rate, input acknowledgement, duplicate/stale/rate/invalid-input tests in `apps/game-server/tests/match.test.ts`
- [x] T025 [P] [US2] Add failing local replay/reconciliation and remote interpolation tests in `apps/web/tests/replica.test.ts`
- [x] T026 [P] [US2] Add failing end-to-end two-socket movement/rejection test in `tests/network/replication.test.ts`
- [x] T027 [US2] Implement bounded input queues, fixed 60 Hz room simulation, 20 Hz snapshots, metrics, and cleanup in `apps/game-server/src/match/`
- [x] T028 [US2] Route validated input and active-room snapshots through the WebSocket gateway in `apps/game-server/src/ws/`
- [x] T029 [US2] Implement browser input sampling, local fixed-step prediction, acknowledged replay/reconciliation, and remote interpolation in `apps/web/src/net/replica/`
- [x] T030 [US2] Implement Babylon WebGPU-preferred/WebGL2-fallback primitive arena, camera-relative movement view, resize, and unsupported graphics UX in `apps/web/src/game/`
- [x] T031 [US2] Connect authoritative/predicted transforms and connection/latency diagnostics to the React/Babylon presentation in `apps/web/src/app/`
- [x] T032 [US2] Run movement/network tests, all workspace quality gates, and a local two-programmatic-client smoke

## Phase 5: User Story 3 - Reconnect and Return (P2)

**Independent Test**: Disconnect one active programmatic client, resume it with a rotated one-use claim, reject replay, then close the room and return both clients to lobby.

- [x] T033 [P] [US3] Add failing active-session reconnect/resync/claim-replay/expiry tests in `tests/integration/reconnect.test.ts`
- [x] T034 [P] [US3] Add failing leave-room and active-room cleanup tests in `apps/game-server/tests/room.test.ts`
- [x] T035 [US3] Implement active participant reconnect binding, status/resync, expiry cleanup, and safe room closure in `apps/game-server/src/session/`, `apps/game-server/src/lobby/`, and `apps/game-server/src/ws/`
- [x] T036 [US3] Implement browser reconnect attempt/status control and return-to-lobby flow in `apps/web/src/net/` and `apps/web/src/app/`
- [x] T037 [US3] Run reconnect/cleanup tests and full local smoke

## Phase 6: User Story 4 - Cross-Environment Evidence (P1)

**Independent Test**: Preferred Windows laptop or documented VM fallback completes the required browser scenario with measured evidence.

- [x] T038 [P] [US4] Add safe evidence schema/template and metric capture utilities in `tests/evidence/` and `packages/observability/src/evidence.ts`
- [x] T039 [US4] Start LAN-reachable server/client, verify health/readiness/diagnostics, and record startup/build/protocol/config observations
- [x] T040 [US4] Attempt Mac Mini plus Windows laptop at `192.168.1.87`; if unavailable record the cause and automatically prepare the Mac Mini plus VM fallback
- [x] T041 [US4] Execute create/find/join/two-way movement/two-minute observation/reconnect/return-to-lobby on the independent pair and store safe evidence in `tests/evidence/`
- [x] T042 [US4] Record FPS/frame time, RTT, tick/snapshot stability, approximate traffic, corrections/jitter, graphics path, startup, environment, and optional network-shaping result in `specs/003-primitive-network-slice/test-report.md`

## Phase 7: Documentation and Review Gate

- [x] T043 Update actual architecture, dependency versions, paths, implementation log, ADR statuses if warranted, MK-002/MK-003 traceability/test/risk artifacts, and MK-004 traceability in `docs/` and `specs/`
- [x] T044 Run format, lint, typecheck, unit/contract/integration/network tests, client/server builds, `git diff --check`, local-link/JSON/secret/license/dependency/security/scope audits, and record every result in `test-report.md`
- [x] T045 Inspect the complete diff for combat/content/database/deployment/team-mode drift and publish the ALE-338 report with `Ready for Review`, `Needs Fix`, or `Blocked`

## Phase 8: Post-Acceptance Publication Cycle

**Gate**: Do not execute until Review ChatGPT records `Accepted / Frozen` for the reviewed diff.

- [ ] T046 After acceptance, re-read the latest ALE-338 Owner/Review comments and verify the accepted diff is unchanged
- [ ] T047 Create one scoped commit and push `agent/mk-004-primitive-network-slice`
- [ ] T048 Open a PR to `main`, verify head/base/SHA/diff/checks/review, and stop on conflicts or failed checks
- [ ] T049 Merge with the accepted strategy, retain the feature branch unless Owner says otherwise, then switch to `main` and pull with `--ff-only`
- [ ] T050 Confirm PR merged, local `main` equals `origin/main`, deployment verification is not applicable unless separately authorized, and `git status` is clean

## Dependencies

```text
Setup → Foundation → US1 room flow → US2 movement → US3 reconnect
                                      └──────────────→ US4 evidence
All implemented stories → docs/checks → Review ChatGPT
Accepted / Frozen → publication cycle
```

- T006–T009 are red tests and precede T010–T013.
- T015–T017 precede T018–T022.
- T024–T026 precede T027–T031.
- T033/T034 precede T035/T036.
- T041 requires one independent second environment; neither two tabs nor programmatic clients satisfy it.
- T046–T050 remain gated until explicit review acceptance appears in ALE-338.

## Scope Guard

Do not add fighter selection, ready state, attacks, damage, resources, rounds, results, rematch, final assets/arena, gamepad completion, databases, team modes, Railway deployment, or unrelated refactors. Any unavoidable deviation stops implementation for Owner review.
