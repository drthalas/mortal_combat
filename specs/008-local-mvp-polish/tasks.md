# Tasks: Production Arena and Local MVP Polish

**Input**: `specs/008-local-mvp-polish/` design package and Linear ALE-347 / MK-006D

**Prerequisites**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/`

**Tests**: Required by ALE-347. Red tests precede each implementation group.

## Phase 1: Setup and frozen boundaries

- [x] T001 Read `AGENTS.md`, context map, workflow, living GDD/architecture/ADRs, and accepted MK-005–MK-006C artifacts
- [x] T002 Verify clean current `main` at `b1f0e6ad3c0ddb5adb761c093a1c79e45ed3e573` and create `agent/mk-006d-local-mvp-polish`
- [x] T003 Read ALE-347 Description and all available Owner comments; move issue to In Progress
- [x] T004 Run Full SpecKit specify → clarify → plan and create the complete MK-006D design package under `specs/008-local-mvp-polish/`
- [x] T005 Add the new feature Markdown glob and scoped asset/evidence scripts to `package.json` without dependency or lockfile drift
- [x] T006 [P] Freeze strict arena, presentation, audio, provenance, local-storage, and evidence contracts in tracked JSON/schema files

---

## Phase 2: Foundational authoritative presentation contracts

**Purpose**: One exact-once read-only event/phase identity boundary shared by arena/VFX/audio/UI/animation.

- [x] T007 [P] Add failing strict manifest/provenance/budget/no-secret/no-private-path tests in `tests/contract/mvp-assets.test.ts`
- [x] T008 [P] Add failing authoritative event/phase identity, ordering, reconnect, rematch, and duplicate suppression tests in `apps/web/tests/presentation-event-map.test.ts`
- [x] T009 [P] Extend failing evidence type/schema tests for MK-006D in `packages/observability/src/evidence.ts` and `tests/contract/evidence-schema.test.ts`
- [x] T010 Implement strict text validators and stable presentation identities in `apps/web/src/game/presentation-definition.ts` and `apps/web/src/game/presentation-event-map.ts`
- [x] T011 Route authoritative frame/event facts through `apps/web/src/net/replica/client-replica.ts`, `apps/web/src/game/primitive-scene.ts`, and `apps/web/src/app/App.tsx` without protocol or authority changes
- [x] T012 Make T007–T009 pass and prove repeated/out-of-order/reconnect snapshots emit every presentation identity at most once

**Checkpoint**: Presentation consumers can depend on one authoritative identity stream; no gameplay state is writable from presentation.

---

## Phase 3: User Story 1 — Cohesive Original Arena (Priority: P1) 🎯

**Goal**: Deliver one readable original Broken Meridian stage with exact authoritative bounds and coherent fallback.

**Independent Test**: Validate manifest/provenance, sample edges/corners/spawns, load normal/fallback scenes, traverse the footprint, and inspect readability on both graphics paths.

### Tests for User Story 1

- [x] T013 [P] [US1] Add failing arena schema, exact-bounds, spawn, camera-safe, non-authoritative decoration, budget, and fallback tests in `apps/web/tests/arena-definition.test.ts`
- [x] T014 [P] [US1] Add failing builder inventory/disposal/readiness/telemetry/fallback tests in `apps/web/tests/arena-builder.test.ts`
- [x] T015 [P] [US1] Add boundary agreement and no-decorative-collision regressions in `tests/integration/combat-match.test.ts` and `tests/contract/mvp-assets.test.ts`

### Implementation for User Story 1

- [x] T016 [US1] Add `apps/web/public/assets/arena/broken-meridian/manifest.json` and `assets/arena/broken-meridian/provenance.json`
- [x] T017 [US1] Implement strict arena validation against `packages/game-config` in `apps/web/src/game/arena-definition.ts`
- [x] T018 [US1] Implement disposable procedural floor, boundary, landmarks, environment, lighting, materials, degradation, and fallback in `apps/web/src/game/arena-builder.ts`
- [x] T019 [US1] Replace inline prototype arena construction and expose readiness/resource telemetry in `apps/web/src/game/primitive-scene.ts`
- [x] T020 [US1] Make T013–T015 pass and record measured arena inventory against `specs/008-local-mvp-polish/budgets.md`

**Checkpoint**: Arena is independently loadable/playable with exact bounds and no hidden gameplay behavior.

---

## Phase 4: User Story 2 — Authoritative VFX and Original Audio (Priority: P1)

**Goal**: Make all required impacts/phases readable and audible exactly once with bounded original content and safe silence fallback.

**Independent Test**: Replay each authoritative role and duplicates with normal/reduced/muted/locked/failed presentation and verify unchanged outcomes.

### Tests for User Story 2

- [x] T021 [P] [US2] Extend failing light/heavy/block/Guard-break/KO/accent/lifetime/concurrency/shake/hit-stop tests in `apps/web/tests/fighter-presentation.test.ts`
- [x] T022 [P] [US2] Add failing audio manifest/recipe/canonical-PCM/checksum/budget tests in `apps/web/tests/audio-definition.test.ts`
- [x] T023 [P] [US2] Add failing AudioEngine unlock/suspend/mute/volume/voice/dedupe/fallback/disposal tests in `apps/web/tests/audio-engine.test.ts`
- [x] T024 [P] [US2] Add failing full authoritative VFX/audio fan-out and duplicate snapshot/reconnect/rematch tests in `apps/web/tests/presentation-event-map.test.ts`

### Implementation for User Story 2

- [x] T025 [US2] Add strict presentation/audio manifests and original provenance in `apps/web/public/assets/presentation/mk006d-presentation.json`, `apps/web/public/assets/audio/mk006d-audio.json`, and `assets/audio/mk006d-provenance.json`
- [x] T026 [US2] Implement validated audio definitions and deterministic canonical PCM synthesis in `apps/web/src/audio/audio-definition.ts` and `apps/web/src/audio/audio-synthesis.ts`
- [x] T027 [US2] Implement browser unlock, settings buses, bounded voices, ambient loop, exact-once playback, and silence fallback in `apps/web/src/audio/audio-engine.ts`
- [x] T028 [US2] Extend `FighterPresentationSystem` with data-driven distinct cues, roster accents, pooling, bounded degradation, and central identities in `apps/web/src/game/fighter-presentation.ts`
- [x] T029 [US2] Integrate combat/result/phase audio and rate-limited authoritative footsteps through `apps/web/src/game/primitive-scene.ts` and `apps/web/src/app/App.tsx`
- [x] T030 [US2] Make T021–T024 pass and prove VFX/audio do not mutate protocol, config, simulation, resources, or result

**Checkpoint**: Every required cue has provenance, bounds, fallback, and exact-once authoritative evidence.

---

## Phase 5: User Story 3 — Fighting-Game Flow and UI Polish (Priority: P1)

**Goal**: Present selection through return as one readable fighting-game flow, including real loading/readiness and audio settings.

**Independent Test**: Traverse all client lifecycle states, settings, fallback, disconnect/reconnect, result, rematch, and return while network processing continues.

### Tests for User Story 3

- [x] T031 [P] [US3] Add failing loading/ready/fallback/failure and non-blocking-network state tests in `apps/web/tests/app-flow.test.tsx`
- [x] T032 [P] [US3] Add failing HUD/result/reconnect/action hierarchy and terminal-pose visibility tests in `apps/web/tests/app-flow.test.tsx`
- [x] T033 [P] [US3] Add failing master/music/SFX/mute parsing/clamping/persistence and current sensitivity/shake regression tests in `apps/web/tests/presentation-settings.test.ts`

### Implementation for User Story 3

- [x] T034 [US3] Implement scene readiness/load/fallback state and retain authoritative network processing in `apps/web/src/app/App.tsx`
- [x] T035 [US3] Add bounded audio settings and user-gesture unlock integration in `apps/web/src/app/App.tsx`
- [x] T036 [US3] Refine select/intro/countdown/HUD/connection/result/rematch/return hierarchy and move prototype telemetry behind development/details UI in `apps/web/src/app/App.tsx` and `apps/web/src/styles.css`
- [x] T037 [US3] Make T031–T033 pass, retain stable automation selectors, and verify keyboard/pointer actions throughout the lifecycle

**Checkpoint**: UI flow is independently understandable and recoverable without obscuring authoritative state or terminal poses.

---

## Phase 6: User Story 4 — Animation Transition Quality (Priority: P1)

**Goal**: Improve locomotion/combat/terminal transitions without restarting stable loops or moving authoritative anchors.

**Independent Test**: Exercise starts/stops/reversals/strafes/turns/interruptions/repeated events/KO/result/reset/reconciliation/rematch at gameplay distance.

### Tests for User Story 4

- [x] T038 [P] [US4] Add failing explicit priority/interruption/eased-blend/terminal-hold/stable-loop tests in `apps/web/tests/fighter-animation-controller.test.ts`
- [x] T039 [P] [US4] Add failing KO→result, repeated one-shot, reset/rematch, and root-independence scene/replica regressions in `apps/web/tests/fighter-animation-controller.test.ts` and `apps/web/tests/replica.test.ts`

### Implementation for User Story 4

- [x] T040 [US4] Implement transition policy, eased blending, terminal readability, and stable-loop behavior in `apps/web/src/game/fighter-animation-controller.ts`
- [x] T041 [US4] Integrate authoritative identity/terminal rules without anchor displacement in `apps/web/src/game/primitive-scene.ts`
- [x] T042 [US4] Make T038/T039 and every prior MK-005/MK-006A/B/C animation, controls, prediction, reconciliation, and presentation regression pass

**Checkpoint**: Animation quality improves while gameplay anchors and result timing remain authoritative.

---

## Phase 7: User Story 5 — Complete Physical Local MVP Evidence (Priority: P1)

**Goal**: Prove the exact four-fighter full match on direct physical MacBook and Windows clients and obtain Owner verdict.

**Independent Test**: Host exact build on Mac Mini, connect both physical devices, complete required matrix, measure performance/agreement, audit assets, and record the verdict.

### Tests and tooling for User Story 5

- [x] T043 [P] [US5] Extend strict MK-006D observability types and `tests/evidence/evidence.schema.json` for arena/VFX/audio/settings/performance/physical-route/Owner verdict
- [x] T044 [P] [US5] Extend `tests/evidence/run-two-client.cjs` without hardcoded Kestrel/MK-006C assumptions and add direct physical MacBook + Windows capture inputs
- [x] T045 [P] [US5] Add zero-new-binary/dependency/lockfile/deployment/protected-content/extra-roster scope gates in `tests/contract/package-boundaries.test.ts`
- [x] T046 [P] [US5] Add safe local MVP asset manifest/validator with zero new heavy entries while preserving the frozen MK-006C verifier in `assets/local/mk006d-local-assets.json` and `tools/assets/validate-mvp-assets.mjs`

### Execution for User Story 5

- [x] T047 [US5] Make T043–T046 pass and verify existing primary/backup Kestrel coverage without printing roots or weakening MK-006C guarantees
- [x] T048 [US5] Start exact LAN server/client on isolated `0.0.0.0` ports with explicit localhost/LAN origin allowlist and verify health/build/config/manifest checksums
- [x] T049 [US5] Run Mac Mini automated WebGPU/WebGL2 smoke, arena/fallback, full two-client lifecycle, event/resource/result agreement, performance, audio unlock, and settings capture
- [x] T050 [US5] Run direct physical MacBook Chrome test for all required controls, visual/audio/animation quality, all four fighters/palettes, mirror, full match/rematch/reconnect/return/fallback, and performance
- [x] T051 [US5] Run direct physical Windows Edge/Chrome test for the same complete matrix and performance; VM/remote desktop remains diagnostic only
- [x] T052 [US5] Record exact safe evidence in `tests/evidence/mk006d-2026-08-02.json` and complete `specs/008-local-mvp-polish/test-report.md`
- [x] T053 [US5] Obtain and record explicit Owner local MVP verdict; classify unavailable physical route as Blocked and any acceptance failure as Needs Fix

---

## Phase 8: Living Documentation, Full Gates, and Review Stop

- [x] T054 [P] Update actual accepted arena/presentation/audio/flow behavior in `docs/game-design-document.md` and living product spec/traceability under `specs/001-product-vision-gdd/`
- [x] T055 [P] Update actual client presentation/storage/evidence boundaries in `docs/architecture.md` and add the durable MK-006D decision under `docs/decisions/`
- [x] T056 [P] Update navigation and milestone facts in `docs/context-map.md` and `docs/implementation-log.md`
- [x] T057 Complete every FR/SC/file/test/evidence mapping in `specs/008-local-mvp-polish/traceability.md` and actual limitations in `known-limitations.md`
- [x] T058 Run Prettier, ESLint, strict TypeScript, all Vitest suites, all builds, audit, installed-license metadata, JSON/local links, asset/provenance/storage/security/secret/binary/scope checks, and `git diff --check`
- [x] T059 Run read-only SpecKit consistency analysis over `spec.md`, `plan.md`, and `tasks.md`; resolve only scoped inconsistencies
- [x] T060 Inspect full `main...HEAD` diff and untracked files for exactly MK-006D code/tests/text manifests/evidence/docs and zero dependency/lockfile/deployment/heavy-binary/unrelated drift
- [x] T061 Update ALE-347 with exact report and stop at `Ready for Review`, `Needs Fix`, or `Blocked`; do not publish or start another phase

---

## Phase 9: Post-Acceptance Publication Cycle

**Gate**: Execute only after both Owner and Review ChatGPT accept the unchanged MK-006D diff.

- [x] T062 Re-read latest ALE-347 acceptance comments and prove the reviewed functional diff/checks/evidence are unchanged except for required acceptance/carry-over documentation
- [ ] T063 Create one scoped commit and push `agent/mk-006d-local-mvp-polish`
- [ ] T064 Open a PR to `main`; verify base/head/SHA, full diff, binaries, conflicts, checks, and review
- [ ] T065 Perform an ordinary merge without squash only if all gates permit; do not delete the feature branch unless directed
- [ ] T066 Switch to `main`, pull `--ff-only`, prove local `main` equals `origin/main`, PR is merged, and status is clean
- [ ] T067 Update ALE-347 with PR URL, feature SHA, merge SHA, checks, evidence, status, and no next-phase work

## Owner audio remediation gate (2026-08-02)

- [x] T068 Read the Owner `mechanics accepted, audio Needs Fix` comment and freeze audio-only scope
- [x] T069 Remove the noise-mixed infinite ambient loop and declare explicit silence without an active source
- [x] T070 Add owned source/gain/listener teardown plus start/pause/resume/stop/dispose/active/duplicate telemetry
- [x] T071 Wire lobby, disconnect, scene/App unmount, visibility, `pagehide`, and `beforeunload` lifecycle paths
- [x] T072 Add focused audio definition/engine/page-lifecycle tests and update ADR/GDD/architecture/SpecKit/log
- [x] T073 Rebuild the stable LAN preview and obtain direct MacBook Chrome + Windows Edge/Chrome Owner audio acceptance

## Dependencies and Execution Order

```text
Full SpecKit
  → central presentation contracts/tests
  → US1 arena
  → US2 VFX/audio
  → US3 UI flow
  → US4 transition polish
  → US5 automated + both physical-device evidence + Owner verdict
  → living docs/full checks/review stop
  → publication only after double acceptance
```

- T007–T012 block presentation consumers.
- Each story's red tests precede implementation.
- T050 and T051 are both mandatory before `Ready for Review`; Mac Mini/Screen Sharing/VM cannot substitute.
- T053 is a hard qualitative acceptance gate.
- T063–T067 are authorized only by the final Owner acceptance comment and execute as the publication
  cycle after the final scope/check gate.

## Parallel Opportunities

Tasks marked `[P]` touch independent files and may be performed in parallel after their preceding gate. This execution remains single-agent; `[P]` describes dependency safety, not authorization to delegate or skip a gate.

## Scope Guard

Do not add a fighter, unique production fighter model, special/projectile/Energy/combo/advanced defense system, gameplay arena hazard/elevation, protected content, downloaded/paid/credentialed asset, new dependency, regular-Git binary, LFS/cloud storage, database/account/team mode, Railway/Cloudflare/deployment, protocol/authority rewrite, unrelated refactor, or publication before the explicit acceptance gate.
