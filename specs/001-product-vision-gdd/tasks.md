# Tasks: Product Vision and GDD Documentation

**Input**: Design documents from `specs/001-product-vision-gdd/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/living-spec-contract.md`, `quickstart.md`

**Tests**: Documentation verification is required by ALE-336. Tasks validate requirements and artifacts; they do not create or test product code.

**Scope guard**: Do not select the final stack, scaffold the game, deploy Railway, or invoke `speckit-implement`. Git publication requires a separate Owner instruction and must remain limited to the documentation review branch.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it writes a different file or performs a read-only check.
- **[Story]**: Maps to the user story in `spec.md`.
- Every task names the exact documentation path it affects.

## Phase 1: Setup (Documentation Workspace)

**Purpose**: Establish the feature identity, source set, and quality gate.

- [ ] T001 Confirm `specs/001-product-vision-gdd/` is the only MK-002 feature directory and `.specify/feature.json` points to it
- [ ] T002 [P] Inventory ALE-336 Description and all Owner comments in `specs/001-product-vision-gdd/traceability.md`
- [ ] T003 [P] Validate mandatory spec sections and initialize quality status in `specs/001-product-vision-gdd/checklists/requirements.md`
- [ ] T004 Record the no-code/no-stack/no-deploy/no-implement/no-unapproved-publication scope gate in `specs/001-product-vision-gdd/plan.md`

**Checkpoint**: Feature path, source authority, and scope gate are explicit.

---

## Phase 2: Foundational (Canonical Product Baseline)

**Purpose**: Reconcile decisions and define shared product/document concepts before story-specific GDD work.

**⚠️ CRITICAL**: Story documentation must not proceed from superseded room or resource rules.

- [ ] T005 Reconcile Owner decision precedence and alternatives in `specs/001-product-vision-gdd/research.md`
- [ ] T006 Define stable `FR-*`, `SC-*`, `OD-*`, `OQ-*`, and future `EV-*` semantics in `specs/001-product-vision-gdd/contracts/living-spec-contract.md`
- [ ] T007 [P] Define guest, room, lobby, fighter, arena, match, round, combat, resource, requirement, and evidence concepts in `specs/001-product-vision-gdd/data-model.md`
- [ ] T008 [P] Separate all non-Accepted tuning and policy decisions in `specs/001-product-vision-gdd/open-questions.md`
- [ ] T009 Normalize the complete Accepted / Frozen baseline into 80 unique requirements in `specs/001-product-vision-gdd/spec.md`

**Checkpoint**: Latest open-room-list and Health/Guard/Energy decisions are canonical; earlier private-code and health-only proposals are superseded.

---

## Phase 3: User Story 1 — Start and Complete a Network Match (Priority: P1) 🎯 MVP Journey

**Goal**: Document the full guest-to-room-to-match-to-rematch 1×1 journey.

**Independent Test**: A reviewer can follow one end-to-end scenario for two independent clients and find explicit rules for every state and rejection path without consulting implementation.

- [ ] T010 [P] [US1] Define guest entry, main-screen actions, and open-room discovery in `docs/game-design-document.md`
- [ ] T011 [US1] Define room and lobby lifecycle, fighter selection, ready state, and started-room rejection in `docs/game-design-document.md`
- [ ] T012 [US1] Define best-of-three-round flow, score, result, rematch, return-to-lobby, and proposed timeout rules in `docs/game-design-document.md`
- [ ] T013 [US1] Define disconnect/reconnect states and link unresolved timeouts to OQ-004 in `docs/game-design-document.md`
- [ ] T014 [P] [US1] Map FR-011–FR-024 and their Owner sources to GDD sections in `specs/001-product-vision-gdd/traceability.md`
- [ ] T015 [US1] Add the two-client full-match review scenario to `specs/001-product-vision-gdd/quickstart.md`

**Checkpoint**: The network 1×1 journey is independently reviewable and does not rely on private room codes as the primary flow.

---

## Phase 4: User Story 2 — Fight Through Direction, Timing, and Positioning (Priority: P1)

**Goal**: Document the defining directional-combat and input model without hard lock-on.

**Independent Test**: A reviewer can derive deterministic hit/miss cases for all required geometries, both input families, multi-target hits, and bounded assistance.

