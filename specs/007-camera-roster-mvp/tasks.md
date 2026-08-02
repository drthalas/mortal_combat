# Tasks: Camera Controls and Four-Fighter Roster MVP

**Input**: Design documents from `specs/007-camera-roster-mvp/`

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/camera-roster-protocol.md`, `quickstart.md`

**Tests**: Mandatory. ALE-344 requires TDD/regression coverage, a blocking Owner control playtest before roster implementation, environment-classified Mac Mini plus physical Windows evidence, and complete repository/asset/security checks. Native manual verdicts follow the permanent physical-device rule.

**Organization**: Tasks follow five independently testable user stories. US1 is a hard gate; US2–US5 cannot begin until T031 records Owner acceptance.

## Phase 1: Setup and Full SpecKit Context

- [x] T001 Confirm clean `main` at `5f19023a42cdcd71dbcd4cd509af2cacf57cbf6b`, create isolated `agent/mk-006c-camera-roster`, and record start state in `specs/007-camera-roster-mvp/test-report.md`
- [x] T002 Read `AGENTS.md`, `docs/context-map.md`, GDD, architecture, ADR-0006/0007, MK-005/MK-006A/MK-006B packages, ALE-344, and latest ALE-342 Owner carry-over; set ALE-344 to `In Codex`
- [x] T003 [P] Complete and validate specify/clarify artifacts in `specs/007-camera-roster-mvp/spec.md` and `specs/007-camera-roster-mvp/checklists/requirements.md`
- [x] T004 [P] Complete plan/research/data/contracts/quickstart plus camera/input/locomotion/roster/select/storage/report/traceability/limitations artifacts under `specs/007-camera-roster-mvp/`
- [x] T005 Add `specs/007-camera-roster-mvp/**/*.md` and new tracked roster JSON paths to existing format/link coverage in `package.json` without dependency or lockfile changes
- [x] T006 Run the pre-change format, lint, strict typecheck, test, build, asset-validator, and binary-scope baseline and record results in `specs/007-camera-roster-mvp/test-report.md`

---

## Phase 2: Foundational Control Contracts and Red Tests

**Purpose**: Freeze the Pointer Lock, camera, input, attack-facing, and authority contracts before changing runtime behavior.

**CRITICAL**: No roster manifest, selection UI, fighter profile, or silhouette implementation begins before Phase 3 passes and T031 records Owner acceptance.

- [x] T007 Freeze data-driven camera and attack-start turn bounds in `packages/game-config/src/index.ts` with schema/config regression expectations in `packages/game-config/tests/config.test.ts`
- [x] T008 [P] Add failing yaw/pitch acceleration/deceleration, bounds, sensitivity, long-frame, wraparound, and obstruction-distance tests in `apps/web/tests/camera-controller.test.ts`
- [x] T009 [P] Add failing capture-request, start/continue suppression, native release/error, non-releasing blur/visibility/leave, relative-delta telemetry, and held-state lifecycle tests in `apps/web/tests/pointer-lock.test.ts`
- [x] T010 [P] Replace old frozen-basis expectations with failing current-camera W/S/A/D, diagonal, facing-independence, and clear-state tests in `apps/web/tests/movement-input.test.ts`
- [x] T011 [P] Add failing bounded attack-facing target, shortest-turn, valid-miss, and parity tests in `packages/game-core/tests/combat.test.ts` and `apps/game-server/tests/combat.test.ts`
- [x] T012 [P] Add failing LMB-light/RMB-block/`E`-heavy/repeat/context/focus conflict tests around a pure input command mapper in `apps/web/tests/combat-input.test.ts`
- [x] T013 [P] Add failing replica camera-facing/reconciliation parity assertions in `apps/web/tests/replica.test.ts` without relaxing correction thresholds

**Checkpoint**: Tests fail only for the missing MK-006C control behavior.

---

## Phase 3: User Story 1 — Pointer Lock, Camera, Movement, and Attack Intent (Priority: P1) 🎯 Blocking MVP

**Goal**: Deliver the exact Owner desktop control baseline with independent smooth camera intent and preserve authority/prediction/reconciliation.

**Independent Test**: Capture/release the arena, sweep camera/sensitivity, hold every movement direction while turning, attack off-axis, and verify bounded misses and corrections in an isolated one/two-client build.

### Implementation for User Story 1

- [x] T014 [US1] Implement pure finite smoothed yaw/pitch state and obstruction distance resolution in `apps/web/src/input/camera-controller.ts`
- [x] T015 [US1] Implement Pointer Lock lifecycle and capture-click command gating in `apps/web/src/input/pointer-lock.ts`
- [x] T016 [US1] Refactor `CameraRelativeInputSampler` to sample the current camera basis and independent camera-facing intent in `apps/web/src/input/movement-input.ts`
- [x] T017 [US1] Implement the pure captured combat-input mapper for LMB light, RMB block hold/release, `E` heavy, repeat suppression, and clear semantics in `apps/web/src/input/combat-input.ts`
- [x] T018 [US1] Implement bounded attack-facing target math in `packages/game-core/src/index.ts`
- [x] T019 [US1] Add server-only attack-facing target state and windup lifecycle in `apps/game-server/src/lobby/room-registry.ts`, `apps/game-server/src/match/combat-system.ts`, and `apps/game-server/src/match/match-scheduler.ts`
- [x] T020 [US1] Extend light/heavy combat intent with camera-facing data and bump the incompatible control contract to protocol v3 in `packages/protocol/src/index.ts`
- [x] T021 [US1] Send current camera-facing attack intent and preserve full-state replay/correction telemetry in `apps/web/src/net/replica/client-replica.ts` and `apps/web/src/net/network-client.ts`
- [x] T022 [US1] Replace facing-follow camera with data-driven yaw/pitch boom, shoulder/look offsets, explicit obstruction meshes, and shake-independent movement basis in `apps/web/src/game/primitive-scene.ts`
- [x] T023 [US1] Integrate exact-canvas Pointer Lock, start/continue UX, relative-only mouse look, dev telemetry, horizontal-yaw WASD sampling, LMB/RMB/`E` mappings, real-loss cleanup without environment-triggered exit, sensitivity storage/UI, and capture guidance in `apps/web/src/app/App.tsx`
- [x] T024 [US1] Add captured/free/error/settings/control-card styles and accessible state cues in `apps/web/src/styles.css`
- [x] T025 [US1] Make T007–T013 pass and rerun existing movement/combat/protocol/server/network/replica regressions without tolerance/rate inflation
- [x] T026 [US1] Record initial/final camera/control constants and root-cause assertions in `specs/007-camera-roster-mvp/camera-controls.md`, `input-map.md`, and `locomotion-tuning.md`
- [x] T027 [US1] Run focused format, lint, typecheck, unit/contract/integration, production build, and `git diff --check` control gates and record exact results in `specs/007-camera-roster-mvp/test-report.md`
- [x] T028 [US1] Start the isolated feature server/client on alternate LAN-safe ports and perform a Mac Chrome/WebGPU automated/manual smoke without stopping the existing main preview
- [x] T029 [US1] Exercise Pointer Lock, Escape, sensitivity, every direction/diagonal, LMB/RMB/`E`, off-axis miss, attack/block/hit/KO camera states, backward hold, and correction telemetry on the available second client
- [x] T030 [US1] Present the exact control-gate URL/instructions/findings to Owner and pause all roster work pending manual camera/movement verdict
- [x] T031 [US1] Record explicit Owner control acceptance and final tuning in `specs/007-camera-roster-mvp/camera-controls.md` and `test-report.md`; if rejected, fix only scoped control findings and repeat T025–T030

Owner rejection cycle: the first playtest build was rejected on 2026-08-01 for W/S/A/D direction and vertical Pointer Lock escape. Scoped root-cause remediation repeated TDD and automated gates. The later Owner playtest accepted the replacement controls and requested only a default sensitivity change from `1.00` to `0.85`; the slider remains. Final environment classification is recorded in T075 rather than inferred from remote input.

**Hard checkpoint**: T031 must be complete before T032 or later. An automated PASS alone does not authorize roster scaling.

---

## Phase 4: User Story 2 — Smooth Locomotion and Combat Transitions (Priority: P1)

**Goal**: Make velocity/facing-driven movement and interruption visibly smooth while preserving no-root-motion authority.

**Independent Test**: Review starts/stops/reversals/strafe/turn, camera motion, attack/block/hit/KO/reset transitions, loop seams, and correction behavior on local and remote fighters.

### Tests for User Story 2

- [x] T032 [P] [US2] Add failing authoritative-speed playback, semantic stability, turn/translational priority, one-shot deduplication, and root-independence tests in `apps/web/tests/fighter-animation-controller.test.ts`
- [x] T033 [P] [US2] Add camera-turn attack/interrupt/reset transition regressions in `apps/web/tests/fighter-animation-controller.test.ts` and `apps/web/tests/replica.test.ts`, retaining the existing presentation regressions

### Implementation for User Story 2

- [x] T034 [US2] Implement bounded velocity-based playback rate and non-restarting locomotion transitions in `apps/web/src/game/fighter-animation-controller.ts`
- [x] T035 [US2] Integrate transition state/telemetry and preserve anchor/root authority in `apps/web/src/game/primitive-scene.ts`
- [x] T036 [US2] Make T032/T033 and all MK-005/MK-006A/MK-006B animation/presentation regressions pass
- [x] T037 [US2] Record measured transitions, backward/strafe/turn findings, correction facts, and Owner visual-review checklist in `specs/007-camera-roster-mvp/locomotion-tuning.md`

**Checkpoint**: Locomotion remediation is independently reviewable before adding roster definitions.

---

## Phase 5: User Story 3 — Four Original Fighters and Character Select (Priority: P1)

**Goal**: Provide four original, non-recolor local MVP identities, two variants each, actual 3D preview, strict selection, opponent lock-in, and mirror behavior.

**Independent Test**: Browse/preview/confirm every fighter/palette, create/join distinct and identical pairings, observe both locks before countdown, reconnect/rematch, and return to selection.

### Tests for User Story 3

- [x] T038 [P] [US3] Add failing strict four-entry roster/schema/profile/module/palette/provenance tests in `apps/web/tests/roster-definition.test.ts` and `tests/contract/roster-assets.test.ts`
- [x] T039 [P] [US3] Add failing browse/confirm/submit/error/server-sync/reconnect/rematch/return/mirror state-machine tests in `apps/web/tests/character-select.test.ts`
- [x] T040 [P] [US3] Add failing protocol-v3 create/join/participant/summary/snapshot selection and invalid-v2/invalid-ID tests in `packages/protocol/tests/protocol.test.ts`
- [x] T041 [P] [US3] Extend atomic invalid-selection, room lock, reconnect/rematch persistence, and selection-reset coverage in `apps/game-server/tests/room.test.ts` and `tests/integration/two-client-room.test.ts`, retaining session regressions
- [x] T042 [P] [US3] Add one-source/four-definition, independent palette/module/marker/disposal, preview/fallback, and mirror coverage in `apps/web/tests/roster-definition.test.ts`, `apps/web/tests/fighter-silhouette.test.ts`, and `apps/web/tests/character-select.test.ts`, retaining loader regressions

### Implementation for User Story 3

- [x] T043 [US3] Add strict four-fighter roster manifest and original provenance metadata in `apps/web/public/assets/roster/mk006c-roster.json`, `assets/roster/mk006c-provenance.json`, and `apps/web/src/game/roster-definition.ts`
- [x] T044 [US3] Extend protocol v3 with required fighter/palette selection and stable selection errors in `packages/protocol/src/index.ts`
- [x] T045 [US3] Validate/store/snapshot locked selection atomically in `apps/game-server/src/server.ts` and `apps/game-server/src/lobby/room-registry.ts`
- [x] T046 [US3] Send selection through create/join and expose it through replica/render state in `apps/web/src/net/network-client.ts` and `apps/web/src/net/replica/client-replica.ts`
- [x] T047 [US3] Implement the pure character-select reducer and local persistence boundary in `apps/web/src/game/character-select.ts`
- [x] T048 [US3] Generalize palette instantiation to independent roster palette objects while retaining one exact cached Kestrel GLB through `apps/web/src/game/fighter-asset-loader.ts` and the existing fighter-definition seam
- [x] T049 [US3] Implement four bounded non-colliding proportion/silhouette modules and mirror markers in `apps/web/src/game/fighter-silhouette.ts` and integrate them in `apps/web/src/game/primitive-scene.ts`
- [x] T050 [US3] Implement one reusable actual-GLB character preview scene with safe load/update/disposal/fallback in `apps/web/src/game/character-preview-scene.ts`
- [x] T051 [US3] Add the fighting-game four-card/palette/preview/confirm/create/find/join/opponent-lock flow in `apps/web/src/app/App.tsx`, `apps/web/src/app/CharacterSelectView.tsx`, and `apps/web/src/styles.css`
- [x] T052 [US3] Make T038–T042 pass and verify all four identities/two variants/mirror/fallback with no new heavy binary or protected content

**Checkpoint**: Four original selectable presentations work against one existing heavy source before gameplay profile differentiation.

---

## Phase 6: User Story 4 — Server-Authoritative Gameplay Differentiation (Priority: P1)

**Goal**: Make the four fighters observably distinct through bounded basic profiles while all outcomes remain server-owned.

**Independent Test**: Run identical legal inputs against every profile and verify documented movement/turn/timing/reach differences, invalid-profile rejection, valid misses, and identical authoritative state on two clients.

### Tests for User Story 4

- [x] T053 [P] [US4] Add failing four-profile inventory, safe-bound, cooldown/damage/resource, and config-version tests in `packages/game-config/tests/config.test.ts`
- [x] T054 [P] [US4] Add failing per-profile movement/prediction parity and attack-start cap tests in `packages/game-core/tests/movement.test.ts`, `packages/game-core/tests/combat.test.ts`, and `apps/web/tests/replica.test.ts`
- [x] T055 [P] [US4] Add failing profile-owned movement/attack/reset/reconnect/rematch/server-result tests in `apps/game-server/tests/combat.test.ts`, `apps/game-server/tests/match.test.ts`, and `tests/integration/combat-match.test.ts`

### Implementation for User Story 4

- [x] T056 [US4] Implement bounded Aster/Kestrel/Orun/Sena profiles and config versioning in `packages/game-config/src/index.ts`
- [x] T057 [US4] Select participant movement profile and preserve startup-turn target through the fixed scheduler in `apps/game-server/src/match/match-scheduler.ts`
- [x] T058 [US4] Select participant light/heavy definition and preserve server-owned geometry/resources/results in `apps/game-server/src/match/combat-system.ts`
- [x] T059 [US4] Reset bounded profile Health/Guard and expose profile-compatible slice config without trusting client values in `apps/game-server/src/lobby/room-registry.ts` and `apps/game-server/src/server.ts`
- [x] T060 [US4] Use authoritative selected profile for local prediction/replay and UI identity telemetry in `apps/web/src/net/replica/client-replica.ts` and `apps/web/src/app/App.tsx`
- [x] T061 [US4] Make T053–T055 and the full prior server/protocol/network/reconnect/impairment suites pass without new specials/projectiles/Energy or tolerance changes
- [x] T062 [US4] Record final bounded profile values and observed distinctions in `specs/007-camera-roster-mvp/roster-design.md` and `locomotion-tuning.md`

---

## Phase 7: User Story 5 — Local Asset Policy and Physical Review Evidence (Priority: P1)

**Goal**: Prove sustainable local primary/backup assets and the exact four-fighter slice on Mac/WebGPU plus physical Windows/WebGL2.

**Independent Test**: Verify/sync declared local assets to two distinct ignored roots, run every repository gate, and complete the documented physical selection/mirror/full-match scenario with safe exact-build evidence.

### Tests for User Story 5

- [x] T063 [P] [US5] Add failing local-manifest/root/symlink/checksum/backup/unexpected-heavy/no-absolute-path tests in `tests/contract/roster-assets.test.ts`
- [x] T064 [P] [US5] Add failing MK-006C selection/control/roster/profile/storage/performance/secret schema tests in `packages/observability/src/evidence.ts` and `tests/evidence/evidence.schema.json`
- [x] T065 [P] [US5] Extend package-boundary checks for zero new heavy binary, no dependency/lockfile/Railway/Cloudflare/deployment/protected/extra-fighter drift in `tests/contract/package-boundaries.test.ts`

### Implementation for User Story 5

- [x] T066 [US5] Add platform-neutral local asset/checksum/future-object-key manifest in `assets/roster/mk006c-local-assets.json`
- [x] T067 [US5] Implement read-only verify and bounded non-destructive sync/backup modes in `tools/assets/verify-local-roster-assets.mjs`
- [x] T068 [US5] Add local roster validation/sync scripts and ignored roots to `package.json` and `.gitignore` without dependency/lockfile mutation
- [x] T069 [US5] Extend safe physical evidence collection for Pointer Lock, controls, selection, four fighters, mirror, profiles, transitions, storage status, and external screenshot references in `tests/evidence/run-two-client.cjs`
- [x] T070 [US5] Populate and verify distinct Mac Mini primary/backup roots from the exact accepted Kestrel source/GLB and record logical checksum coverage in `specs/007-camera-roster-mvp/local-asset-storage.md`
- [x] T071 [US5] Start final isolated LAN build; verify health, protocol/config/roster/manifest/GLB checksums, origin allowlist, and one source load without changing the existing main preview
- [x] T072 [US5] Retry the physical Windows laptop and record only safe availability/OS/browser/graphics facts; use VM only after a confirmed blocker
- [x] T073 [US5] Execute instrumented Mac Mini Chrome/WebGPU plus physical Windows Edge/WebGL2 full select, four-identity coverage, mirror, controls, block/hit/Guard break, two KO rounds, result, rematch, reconnect, return, and fallback scenario
- [x] T074 [US5] Record exact safe build/config/asset/platform/FPS/load/correction/server/event/resource/result/visual/storage facts in `tests/evidence/mk006c-2026-08-01.json` and `specs/007-camera-roster-mvp/test-report.md`
- [x] T075 [US5] Complete Owner visual review of all four silhouettes/palettes/locomotion/transitions and record every accepted deviation or scoped fix in `test-report.md` and `known-limitations.md`

---

## Phase 8: Documentation, Full Checks, and Review Stop

- [x] T076 [P] Update actual MK-006C product behavior and control/roster boundaries in `docs/game-design-document.md` and the living product traceability under `specs/001-product-vision-gdd/`
- [x] T077 [P] Update actual protocol/config/client/server/storage boundaries in `docs/architecture.md` and add the durable camera/roster/local-asset decision under `docs/decisions/`
- [x] T078 [P] Add MK-006C navigation and exact milestone/evidence facts in `docs/context-map.md` and `docs/implementation-log.md`
- [x] T079 Map every ALE-344 FR/SC and every changed file to implementation/check/evidence in `specs/007-camera-roster-mvp/traceability.md`
- [x] T080 Run local asset verification, all frozen/new asset validators, Prettier, ESLint, strict TypeScript, all Vitest suites, all builds, audit, installed-license metadata, JSON/local links, protocol, secret, provenance, binary/LFS/storage, protected-content, scope, and `git diff --check` gates
- [x] T081 Run read-only `speckit-analyze` across `spec.md`, `plan.md`, and `tasks.md`; resolve only authorized inconsistencies and stop for Owner direction on any critical ambiguity
- [x] T082 Inspect full `main...HEAD` diff and untracked inventory for exactly scoped MK-006C code/tests/manifests/evidence metadata/docs and zero new heavy binary/dependency/deployment/unrelated change
- [x] T083 Move ALE-344 to the available `Needs Review` workflow state and present the required Owner report with exact checks/evidence/limitations and outcome `Ready for Review`; do not publish or start another phase

---

## Phase 9: Post-Acceptance Publication Cycle

**Gate**: Execute only after Review ChatGPT records `Accepted / Frozen` for the unchanged ALE-344 diff.

- [x] T084 Re-read latest Owner/Review comments and prove the accepted functional diff, evidence, and checksums are unchanged apart from the required test-environment documentation
- [ ] T085 Create one scoped commit and push `agent/mk-006c-camera-roster`
- [ ] T086 Open a PR to `main`; verify base/head/SHA, complete files/binaries, conflicts, checks, and review
- [ ] T087 Perform an ordinary merge without squash only when checks/review permit; do not delete the feature branch unless directed
- [ ] T088 Switch to `main`, pull `--ff-only`, confirm local `main` equals `origin/main`, PR is merged, and status is clean
- [ ] T089 Update ALE-344 with PR URL, feature commit, merge SHA, checks, evidence summary, clean status, and no next-phase work

## Dependencies and Execution Order

```text
context/spec/plan
  → red control contracts
  → US1 camera/input implementation + regressions
  → Owner manual control acceptance (hard stop)
  → US2 locomotion quality
  → US3 roster/select
  → US4 authoritative profiles
  → US5 local storage + physical evidence
  → docs/checks/analyze/review
  → Accepted/Frozen publication only
