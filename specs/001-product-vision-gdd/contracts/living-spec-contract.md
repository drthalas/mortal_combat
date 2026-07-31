# Living Specification Contract

**Purpose**: Define the observable contract for keeping Linear decisions, repository requirements, GDD design, future implementation, and evidence aligned. This is a documentation contract, not a runtime API.

## Canonical Authority

1. Current Linear ALE-336 Description and Accepted / Frozen Owner comments define product intent.
2. Later explicit Owner decisions supersede earlier conflicting decisions.
3. `spec.md` is the repository's current normalized requirement set.
4. `docs/game-design-document.md` expands those requirements into game-design rules and labeled proposals.
5. Future code must conform to accepted requirements or expose a documented deviation; it does not silently become canonical.

## Stable Identifiers

| Prefix | Meaning | Owner |
|--------|---------|-------|
| `OD-*` | Owner decision source or reconciled decision group | Traceability ledger |
| `FR-*` | Functional product requirement | Product spec |
| `SC-*` | Measurable success criterion | Product spec |
| `OQ-*` | Open question awaiting Owner decision | Open Questions queue |
| `EV-*` | Future validation evidence item | Future acceptance package |

Identifiers are never reused for a different meaning. Superseded items retain their identifier and point to replacements.

## Requirement States

| State | Meaning | May implementation rely on it? |
|-------|---------|--------------------------------|
| Accepted | Owner-approved product rule | Yes |
| Proposed | Concrete design hypothesis awaiting Owner/playtest acceptance | Only as an explicit experiment |
| Open | Decision required | No; architecture may reserve flexibility |
| Deferred | Valid future scope, excluded from current phase | No for current MVP |
| Superseded | Replaced by a later Owner decision | No |
| Implemented | Present in a version but not necessarily verified | Not as proof |
| Verified | Evidence satisfies acceptance criteria | Yes for the evidenced version |

## Traceability Record

Each traceability row MUST include:

- Owner decision ID and source timestamp.
- One or more `FR-*` IDs.
- Exact GDD section anchor or heading.
- Current requirement state.
- Related `OQ-*` IDs when values remain Proposed/Open.
- Future implementation reference when one exists.
- Future `EV-*` evidence reference and acceptance status.

## Change-Control Transaction

An accepted product change is complete only when all applicable steps occur:

1. Owner records the decision in Linear.
2. Conflicts and superseded sources are identified.
3. `spec.md` is updated without reusing stable IDs incorrectly.
4. GDD behavior, tuning state, and phase scope are updated.
5. `open-questions.md` resolves or adds decision items.
6. `traceability.md` records source, status, and affected requirements.
7. Acceptance criteria and future evidence expectations are updated.
8. Context map and implementation log are updated when the change is significant.
9. Review confirms there is no unexplained source/spec/GDD/implementation divergence.

## Documentation Package Acceptance

The MK-002 package is ready for review when:

- Every `FR-*` appears exactly once as a canonical requirement.
- All `FR-*` IDs map to Owner sources and GDD sections.
- Conflicting comments are reconciled by explicit precedence.
- Proposed values are labeled and linked to Open Questions.
- Product Vision and GDD agree on MVP/future/out-of-scope boundaries.
- Links and Markdown structure validate.
- No product code, final stack decision, deployment action, or implementation task is included.

## Future Evidence Contract

For each implementation acceptance claim, record:

```text
EV-ID
version / commit
deployed URL
requirements covered
devices / OS / browsers / input devices
network conditions
scenario
expected result
actual result
measurements
logs / screenshots / video
deviation
verdict
reviewer and date
```

A network-readiness claim is invalid unless it identifies two independent client environments and a complete match. A reference-fidelity claim is invalid without accessible comparison material and evidence.

## Verdict Contract

- **Ready for Review**: Current phase artifacts and applicable checks are complete; all gaps are explicit and non-blocking.
- **Needs Fix**: Required artifacts exist, but one or more correctable acceptance or consistency checks fail.
- **Blocked**: An external dependency or required environment prevents the phase's mandatory proof, and no safe in-scope fallback remains.
