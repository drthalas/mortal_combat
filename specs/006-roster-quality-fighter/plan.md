# Implementation Plan: First Roster-Quality Fighter

**Branch**: `agent/mk-006b-roster-fighter` | **Date**: 2026-08-01 | **Spec**: [spec.md](./spec.md)

**Input**: Linear ALE-342 / MK-006B and the frozen feature specification in this directory.

## Summary

Replace the runtime use of the MK-006A technical mannequin with exactly one original roster-quality fighter, `kestrel-vale`, while retaining the accepted offline Blender 4.5.12 LTS boundary, same-origin manifest loading, one-load/two-instance cache, capsule fallback, and unchanged MK-005 server authority. A versioned MK-006B Blender workflow will produce a materially more resolved model, 39-or-fewer deform bones, authored PBR atlases, 17 presentation semantics, concept/wireframe/deformation evidence, a self-contained GLB, provenance, and measured budget reports. Browser-only presentation will add instance-local mirror palettes, non-color variant markers, deduplicated impact/block cues, visual-only hit stop, bounded disableable camera shake, terminal victory/defeat mapping, and future-audio cue hooks. Acceptance is a real Mac Chrome/WebGPU plus Windows Edge/WebGL2 two-client run, with the physical laptop attempted before the independent VM fallback.

## Technical Context

**Language/Version**: TypeScript 5.9 in the browser workspace, Node.js 24-26 for validation/evidence, Blender-bundled Python 3 under Blender 4.5.12 LTS

**Primary Dependencies**: Existing Babylon.js 8.50.2, React 19.2.4, Vite 7.2.2, Vitest 4.0.18, Playwright 1.58.2; Blender bundled API and Python standard library only

**Storage**: Versioned repository files only: `.blend`, embedded-texture `.glb`, PNG review evidence, JSON manifests/reports, Markdown specifications; no database, cloud object storage, paid service, or new dependency

**Testing**: Vitest unit/contract tests, strict TypeScript, ESLint, Vite production build, Node asset/provenance/binary validator, Blender background build and independent open-source validation, Playwright isolated-browser evidence, local-link/JSON/diff/secret checks

**Target Platform**: Mac Mini Chrome/WebGPU and physical Windows laptop Edge/WebGL2; isolated Windows VM/Edge-compatible Chromium fallback only after laptop unavailability is recorded

**Project Type**: pnpm monorepo with browser client, existing Node WebSocket server, shared protocol, offline asset tooling, evidence automation, and feature documentation

**Performance Goals**: Target 60 FPS for the representative two-fighter scene; no continuous interval below 30 FPS longer than five seconds; one source fetch/load with two independent instances; initial fighter ready within 2 seconds on both evidence environments

**Constraints**: One original fighter; unchanged gameplay protocol/server authority/timings; in-place animation; maximum 20,000 GLB triangles, 14,000 GLB vertices, five primitives/material slots, 48 deform bones, four skin influences, three 1024² embedded texture maps (12 MiB decoded), 8 MiB GLB, 10 MiB source `.blend`, 20 MiB MK-006B retained-binary diff; every individual regular-Git binary at or below 10 MiB

**Scale/Scope**: One source scene, one runtime GLB, two material variants, 17 required runtime semantics, one compact presentation system, two simultaneous browser instances, and one cross-platform evidence record; no additional fighter, arena, gameplay system, deployment, or full VFX/audio package

## Constitution Check

_GATE: Passed before research and re-checked after design._

The repository constitution is an unratified template, so `AGENTS.md`, `docs/development-workflow.md`, Linear ALE-342, accepted MK-006A artifacts, the GDD, architecture, and ADR-0006 are the effective governance.

