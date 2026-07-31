# MK-003 Review Quickstart

Run from the repository root. These checks inspect documentation only.

## 1. Confirm phase and file scope

```bash
git status --short --branch
git diff --name-only
find specs/002-technical-architecture -maxdepth 3 -type f -print | sort
```

Expected: documentation/specification files only; no `apps/`, `packages/`, dependency manifests, lockfiles, Railway configuration, generated assets or deployment mutation.

## 2. Validate whitespace and SpecKit inputs

```bash
git diff --check
.specify/scripts/bash/check-prerequisites.sh --json --require-tasks --include-tasks
```

Expected feature directory: `specs/002-technical-architecture`.

## 3. Check placeholders and decision IDs

```bash
rg -n '\\[FEATURE\\]|\\[DATE\\]|NEEDS CLARIFICATION|TBD|TODO' specs/002-technical-architecture docs/architecture.md docs/decisions
rg -o 'TR-[0-9]{3}' specs/002-technical-architecture/spec.md | sort -u | wc -l
rg -n '^# ADR-000[234]' docs/decisions
```

Expected: no unresolved template placeholders; exactly 30 unique `TR-*`; ADR-0002, ADR-0003 and ADR-0004.

## 4. Review critical consistency

```bash
rg -n 'Sub-Zero|Scorpion|Raiden|Kitana' docs/game-design-document.md specs/001-product-vision-gdd specs/002-technical-architecture
rg -n '60 Hz|20 Hz|100 ms|2%|5 s|30 s|90 s|Guard|Energy' specs/002-technical-architecture
rg -n 'Redis|PostgreSQL|rollback|WebGL2|WebGPU' specs/002-technical-architecture docs/architecture.md docs/decisions
```

Confirm:

- roster and legal/replaceability caveats agree;
- Guard/Energy maxima 100, 90-second round, timeout/tie and reconnect baselines agree;
- Babylon.js, authoritative networking and Railway topology agree across plan/research/ADRs;
- Redis/PostgreSQL and full rollback are deferred with reversal triggers;
- no product code or deployment claims exist.

## 5. Inspect task format and traceability

```bash
rg -n '^- \\[ \\] T[0-9]{3}( \\[P\\])?( \\[US[1-5]\\])? ' specs/002-technical-architecture/tasks.md
rg -n 'TR-0(0[1-9]|1[0-9]|2[0-9]|30)' specs/002-technical-architecture/traceability.md
```

Review dependency order, parallel markers, story labels and phase exit tasks. Nothing in `tasks.md` is checked off during MK-003.

## 6. Final manual review

- Open all links in `research.md` that materially support decisions.
- Walk create/find/join/ready/match/rematch/reconnect through the protocol and state machines.
- Check every roadmap phase has prerequisites, deliverables, tests, manual checks, evidence, exit criteria, risks and stop condition.
- Verify technical Open Questions are Owner/evidence decisions, not hidden architecture gaps.
- Run `git status --short --branch` and confirm no commit/push/merge was made.
