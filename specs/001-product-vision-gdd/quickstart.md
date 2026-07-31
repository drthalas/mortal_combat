# Documentation Validation Quickstart

This guide validates the MK-002 documentation package only. It does not start a game, install dependencies, select a stack, or deploy anything.

## Prerequisites

- Repository root: `mortal_combat`.
- Current ALE-336 Description and all Owner comments available for semantic comparison.
- Standard Git and shell text-search tools.

## 1. Confirm scope and changed files

```bash
git status --short
git diff --cached --stat
git diff --cached --name-only
# After commit:
git diff --stat main...HEAD
git diff --name-only main...HEAD
```

Expected: changes are limited to `.specify/feature.json`, `docs/`, and `specs/001-product-vision-gdd/`. There must be no application source, dependency manifest, deployment config, or generated asset.

## 2. Check whitespace and unresolved template markers

```bash
git diff --check
rg -n '\[FEATURE|\[DATE\]|\$ARGUMENTS|NEEDS CLARIFICATION|ACTION REQUIRED' docs specs/001-product-vision-gdd
```

Expected: `git diff --check` is silent. Any search hits are explanatory text that deliberately names a marker; no unresolved template field remains.

## 3. Check stable requirement IDs

```bash
rg -n '^\- \*\*FR-[0-9]{3}' specs/001-product-vision-gdd/spec.md
rg -o 'FR-[0-9]{3}' specs/001-product-vision-gdd/spec.md | sort -u
```

Expected: 80 requirement rows and 80 unique `FR-*` IDs, from `FR-001` through `FR-080`.

## 4. Check traceability coverage

Review `traceability.md` and confirm every range is explicit, continuous, and mapped to:

- an `OD-*` Owner source;
- one or more `FR-*` IDs;
- a GDD section;
- a current status;
- an `OQ-*` where a value remains Proposed/Open.

No requirement may exist only in the GDD or only in traceability.

## 5. Review source-conflict resolution

Confirm these current decisions everywhere:

- Built-in open-room list replaces private code/link as the primary MVP flow.
- Health + Guard + Energy replace the earlier health-only baseline.
- Hard lock-on is absent; only bounded, non-guaranteed assistance is allowed.
- 1×1 is network-first; 2×2 and 3×3 remain later phases.
- Two independent client environments are mandatory future evidence.
- Protected references carry legal risk and remain replaceable by original content.

## 6. Review proposal boundaries

Search the GDD for `Proposed` and verify each unaccepted tuning choice links to an `OQ-*`. Confirm Accepted / Frozen sections do not silently contain those values as facts.

## 7. Review documentation links

Manually follow links from:

- `AGENTS.md` → `docs/context-map.md`;
- context map → Product Vision, GDD, workflow, decisions, log, and feature spec;
- Product Vision/GDD → spec, Open Questions, and traceability;
- spec → Open Questions;
- plan → all supporting artifacts.

## 8. Confirm phase stop

The package passes the MK-002 stop condition only when:

- Product Vision, GDD, spec, plan, tasks, Open Questions, and traceability exist;
- quality checklist passes;
- all Accepted / Frozen decisions are represented without contradiction;
- no product code or final stack selection exists;
- no Railway action, implementation, merge, or `main` mutation occurred;
- any Git publication is limited to the separately authorized documentation review branch;
- remaining gaps are explicit and classified as non-blocking or blocking.

## Expected Verdict

Use `Ready for Review` when all documentation checks pass. Use `Needs Fix` for correctable package defects. Use `Blocked` only when a required source or unavoidable external dependency prevents completing the MK-002 documentation package.
