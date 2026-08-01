# Tasks: First Roster-Quality Fighter

**Input**: Design documents from `specs/006-roster-quality-fighter/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/roster-fighter-contract.md`, `quickstart.md`

**Tests**: ALE-342 explicitly requires automated asset/runtime/regression checks and real cross-platform evidence, so test tasks precede their corresponding implementation tasks.

**Organization**: Tasks are grouped by the four P1 user stories in `spec.md`. Publication is deliberately absent; the implementation handoff stops at review.

## Phase 1: Setup

**Purpose**: Establish the frozen scope and isolated feature workspace.

- [x] T001 Confirm merged MK-006A `main`, create `agent/mk-006b-roster-fighter`, and record the exact start SHA in `specs/006-roster-quality-fighter/test-report.md`
- [x] T002 [P] Create the complete Full SpecKit/design-document set in `specs/006-roster-quality-fighter/`
- [x] T003 [P] Add MK-006B documentation paths to repository formatting/link coverage in `package.json`

---

## Phase 2: Foundational Decisions and Gates

**Purpose**: Freeze identity, authority, rights, budgets, and build safety before content/runtime work.

**⚠️ CRITICAL**: No fighter source or runtime integration begins until these gates are explicit.

- [x] T004 Freeze the Kestrel Vale identity, orthographic proportions, silhouette language, palette/value rules, and originality comparison in `specs/006-roster-quality-fighter/fighter-concept.md`
- [x] T005 [P] Freeze model/material/rig/retarget/deformation rules in `specs/006-roster-quality-fighter/modeling-and-materials.md`
- [x] T006 [P] Freeze 17 clip semantics, timings, markers, priorities, transitions, and root-drift limits in `specs/006-roster-quality-fighter/animation-map.md`
- [x] T007 [P] Freeze geometry/rig/texture/runtime/storage hard caps, LOD triggers, and regular-Git stop policy in `specs/006-roster-quality-fighter/budgets.md`
- [x] T008 Record the independent MK-006B offline Blender workflow and preserved server-authority boundary in `docs/decisions/ADR-0007-first-roster-fighter-presentation-pipeline.md`

**Checkpoint**: Originality, authority, asset contract, budget, binary, and tool-safety gates are reviewable.

---

## Phase 3: User Story 1 — Review an Original Roster Identity (Priority: P1) 🎯 MVP

**Goal**: Provide one coherent original identity whose silhouette, construction, and two mirror variants can be reviewed independently of runtime polish.

**Independent Test**: Review `fighter-concept.md` plus the generated concept/turnaround sheet at match-camera scale and in grayscale; confirm material difference from MK-006A and protected roster shorthand.

### Tests for User Story 1

- [x] T009 [P] [US1] Add deterministic concept/render inventory assertions to `tools/assets/validate-roster-fighter-assets.mjs`
- [x] T010 [P] [US1] Add manifest identity, palette value separation, and non-color marker contract tests to `apps/web/tests/fighter-definition.test.ts`

### Implementation for User Story 1

- [x] T011 [US1] Implement the original orthographic proportions, asymmetric costume modules, exposed face, articulated hands, and footwear in `tools/blender/roster_fighter_pipeline.py`
- [x] T012 [US1] Generate and visually inspect `assets/fighters/kestrel-vale/renders/concept-sheet.png` and `assets/fighters/kestrel-vale/renders/turnaround.png`
- [x] T013 [US1] Implement one-GLB amber/cyan palette definitions and solid-chevron/double-bars marker metadata in `apps/web/public/assets/fighters/kestrel-vale/manifest.json`

**Checkpoint**: The fighter identity is independently distinguishable, original, and mirror-readable before gameplay integration.

---

## Phase 4: User Story 2 — Inspect Roster-Quality Model, Rig, and Motion (Priority: P1)

**Goal**: Build and independently validate a materially improved browser-budget source model, rig, deformation, PBR material set, and authored 17-clip motion inventory.

**Independent Test**: Run the bounded build and independent reopen validator, inspect source/GLB facts plus wireframe/deformation/animation sheets, and obtain zero hard finding.

### Tests for User Story 2

- [x] T014 [P] [US2] Implement strict GLB/manifest/provenance/binary/geometry/rig/clip/root-drift validation in `tools/assets/validate-roster-fighter-assets.mjs`
- [x] T015 [P] [US2] Implement independent retained-source scene/deformation/export comparison in `tools/blender/validate_roster_fighter.py`
- [x] T016 [P] [US2] Add package-script regression coverage for both frozen MK-006A and new MK-006B asset validation in `package.json`

### Implementation for User Story 2

