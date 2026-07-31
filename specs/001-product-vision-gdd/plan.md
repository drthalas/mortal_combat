# Documentation Plan: Product Vision and GDD

**Branch**: `agent/mk-002-product-vision-gdd` (`001-product-vision-gdd` is the SpecKit feature identity) | **Date**: 2026-07-31 | **Spec**: [spec.md](spec.md)

**Input**: Product specification from `specs/001-product-vision-gdd/spec.md`

**Scope guard**: This is a plan for preparing, validating, reviewing, and maintaining product documentation. It is not a technical implementation plan for the game.

## Summary

Create a reviewable living-product package for a private browser-based 3D arena fighter: Product Vision, full GDD, product spec, Open Questions, traceability, technical-MVP readiness criteria, and explicit 2×2/3×3 phase boundaries. Reconcile ALE-336 Description with all Owner comments using latest Accepted / Frozen decisions as precedence. Keep tuning proposals visibly non-canonical until Owner accepts them. Produce no product code, stack selection, deployment design, Railway action, or game file/module plan.

## Technical Context

**Language/Version**: Markdown only; no application language selected

**Primary Dependencies**: Existing GitHub SpecKit templates and repository documentation workflow; no runtime dependencies

**Storage**: Version-controlled Markdown and SpecKit metadata in the repository; no application data store selected

**Testing**: Documentation structure, requirement-ID, traceability, link, placeholder, scope, and whitespace checks using existing shell/Git utilities; manual semantic review against Linear

**Target Platform**: Documentation consumed in GitHub, Linear, and Codex; product target is desktop browsers on Windows/macOS but implementation platform remains undecided

**Project Type**: Product documentation and specification package

**Performance Goals**: 100% of 80 `FR-*` requirements traceable to canonical Owner sources and GDD sections; 0 unresolved conflicts hidden as Accepted; 0 product-code files

**Constraints**: No final engine/framework/language/network model; no product code or scaffolding; no deployment; no `implement`; only ALE-336 scope; Git publication is limited to the separately authorized documentation review branch

**Scale/Scope**: One Product Vision, one full GDD, one live spec, 14-item Open Question queue, supporting SpecKit artifacts, and future-phase boundaries for 1×1/2×2/3×3

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

The installed constitution is still an unratified template, so it supplies no enforceable project-specific principles. The effective gates come from `AGENTS.md`, `docs/development-workflow.md`, and ALE-336.

| Gate | Pre-research result | Post-design result | Evidence |
|------|---------------------|--------------------|----------|
| Full SpecKit sequence is used | Pass | Pass | `spec.md`, clarify record, this plan, supporting artifacts, and later `tasks.md` |
| Linear Owner decisions remain canonical | Pass | Pass | Source precedence in `spec.md`; decision ledger in `traceability.md` |
| Unknowns are `TBD`, Proposed, or Open Questions | Pass | Pass | `open-questions.md`; proposal labels in GDD |
| No product code or scaffolding | Pass | Pass | Documentation-only project structure below |
| No final stack or architecture selection | Pass | Pass | Technical Context records all application choices as deferred |
| No deployment or Railway mutation | Pass | Pass | Railway appears only as a later-phase constraint and acceptance target |
| No implementation phase | Pass | Pass | Tasks are limited to documentation, review, and verification |
| Bootstrap workflow is preserved | Pass | Pass | No changes planned for `AGENTS.md`, SpecKit templates, or ADR-0001 |
| Git publication stays within explicit authorization | Pass | Pass | One documentation-only review branch; no merge or `main` mutation |

No gate violation requires a complexity exception.

## Project Structure

### Documentation (this feature)

```text
specs/001-product-vision-gdd/
├── spec.md                         # Living product requirements
├── plan.md                         # Documentation-only preparation plan
├── research.md                     # Source reconciliation and documentation decisions
├── data-model.md                   # Product/domain concepts, not storage design
├── quickstart.md                   # Documentation validation guide
├── open-questions.md               # Owner decision queue
├── traceability.md                 # Owner source → FR → GDD mapping
├── contracts/
│   └── living-spec-contract.md     # Change-control and evidence contract
├── checklists/
│   └── requirements.md             # Spec quality gate
└── tasks.md                        # Documentation and verification tasks

docs/
├── project-vision.md               # Compact canonical Product Vision
├── game-design-document.md         # Full GDD
├── context-map.md                  # Routes future agents to living documents
└── implementation-log.md           # Significant MK-002 documentation milestone
```

### Source Code

No source-code directory, application scaffold, dependency manifest, runtime configuration, or test framework is created in MK-002.

**Structure Decision**: Long-lived product context lives in `docs/`; workflow artifacts and requirement-level traceability live in `specs/001-product-vision-gdd/`. This follows the existing bootstrap without inventing application structure.

## Phase 0: Source Reconciliation and Research

1. Inventory the current ALE-336 Description and every Owner comment with timestamps and stable source IDs.
2. Apply the precedence rule to conflicting lobby, resource, and IP statements.
3. Separate Accepted / Frozen requirements from design proposals and unresolved questions.
4. Define product-level budgets without selecting an engine or network architecture.
5. Record decisions, rationale, alternatives, and deferrals in `research.md`.

**Output**: `research.md` with no unresolved planning-time ambiguity.

## Phase 1: Documentation Design and Contracts

1. Model guest, room, lobby, fighter, arena, match, round, action, resource, requirement, and evidence concepts in `data-model.md` without database or class design.
2. Define living-spec states, stable IDs, traceability fields, evidence expectations, and change control in `contracts/living-spec-contract.md`.
3. Define reproducible repository-document validation in `quickstart.md`.
4. Produce `docs/project-vision.md`, `docs/game-design-document.md`, `traceability.md`, and `open-questions.md` from the reconciled source set.
5. Re-run the Constitution Check and verify all gates still pass.

**Outputs**: `data-model.md`, `contracts/living-spec-contract.md`, `quickstart.md`, Product Vision, GDD, Open Questions, and traceability.

## Documentation Maintenance Strategy

1. Preserve stable `FR-*`, `SC-*`, `OD-*`, and `OQ-*` identifiers.
2. Record new Owner decisions in Linear before changing Accepted requirements.
3. Update spec, GDD, traceability, acceptance status, and Open Questions together.
4. Mark superseded decisions rather than silently deleting their history.
5. During future implementation phases, add implementation and evidence links without making code the source of truth.
6. Review scope boundaries before every transition to `implement`.

## Review Gates

- Product Vision states problem, audience, principles, MVP, exclusions, success, and risks.
- GDD covers the full required design surface and visibly separates Accepted, Proposed, Future, and Open states.
- Spec contains exactly one stable definition for each requirement and no critical placeholder.
- Traceability covers all 80 FRs and every Owner decision source.
- Open Questions are prioritized and linked to impacted requirements/GDD sections.
- Technical-MVP readiness is evidence-based and includes the two-independent-client condition.
- 2×2 and 3×3 are documented only as future phases.
- No product code, stack decision, deployment action, merge, or `main` mutation occurs; publication contains only the documentation review diff.

## Complexity Tracking

No constitution or scope violation is accepted; no complexity exception is needed.