- [ ] T016 [US2] Define third-person camera, camera-relative movement, facing, and obstruction behavior in `docs/game-design-document.md`
- [ ] T017 [US2] Define arc, cone, line, projectile, ground area, radial area, and dash/charge hit geometry in `docs/game-design-document.md`
- [ ] T018 [US2] Define short combos, light/heavy attacks, grabs/throws, specials, supers, vertical tolerance, and ranged limits in `docs/game-design-document.md`
- [ ] T019 [US2] Define keyboard/mouse and gamepad action maps with Proposed labels and OQ-006/OQ-007 links in `docs/game-design-document.md`
- [ ] T020 [P] [US2] Map FR-025–FR-043 and directional-combat Owner decisions in `specs/001-product-vision-gdd/traceability.md`
- [ ] T021 [US2] Add deliberate hit/miss and multi-target review cases to `specs/001-product-vision-gdd/quickstart.md`

**Checkpoint**: No document reintroduces hard lock-on, guaranteed aim assist, or target-selected attack completion.

---

## Phase 5: User Story 3 — Play a Readable, Complete Combat Loop (Priority: P1)

**Goal**: Document resources, defense, anti-stun, HUD, and staged finishers as one readable loop.

**Independent Test**: A reviewer can trace Health/Guard/Energy spend and recovery, defensive precedence, anti-infinite protections, and round reset without treating Proposed tuning as Frozen.

- [ ] T022 [US3] Define Health, Guard, and Energy behavior plus the no-Stamina baseline in `docs/game-design-document.md`
- [ ] T023 [US3] Propose numeric Guard/Energy costs and recovery with explicit `Proposed` labels and OQ-002 linkage in `docs/game-design-document.md`
- [ ] T024 [US3] Define block, parry, dodge, breaker, knockdown recovery, hit stun, scaling, diminishing returns, and launch limits in `docs/game-design-document.md`
- [ ] T025 [US3] Define HUD hierarchy, non-color-only cues, camera-shake controls, and new-player readability in `docs/game-design-document.md`
- [ ] T026 [US3] Define super and staged finisher flow, preset dismemberment, and dynamic-system deferral in `docs/game-design-document.md`
- [ ] T027 [P] [US3] Map FR-044–FR-056 and OQ-002/OQ-007/OQ-008/OQ-009 in `specs/001-product-vision-gdd/traceability.md`

**Checkpoint**: Resource rules match the latest Owner decision, and every exact tuning number remains Proposed until accepted.

---

## Phase 6: User Story 4 — Run Reliably on Target Browser Environments (Priority: P2)

**Goal**: Document the arena, performance, accessibility, delivery constraint, and future evidence package.

**Independent Test**: A reviewer can identify measurable product budgets and the accepted two-client validation matrix without finding an engine, service topology, or deployment action.

- [ ] T028 [US4] Define the original MVP arena theme, zones, proposed dimensions, elevation, bounds, obstacles, and camera/readability rules in `docs/game-design-document.md`
- [ ] T029 [US4] Define target/minimum frame rate, scalable quality, effects budgets, graceful degradation, and launch/network proposals in `docs/game-design-document.md`
- [ ] T030 [US4] Record Railway only as a next-phase delivery constraint and prohibit deployment in `docs/game-design-document.md`
- [ ] T031 [US4] Define primary laptop and VM fallback two-client evidence requirements in `docs/game-design-document.md`
- [ ] T032 [US4] Define the development, gameplay, Railway, and reference validation loops for future phases in `docs/game-design-document.md`
- [ ] T033 [P] [US4] Map FR-057–FR-074 and performance/validation Owner sources in `specs/001-product-vision-gdd/traceability.md`

**Checkpoint**: Product budgets constrain the next phase while final technical choices and actual deployment remain absent.

---

## Phase 7: User Story 5 — Extend to Team Arena Modes (Priority: P3)

**Goal**: Preserve explicit 2×2 rules and bounded 3×3 extensibility without adding either mode to technical-MVP scope.

**Independent Test**: A tabletop review with four and six participant tokens resolves team assignment, simultaneous activity, elimination, spectating, win conditions, friendly fire, focus fire, HUD, camera, and arena constraints.

- [ ] T034 [US5] Define 2×2 simultaneous fighters, one life, elimination spectating, team round victory, and best-of-three match rules in `docs/game-design-document.md`
- [ ] T035 [US5] Define no-friendly-damage, ally melee pass-through, legal focus fire, no lone-player buff, and anti-stun protection in `docs/game-design-document.md`
- [ ] T036 [US5] Define 3×3 six-active-player room, arena, camera, HUD, performance, and evidence constraints in `docs/game-design-document.md`
- [ ] T037 [US5] Mark all 2×2/3×3 implementation and unresolved details as Future/P2 Open Questions in `docs/game-design-document.md`
- [ ] T038 [P] [US5] Map FR-075–FR-080 and future-mode Owner decisions in `specs/001-product-vision-gdd/traceability.md`