- [x] T017 [US2] Implement allowlisted build entrypoint and repository-root safety checks in `tools/blender/build_roster_fighter.py` and `tools/blender/build-roster-fighter.sh`
- [x] T018 [US2] Complete topology, original 1024² PBR atlases, 48-bone-cap semantic rig, normalized four-influence skinning, and all 17 refined actions in `tools/blender/roster_fighter_pipeline.py`
- [x] T019 [US2] Generate the retained source, textures, self-contained GLB, manifest, report, and provenance under `assets/fighters/kestrel-vale/` and `apps/web/public/assets/fighters/kestrel-vale/`
- [x] T020 [US2] Generate and visually inspect wireframe, joint-deformation, attack, locomotion, and terminal-pose evidence under `assets/fighters/kestrel-vale/renders/`
- [x] T021 [US2] Record measured topology/material/skin/deformation/LOD results in `specs/006-roster-quality-fighter/modeling-and-materials.md`
- [x] T022 [US2] Record exact generated clip inventory, timing/marker/root-drift/transition review in `specs/006-roster-quality-fighter/animation-map.md`

**Checkpoint**: Source and export pass independent machine checks and visual model/deformation/motion review.

---

## Phase 5: User Story 3 — Play an Authoritative Match with Production Presentation (Priority: P1)

**Goal**: Replace the prototype at runtime, preserve one-load/two-instance/fallback behavior, and add scoped palette/state/effect/camera/result presentation without gameplay authority.

**Independent Test**: Run deterministic browser tests and two clients through every state, duplicate event, camera-off, result/reset, reconnect, disposal, and forced-fallback path while comparing unchanged server outcomes.

### Tests for User Story 3

- [x] T023 [P] [US3] Add strict schema, unsafe-path, animation inventory, and roster manifest tests in `apps/web/tests/fighter-definition.test.ts`
- [x] T024 [P] [US3] Add one-load/two-instance, material isolation, palette, fallback, and late-disposal tests in `apps/web/tests/fighter-asset-loader.test.ts`
- [x] T025 [P] [US3] Add directional hit, priority, transition, hit-stop, victory, defeat, and reset selection tests in `apps/web/tests/fighter-animation-controller.test.ts`
- [x] T026 [P] [US3] Add cue deduplication, effect lifetime, camera cap/decay/off, marker, and audio-hook tests in `apps/web/tests/fighter-presentation.test.ts`
- [x] T027 [P] [US3] Add local/remote authoritative event/result regression assertions in `apps/web/tests/replica.test.ts` and prove no protocol/server change through the package-boundary/full integration suite

### Implementation for User Story 3

- [x] T028 [US3] Evolve the strict reusable roster manifest/parser and animation/presentation types in `apps/web/src/game/fighter-definition.ts`
- [x] T029 [US3] Integrate the new GLB with cloned skin/cloth/metal/accent materials, independent marker state, caching, fallback, and safe disposal in `apps/web/src/game/fighter-asset-loader.ts`
- [x] T030 [US3] Implement authoritative-to-17-semantic mapping, directional reactions, visual animation hold, and terminal outcomes in `apps/web/src/game/fighter-animation-controller.ts` and `apps/web/src/net/replica/client-replica.ts`
- [x] T031 [US3] Implement compact neutral hit sparks, distinct block cue, future-audio IDs, variant markers, and bounded disableable camera shake in `apps/web/src/game/fighter-presentation.ts`
- [x] T032 [US3] Wire per-instance presentation, exact-once cues, result/reset cleanup, renderer facts, and fallback telemetry into `apps/web/src/game/primitive-scene.ts` and `packages/observability/src/evidence.ts`
- [x] T033 [US3] Add the accessible camera-shake preference without changing gameplay controls or network flow in `apps/web/src/app/App.tsx` and `apps/web/src/styles.css`

**Checkpoint**: Two local instances present the complete roster fighter and scoped feedback while every authoritative server regression remains unchanged.

---

## Phase 6: User Story 4 — Verify Cross-Platform Quality and Budgets (Priority: P1)

**Goal**: Produce safe, exact-artifact Mac/WebGPU and Windows/WebGL2 evidence for visual quality, state coverage, authority consistency, and budgets.

**Independent Test**: Execute isolated two-client evidence with the physical laptop or documented VM fallback; validate the resulting JSON/screenshots/checksums and compare platform outcomes.

### Tests for User Story 4

- [x] T034 [P] [US4] Extend the evidence schema/validator for identity, 17 states, palettes, effects, camera-off, exact asset SHA, timings, and platform route in `packages/observability/src/evidence.ts`, `tests/evidence/evidence.schema.json`, and `tools/assets/validate-roster-fighter-assets.mjs`
- [x] T035 [P] [US4] Extend the isolated two-client scenario and screenshot inventory in `tests/evidence/run-two-client.cjs`

### Implementation for User Story 4

- [x] T036 [US4] Attempt the physical Windows laptop and record only the safe availability outcome in `specs/006-roster-quality-fighter/test-report.md`
- [x] T037 [US4] Run and retain Mac Chrome/WebGPU fighter/state/effect/fallback evidence under `assets/fighters/kestrel-vale/evidence/` and `tests/evidence/mk006b-2026-08-01.json`
- [x] T038 [US4] Run and retain physical Windows Edge/WebGL2 evidence or the documented independent VM fallback under `assets/fighters/kestrel-vale/evidence/` and `tests/evidence/mk006b-2026-08-01.json`
- [x] T039 [US4] Compare exact authoritative events/resources/results, FPS/load facts, palettes, transitions, camera-off, renderer errors, and visual findings in `specs/006-roster-quality-fighter/test-report.md`
- [x] T040 [US4] Rebuild provenance coverage and record measured per-file/diff/cumulative binary facts and the final LFS/LOD decisions in `assets/fighters/kestrel-vale/provenance.json`, `specs/006-roster-quality-fighter/provenance.md`, and `specs/006-roster-quality-fighter/budgets.md`

