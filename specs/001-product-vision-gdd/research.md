# Research: Product Vision and GDD Documentation Decisions

**Date**: 2026-07-31

**Purpose**: Resolve source conflicts and documentation-design unknowns for MK-002. This is product-requirements research, not engine or architecture research.

## R-001 — Canonical source precedence

**Decision**: Use the current ALE-336 Description as the consolidated baseline and apply later Accepted / Frozen Owner comments over earlier conflicting comments. Repository documents mirror the resulting baseline.

**Rationale**: Owner explicitly declared Linear Description and comments canonical. Timestamp precedence resolves contradictory iterations without silently averaging them.

**Alternatives considered**:

- Treat every comment as simultaneously valid — rejected because room and resource decisions directly conflict.
- Treat repository documents as canonical — rejected because they were bootstrap placeholders before MK-002.

## R-002 — Room discovery conflict

**Decision**: The MVP primary path uses separate `Создать игру` and `Найти игру` actions plus an in-application list of open rooms. Codes and shareable URLs are future options, not the primary MVP flow.

**Rationale**: Owner's 15:46 UTC comment and the updated Description supersede the 15:43 UTC private-room code/link proposal.

**Alternatives considered**:

- Private room code/shareable URL as the only flow — superseded.
- External invitation exchange — rejected as unnecessary for the required discovery journey.

## R-003 — Resource-model conflict

**Decision**: The technical MVP exposes Health, Guard, and Energy. Stamina is omitted unless later evidence proves it adds value. Exact values are Proposed for Owner review.

**Rationale**: Owner's 15:46 UTC comment and updated Description supersede the earlier health-only comment and explicitly request a replenishing-resource model.

**Alternatives considered**:

- Health only — superseded.
- Four visible resources including Stamina — rejected because it risks HUD overload without demonstrated value.

## R-004 — Protected-reference boundary

**Decision**: Treat Mortal Kombat characters as private, high-level behavior references under explicit legal risk. Define original public-facing fighter concepts and keep content replaceable. Never claim license, official status, or permission; never use extracted official assets without a separate Owner decision.

**Rationale**: This satisfies the latest private-family clarification while preserving the earlier safety requirement for a Railway-accessible build.

**Alternatives considered**:

- Copy exact names, appearance, animation, effects, finishers, and move sets — rejected due to IP risk and lack of license evidence.
- Ignore the requested references entirely — rejected because Owner explicitly wants the archetypal combat feel captured.

## R-005 — Product tuning values

**Decision**: GDD tuning numbers are labeled `Proposed for playtest` and linked to `OQ-*` items until Owner accepts them. They may guide the next architecture but do not become Frozen requirements by authorship alone.

**Rationale**: The task asks the GDD to propose exact resource and performance budgets while prohibiting Codex from unilaterally changing requirements.

**Alternatives considered**:

- Leave every number `TBD` — rejected because the GDD would not be actionable enough for the next phase.
- Mark generated numbers Accepted — rejected because only Owner can accept product decisions.

## R-006 — Performance-budget level

**Decision**: Set product outcomes now (target 60 FPS, temporary 30 FPS floor, scalable effects, launch and network envelopes as proposals) but defer rendering, engine, transport, server authority, and deployment topology.

**Rationale**: Product budgets constrain feasibility without choosing the final stack.

**Alternatives considered**:

- No budgets until engine selection — rejected because visual and content scope would be unconstrained.
- Select an engine to validate budgets — explicitly out of scope.

## R-007 — Team-mode treatment

**Decision**: Specify 2×2 Accepted rules and 3×3 extensibility constraints as future product phases. Do not create implementation acceptance criteria for those modes in the technical MVP.

**Rationale**: Owner requires architectural foresight but explicitly excludes both modes from the technical MVP.

**Alternatives considered**:

- Include 2×2 in technical MVP — rejected by scope sequencing.
- Ignore 3×3 until later — rejected because Owner requires avoiding complete redesign.

## R-008 — Validation evidence

**Decision**: Network readiness requires two independent client environments. Preferred: Mac Mini plus physical Windows laptop. Required fallback attempt: Mac Mini host plus VM. Two tabs are only a diagnostic aid. Future phase verdict is `Blocked` when neither accepted setup can be exercised.

**Rationale**: This is a direct Accepted / Frozen Owner decision and a hard completion condition for implementation phases.

**Alternatives considered**:

- Two browser tabs — explicitly rejected as evidence.
- Defer multi-client testing until 2×2 — rejected because 1×1 is network-first.

## R-009 — Living specification and change control

**Decision**: Use stable requirement IDs, explicit acceptance states, source references, GDD mappings, implementation mappings, and evidence mappings. Owner acceptance in Linear precedes changes to canonical behavior.

**Rationale**: A working build alone is not the source of truth, and the spec must evolve without losing decision history.

**Alternatives considered**:

- Update docs ad hoc after implementation — rejected because drift would be invisible.
- Freeze MK-002 forever — rejected because Owner explicitly requires a living spec through MVP completion.

## R-010 — Architecture and implementation deferral

**Decision**: Do not choose language, engine, framework, networking authority, persistence, service split, or module layout in MK-002. Carry product constraints and P0 Open Questions into a separate Technical Architecture + MVP Plan phase.

**Rationale**: This is an explicit scope boundary and prevents product work from prematurely locking technical choices.

**Alternatives considered**:

- Include a recommended stack appendix — rejected as a final or de facto stack choice.
- Create application scaffolding to test feasibility — rejected as product code.

## Research Conclusion

All ambiguities required to prepare the documentation package are resolved. Remaining unknowns are deliberate Owner decisions in `open-questions.md` or technical choices reserved for the next phase; no `NEEDS CLARIFICATION` item blocks this documentation plan.
