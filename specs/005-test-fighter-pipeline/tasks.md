# Tasks: Original Test Fighter Art Pipeline

**Input**: `spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/fighter-asset.md`, `visual-direction.md`, `asset-pipeline.md`, `budgets.md`, `provenance.md`, accepted architecture/ADRs, and merged MK-004/MK-005 artifacts

**Tests**: Mandatory. Asset/schema/runtime tests must fail for the intended missing behavior before corresponding binaries or implementation are retained. Existing MK-005 authority tests may not be weakened.

## Phase 1: Setup, Context, and Safety Baseline

- [x] T001 Confirm clean current `main`, create `agent/mk-006a-art-pipeline`, record base SHA, and move ALE-340 to `In Codex`
- [x] T002 Read `AGENTS.md`, context map, GDD, Technical Architecture, ADRs, development workflow, and every MK-004/MK-005 SpecKit artifact
- [x] T003 Read ALE-340 Description/comments, verify no additional Owner comment exists, and create the Full SpecKit feature context in `.specify/feature.json`
- [x] T004 [P] Produce the specification/clarification checklist in `specs/005-test-fighter-pipeline/spec.md` and `checklists/requirements.md`
- [x] T005 [P] Produce plan/research/design artifacts in `specs/005-test-fighter-pipeline/` including visual direction, source comparison, safety boundary, budgets, provenance, data model, contract, quickstart, report shells, and traceability
- [x] T006 Verify no installed Blender/trusted Blender MCP/Git LFS exists; download only official Blender 4.5.12 LTS to a temporary path, verify the official SHA-256, mount read-only, and prove background execution
- [x] T007 Run and record the pre-change web production-build baseline in `specs/005-test-fighter-pipeline/test-report.md`

## Phase 2: Foundational Asset Contracts and Red Tests

**Purpose**: Freeze binary/provenance/manifest/GLB/runtime boundaries before generating or integrating an asset.

- [x] T008 Add MK-006A docs/assets/tool paths to format/ignore/binary policies in `package.json`, `.gitignore`, and `.gitattributes` without changing dependencies or `pnpm-lock.yaml`
- [x] T009 [P] Add failing manifest/provenance/report/checksum/binary-cap tests in `tests/contract/fighter-asset.test.ts`
- [x] T010 [P] Add failing GLB header/chunk/external-resource/node/mesh/material/texture/skin/bone/animation/bounds tests in `tests/contract/fighter-asset.test.ts`
- [x] T011 [P] Add failing semantic state priority, facing-basis locomotion, event deduplication, non-loop override, and root-motion exclusion tests in `apps/web/tests/fighter-animation-controller.test.ts`
- [x] T012 [P] Add failing singleton-load, independent-instance, late-disposal, missing-inventory, and capsule-fallback tests in `apps/web/tests/fighter-asset-loader.test.ts`
- [x] T013 [P] Extend `tests/contract/package-boundaries.test.ts` to allow only declared MK-006A binary paths and reject protected/unknown/excess/LFS-pointer assets, server art dependencies, new runtime packages, Railway, and roster expansion
- [x] T014 Implement strict independent manifest/provenance/report/GLB validation in `tools/assets/validate-fighter-assets.mjs` and make T009/T010 fail only because generated assets are not yet present

## Phase 3: User Story 1 - Direction, Source, Provenance, and Storage (P1)

**Goal**: Make the visual/source/legal/tool/binary decision auditable before asset construction.

**Independent Test**: Review the complete direction/source/safety/budget/provenance pack and validate the initial manifest schemas without running the game.

- [x] T015 [US1] Add machine provenance seed and schema-complete authored/tool entries in `assets/fighters/prototype-vanguard/provenance.json`
- [x] T016 [US1] Add the runtime manifest seed with exact stable IDs, coordinate policy, clip map, variants, fallback, paths, and budget contract in `apps/web/public/assets/fighters/prototype-vanguard/manifest.json`
- [x] T017 [US1] Add documented, bounded Blender wrapper/setup instructions in `tools/blender/README.md` and `tools/blender/build-test-fighter.sh`
- [x] T018 [US1] Run schema, safe-path, license/provenance, secret, LFS-pointer, binary-policy, and source-option/direction completeness checks

## Phase 4: User Story 2 - Reproducible Original Fighter (P1)