```

- T007–T013 precede runtime controls.
- T025/T027 automated PASS precedes T028–T030 playtest.
- T031 explicitly blocks T032–T083.
- T043–T052 may reuse only the accepted source; a new heavy binary stops for Owner storage direction.
- T056–T061 cannot trust client profile values or weaken authority/reconciliation.
- T072 must attempt physical Windows before VM fallback.
- T075 and T084 were released by the 2026-08-02 Owner `Accepted with test-environment rule` verdict. T085–T089 are publication operations whose exact PR/commit/merge results are recorded in ALE-344.

## Parallel Opportunities

- T003/T004, T008–T013, T032/T033, T038–T042, T053–T055, T063–T065, and T076–T078 touch independent files and may run in parallel only after their preceding gate.
- This task is executed by one agent; `[P]` denotes file/dependency independence, not authorization to skip the hard Owner gate.

## Scope Guard

Do not add a fifth fighter, protected/extracted content, new heavy `.blend`/GLB/texture/video/evidence binary, LFS/cloud storage, paid/credentialed service, production arena, final specials/projectiles/Energy/combo/advanced-defense system, full VFX/audio/gore/finisher package, database/account/team mode, Railway/Cloudflare/deployment, dependency/framework migration, unrelated refactor, commit, push, PR, merge, or next phase before the applicable explicit gate.