**Checkpoint**: Future modes constrain architecture but do not inflate technical-MVP acceptance.

---

## Phase 8: Polish & Cross-Cutting Documentation

**Purpose**: Complete the canonical package and prove consistency.

- [ ] T039 [P] Replace the bootstrap Product Vision with the accepted product direction in `docs/project-vision.md`
- [ ] T040 [P] Add Product Vision, GDD, active feature artifacts, and context-routing guidance to `docs/context-map.md`
- [ ] T041 [P] Record the MK-002 documentation milestone and explicit non-actions in `docs/implementation-log.md`
- [ ] T042 Reconcile all GDD sections against `specs/001-product-vision-gdd/spec.md` and `specs/001-product-vision-gdd/research.md`
- [ ] T043 Verify all 80 `FR-*` IDs have Owner-source and GDD mappings in `specs/001-product-vision-gdd/traceability.md`
- [ ] T044 Verify every `Proposed` GDD choice links to an `OQ-*` in `specs/001-product-vision-gdd/open-questions.md`
- [ ] T045 [P] Validate cross-document links using `specs/001-product-vision-gdd/quickstart.md`
- [ ] T046 [P] Validate Markdown placeholders, requirement-ID uniqueness, scope exclusions, and whitespace using `specs/001-product-vision-gdd/quickstart.md`
- [ ] T047 Confirm the final changed-file list contains no product code, dependency manifest, stack decision, or deployment config, and any review publication leaves `main` untouched, via repository `git status` and diff
- [ ] T048 Produce the ALE-336 report and verdict from the evidence recorded across `docs/` and `specs/001-product-vision-gdd/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1**: No dependency.
- **Phase 2**: Depends on Phase 1 and blocks story-specific documentation.
- **Phases 3–7**: Depend on Phase 2. They may be reviewed independently, but writes to the single GDD should be serialized to avoid merge conflicts.
- **Phase 8**: Depends on all selected story phases.

### User Story Dependencies

- **US1 (P1)**: Independent network-match journey after the canonical baseline.
- **US2 (P1)**: Independent directional-combat model after the canonical baseline.
- **US3 (P1)**: Uses the combat vocabulary from US2 but its resource/HUD rules are independently reviewable.
- **US4 (P2)**: Independent product-budget and evidence envelope after the baseline.
- **US5 (P3)**: Uses US2/US3 combat constraints and stays future-only.

### Parallel Opportunities

- T002, T003, and T004 are different setup/read-only concerns.
- T006, T007, and T008 affect different supporting artifacts.
- Traceability tasks T014, T020, T027, T033, and T038 can be drafted by disjoint FR ranges before final merge.
- T039, T040, and T041 edit different long-lived docs.
- T045 and T046 are independent read-only validations.
- GDD-writing tasks are intentionally not marked parallel because they share `docs/game-design-document.md`.

## Parallel Example: User Story 1

```text
Task: T010 — Draft guest entry and room discovery in docs/game-design-document.md
Task: T014 — Draft FR-011–FR-024 mappings in specs/001-product-vision-gdd/traceability.md
```

These may proceed in parallel because they modify different files; T011–T013 follow T010 in the shared GDD.

## Documentation Strategy

### MVP Journey First

1. Complete Setup and Foundational phases.
2. Complete US1 to make the network-match journey independently reviewable.
3. Add US2 and US3 to define the core combat promise.
4. Add US4 to constrain technical feasibility and evidence.
5. Add US5 only as future-mode guardrails.
6. Complete cross-document validation and stop before `implement`.

### Review Scope

- **Smallest independently reviewable slice**: US1.
- **Minimum complete technical-MVP product package**: US1–US4.
- **Required MK-002 foresight**: US5 product constraints, without implementation.

## Notes

- Every task remains unchecked because `$speckit-tasks` generates an execution backlog and MK-002 explicitly stops before `$speckit-implement`.
- `[P]` means different files or read-only checks; it does not authorize sub-agent work or implementation.
- Owner acceptance is required before changing Proposed/Open product decisions to Accepted.
- No task itself authorizes Git publication, stack selection, code creation, or deployment; the separate Owner instruction authorizes only one documentation review commit and branch push.