**Checkpoint**: Exact-artifact evidence passes both required graphics paths and all hard budget/rights/authority gates.

---

## Phase 7: Polish and Review Handoff

**Purpose**: Close traceability, regressions, documentation, and scope without publication.

- [x] T041 [P] Update living GDD/architecture/context navigation for the roster asset and presentation-only boundary in `docs/game-design-document.md`, `docs/architecture.md`, and `docs/context-map.md`
- [x] T042 [P] Record the implementation milestone and exact validation/evidence outcome in `docs/implementation-log.md`
- [x] T043 Map every ALE-342 requirement and changed file to implementation/test/evidence in `specs/006-roster-quality-fighter/traceability.md`
- [x] T044 Record only current measured limitations and explicit deferred scope in `specs/006-roster-quality-fighter/known-limitations.md`
- [x] T045 Run Blender build/reopen, asset validators, format, lint, strict typecheck, tests, production build, dependency, secret, local-link, JSON, binary/LFS, `git diff --check`, and full scope-diff checks from `specs/006-roster-quality-fighter/quickstart.md`
- [x] T046 Re-read ALE-342 for late Owner comments, post the required safe review report, move the issue to the correct review state, and stop with cleanly reported uncommitted work in `specs/006-roster-quality-fighter/test-report.md`

---

## Dependencies and Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Begins immediately from merged MK-006A `main`.
- **Foundational (Phase 2)**: Depends on Setup and blocks content/runtime implementation.
- **US1 (Phase 3)**: Depends on identity/budget decisions; produces the independently reviewable art target.
- **US2 (Phase 4)**: Depends on US1 concept and the shared asset contract; produces the exact source/export.
- **US3 (Phase 5)**: Tests can begin from the contract; integration depends on the US2 manifest/GLB.
- **US4 (Phase 6)**: Evidence automation can begin earlier, but actual runs depend on US2+US3 and all local checks.
- **Polish (Phase 7)**: Depends on every desired user story and exact-artifact evidence.

### User Story Dependencies

```text
Foundational → US1 identity → US2 asset ─┐
                    contract → US3 runtime ├→ US4 evidence → Review handoff
                                        ┘
```

- **US1** is independently reviewable as a concept/silhouette package.
- **US2** consumes US1 but is independently testable through Blender/source/export evidence.
- **US3** consumes the manifest/GLB but is independently testable with mocked containers/events and capsule fallback.
- **US4** integrates the exact US2 asset and US3 runtime on two independent graphics paths.

### Parallel Opportunities

- T002/T003, T005–T007, and each story's test files can progress in parallel because they touch different files.
- T014–T016 can be written while asset implementation is incomplete and must initially fail on the absent MK-006B package.
- T023–T027 can be written from the frozen contract before runtime implementation.
- T034/T035 can evolve evidence contracts while runtime integration completes.
- T041/T042 can proceed after the relevant facts stabilize; T043–T046 remain final sequential gates.

## Parallel Examples

### User Story 2

```text
Task T014: Implement independent Node asset-package validation.
Task T015: Implement Blender source reopen/deformation validation.
Task T016: Add package command and old/new validator regression coverage.
```

### User Story 3

```text
Task T023: Test the strict roster manifest contract.
Task T024: Test source caching, independent instances, palette isolation, and fallback.
Task T025: Test animation/state/outcome selection.
Task T026: Test effects, camera bounds/off, marker, and hooks.
Task T027: Test unchanged local/remote authority outcomes.
```

## Implementation Strategy

### First independently reviewable increment

1. Complete setup and frozen decisions.
2. Complete US1 concept/originality evidence.
3. Stop briefly for internal silhouette/value/IP review before final source generation.

### Incremental delivery

1. US1 freezes the art target.
2. US2 proves source/rig/animation/export quality within browser and Git budgets.
3. US3 proves the asset and compact presentation against unchanged authority.
4. US4 proves the exact artifact cross-platform.
5. Polish closes traceability and stops at `Ready for Review`.

### Stop conditions

- Stop for Owner direction before commit if a retained file exceeds 10 MiB or the MK-006B binary diff exceeds 20 MiB.
- Stop as `Needs Fix` for any unresolved model/deformation/animation/runtime/platform/authority finding.
- Stop as `Blocked` if neither physical Windows nor an independent Windows WebGL2 fallback is available.
- Do not commit, push, open/merge a PR, deploy, or start another fighter before unchanged-diff Accepted / Frozen review.

## Notes

- Every `[P]` task modifies independent files at that stage; this execution uses one agent and preserves dependency order.
- Tests explicitly requested by ALE-342 are written before their target implementation where practical.
- T001 and T002 are already completed by Full SpecKit setup; all task checkboxes are updated as work proceeds.