**Goal**: Generate, validate, and retain one original optimized humanoid source/rig/animation/GLB package.

**Independent Test**: A pinned headless Blender run produces the complete allowlisted asset set and both Blender and independent GLB validators pass every hard budget.

### Blender and validation tests

- [x] T019 [P] [US2] Implement deterministic texture/scene/mesh/UV/material helpers and their internal assertions in `tools/blender/fighter_pipeline.py`
- [x] T020 [P] [US2] Implement stable armature/hierarchy/weight and required-action builders with root-drift/timing assertions in `tools/blender/fighter_pipeline.py`
- [x] T021 [P] [US2] Implement evaluated geometry/material/path/rig/weight/animation/budget validation and machine report output in `tools/blender/validate_test_fighter.py`

### Fighter construction and export

- [x] T022 [US2] Author the original `prototype-vanguard` normalized skinned mesh, four PBR regions, and three 512×512 original texture maps through `tools/blender/build_test_fighter.py` and `fighter_pipeline.py`
- [x] T023 [US2] Author the `PV_` humanoid rig, clean normalized weights, and deformation-pose action in the same versioned Blender source pipeline
- [x] T024 [US2] Author all required in-place idle/locomotion/turn/light/heavy/block/blocked-hit/hit/KO/reset actions with stable names, loop metadata, timings, and markers
- [x] T025 [US2] Generate and validate `assets/fighters/prototype-vanguard/source/prototype-vanguard.blend`, three source textures, `renders/turnaround.png`, `renders/deformation-sheet.png`, and `reports/validation-report.json`
- [x] T026 [US2] Export one embedded-resource `apps/web/public/assets/fighters/prototype-vanguard/prototype-vanguard.glb`, update manifest/provenance sizes/checksums/actuals, and pass independent GLB validation
- [x] T027 [US2] Re-run the clean background pipeline and compare semantic report/manifest/export facts; document any non-bitwise Blender serialization difference without weakening semantic validation

## Phase 5: User Story 3 - Babylon MK-005 Integration (P1)

**Goal**: Replace capsules with one cached asset and independent animated fighter instances driven only by existing MK-005 presentation state.

**Independent Test**: Unit/browser tests and a local two-client smoke cover load, two instances, locomotion and combat cues, repeated events, cleanup, and forced fallback while authoritative tests remain identical.

- [x] T028 [US3] Implement strict data-driven definition/manifest mapping in `apps/web/src/game/fighter-definition.ts`
- [x] T029 [US3] Implement deterministic semantic cue selection and bounded event overrides in `apps/web/src/game/fighter-animation-controller.ts`
- [x] T030 [US3] Extend `ClientReplica` in `apps/web/src/net/replica/client-replica.ts` with presentation-only deduplicated recent cues, without changing protocol or authoritative state
- [x] T031 [US3] Implement lazy scene-local `AssetContainer` cache, inventory validation, independent instantiation, safe errors, cancellation, and cleanup in `apps/web/src/game/fighter-asset-loader.ts`
- [x] T032 [US3] Integrate fighter instances, transforms, variants, animation playback, participant removal, and capsule fallback in `apps/web/src/game/primitive-scene.ts`
- [x] T033 [US3] Expose safe asset status/active clip/load/fetch telemetry for evidence in `apps/web/src/app/App.tsx` without exposing filesystem or access details
- [x] T034 [US3] Make T011/T012 pass and run all focused replica/input/runtime tests, production build, and a local two-client visual/fallback smoke

## Phase 6: User Story 4 - Mac/WebGPU and Windows/WebGL2 Evidence (P1)

**Goal**: Prove the real model, materials, animations, loading, budgets, and network combat on both required physical graphics paths.

**Independent Test**: One recorded Mac/Windows scenario observes every mandatory visual state, one cached asset/two instances, 60-target/30-floor performance, and unchanged authoritative results.