| Gate                              | Result | Evidence                                                                                                                                                                 |
| --------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Canonical scope and unknowns      | PASS   | ALE-342 is frozen; no Owner comments exist; no invented gameplay or platform requirement is introduced.                                                                  |
| Full SpecKit for risky work       | PASS   | `spec.md`, clarify assessment, this plan, design contracts, and dependency-ordered `tasks.md` are required before implementation.                                        |
| Minimal, related changes          | PASS   | Existing runtime/asset seams are evolved; protocol, server simulation, dependencies, deployment, and unrelated files are excluded.                                       |
| Significant decisions recorded    | PASS   | `research.md`, contracts, budgets, traceability, implementation log, and an MK-006B ADR amendment/new ADR will capture durable choices.                                  |
| Rights and tool safety            | PASS   | Original project-authored content; offline checksum-pinned Blender; no MCP/add-on/network/credential/paid input.                                                         |
| Server authority                  | PASS   | Animation, hit stop, sparks, camera response, markers, and future-audio identifiers consume snapshots/events only and cannot decide gameplay.                            |
| Verification proportional to risk | PASS   | Independent Blender validation, browser contract tests, full regression suite, Mac/WebGPU and Windows/WebGL2 evidence, visual review, and exact SHA binding are planned. |
| Publication gate                  | PASS   | Implementation stops at review; commit/push/PR/merge remain forbidden until Accepted / Frozen.                                                                           |

Post-design re-check: PASS. The data model and contracts add no server field, dependency, external storage, protected content, or second fighter. The regular-Git policy stays below the existing 10 MiB per-file safety threshold and establishes a 20 MiB feature-diff stop gate; any breach blocks for Owner storage direction.

## Project Structure

### Documentation (this feature)

```text
specs/006-roster-quality-fighter/
├── spec.md
├── plan.md
├── tasks.md
├── research.md
├── data-model.md
├── quickstart.md
├── fighter-concept.md
├── modeling-and-materials.md
├── animation-map.md
├── budgets.md
├── provenance.md
├── test-report.md
├── traceability.md
├── known-limitations.md
├── contracts/
│   └── roster-fighter-contract.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
apps/web/src/
├── app/App.tsx
├── game/
│   ├── fighter-definition.ts
│   ├── fighter-asset-loader.ts
│   ├── fighter-animation-controller.ts
│   ├── fighter-presentation.ts
│   ├── primitive-scene.ts
│   └── *.test.ts
└── observability/evidence.ts

apps/web/public/assets/fighters/kestrel-vale/
├── kestrel-vale.glb
└── manifest.json

assets/fighters/kestrel-vale/
├── source/kestrel-vale.blend
├── textures/*.png
├── renders/*.png
├── evidence/*.png
├── reports/validation-report.json
└── provenance.json

tools/blender/
├── build_roster_fighter.py
├── roster_fighter_pipeline.py
├── validate_roster_fighter.py
└── build-roster-fighter.sh

tools/assets/
└── validate-roster-fighter-assets.mjs

tests/evidence/
├── run-two-client.cjs
└── mk006b-2026-08-01.json
```

**Structure Decision**: Extend the accepted monorepo seams rather than add a project or dependency. Keep MK-006A prototype files immutable as prior evidence; create a separate MK-006B asset/pipeline package, switch only the web fighter definition to the new manifest, and share no mutable palette/animation/effect state between instances. Presentation stays under `apps/web/src/game`; evidence and asset validators stay in their existing bounded tool roots.

## Delivery Phases

1. Freeze the original concept, originality boundary, palette/value rules, numeric budgets, skeleton/retarget contract, animation semantics, and binary stop gates.
2. Create the independent MK-006B Blender workflow and build source model, textures, rig, weights, actions, review renders, GLB, report, manifest, and provenance.
3. Independently validate source/export checksums, geometry, material/texture inventory, rig/deformation facts, clip/root-drift facts, retained binaries, and provenance coverage.
4. Integrate the roster definition, instance-local palettes, state/terminal mapping, compact effects, visual hit stop, bounded camera shake, non-color variant marker, diagnostics, and fallback without touching authority.
5. Run all regressions, inspect generated sheets and runtime states, attempt the physical Windows route, execute Mac/WebGPU plus Windows/WebGL2 evidence, and bind results to the exact tested GLB.
6. Complete Full SpecKit state, traceability, test report, known limitations, context/architecture/GDD/implementation-log updates, and stop at `Ready for Review`.

## Complexity Tracking

No constitution violation or extra subsystem is accepted. Higher asset budgets than MK-006A are intentional and bounded because the task explicitly upgrades prototype content to roster quality; the stricter per-file and feature-diff storage stop gates prevent an implicit storage migration.