- [x] T035 [P] [US4] Extend safe evidence types/schema for asset identity, load/fetch/instance facts, active clips, state coverage, graphics/performance, screenshots, visual findings, and limitations in `packages/observability/src/evidence.ts` and `tests/evidence/evidence.schema.json`
- [x] T036 [US4] Extend the isolated two-client collector in `tests/evidence/run-two-client.cjs` for fighter readiness, GLB Resource Timing, active semantic clips, animation/error telemetry, and compact screenshots
- [x] T037 [US4] Start the final LAN build and verify health/readiness, manifest/GLB HTTP responses/checksums, exact origin, and no duplicate asset request from Mac
- [x] T038 [US4] Execute Mac Mini Chrome/WebGPU plus physical Windows laptop Edge/WebGL2; use the VM only after recording an exact physical-device blocker
- [x] T039 [US4] Exercise idle, forward/backward/strafe/turn, light/heavy/block/blocked-hit/normal-hit/KO/reset, local/remote views, reconnect, and lobby return while comparing authoritative events/resources/results
- [x] T040 [US4] Record FPS/frame time, asset-ready duration, GLB request/bytes, instance count, graphics paths, transition/deformation/material findings, browser errors, and safe in-game screenshots in `tests/evidence/mk006a-2026-08-01.json`
- [x] T041 [US4] Compare every actual with `budgets.md`; optimize only scoped art/runtime causes and repeat any failed physical observation

## Phase 7: Documentation, Analysis, and Review Gate

- [x] T042 Update actuals and outcomes in `specs/005-test-fighter-pipeline/budgets.md`, `provenance.md`, `test-report.md`, `traceability.md`, and `known-limitations.md`
- [x] T043 Update only materially changed living architecture/context/implementation/ADR records in `docs/architecture.md`, `docs/context-map.md`, `docs/implementation-log.md`, and `docs/decisions/` as warranted
- [x] T044 Run Blender validation, independent asset validation, Prettier, ESLint, strict TypeScript, all Vitest suites, all builds, audit, JSON/schema/local-link/checksum/secret/license/binary/LFS/dependency/lockfile/Railway/protected-content/scope checks, and `git diff --check`
- [x] T045 Run `speckit-analyze` read-only across `spec.md`, `plan.md`, and `tasks.md`; resolve only zero/low issues already authorized by the canonical requirements and stop for Owner direction on any critical ambiguity
- [x] T046 Inspect the complete diff and file inventory for exactly one original prototype pipeline/integration/evidence package and publish the ALE-340 report with `Ready for Review`, `Needs Fix`, or `Blocked`

## Phase 8: Post-Acceptance Publication Cycle

**Gate**: Execute only after Review ChatGPT records `Accepted / Frozen` for the unchanged ALE-340 diff.

- [ ] T047 Re-read latest Owner and Review ChatGPT comments and prove the accepted diff/asset checksums are unchanged
- [ ] T048 Create one scoped commit and push `agent/mk-006a-art-pipeline`
- [ ] T049 Open a PR to `main`; verify base/head/SHA, all files/binaries/checksums, conflicts, checks, and review
- [ ] T050 Merge with the accepted strategy only when checks/review permit; do not delete the feature branch unless directed
- [ ] T051 Switch to `main`, pull `--ff-only`, confirm local `main` equals `origin/main`, PR is merged, and `git status` is clean
- [ ] T052 Update ALE-340 with PR URL, implementation commit, merge SHA, checks, evidence summary, clean status, and no next-phase work

## Dependencies and Execution Order

```text
context/safety → asset contracts + red tests
                      ├→ direction/provenance/storage
                      └→ Blender source/rig/animations/export
                                      └→ Babylon integration
                                                └→ physical Mac/Windows evidence
                                                          └→ docs/checks/analyze/review
                                                                    └→ accepted publication
```

- T008–T014 precede any retained binary output.
- T019–T021 establish reviewed builders/validators before T022–T026 generate assets.
- T026 must pass independent validation before runtime integration.
- T028–T034 may not change server/protocol/gameplay contracts.
- T038 is mandatory when the physical laptop is available; two Mac tabs never substitute.
- T045 is read-only and occurs after tasks/artifacts exist.
- T047–T052 remain externally gated by Accepted / Frozen review.

## Scope Guard

Do not add a final roster character, protected/extracted asset, licensed/AI/paid source without Owner approval, second fighter, production arena, final portrait/VFX/audio, gore/finisher, dynamic cloth/hair, facial dialogue, special/combo/Energy/balance gameplay, server collision/hit change, protocol change, database/team mode, Railway/deployment, new runtime dependency, Git LFS pointer, or unrelated refactor. Stop for Owner direction if a hard binary cap, licensing uncertainty, or authority change becomes necessary.
