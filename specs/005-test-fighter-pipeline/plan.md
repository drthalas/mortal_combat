# Implementation Plan: Original Test Fighter Art Pipeline

**Branch**: `agent/mk-006a-art-pipeline` | **Date**: 2026-08-01 | **Spec**: [spec.md](spec.md)

**Input**: Linear ALE-340 and the feature specification in `specs/005-test-fighter-pipeline/spec.md`

## Summary

Prove one end-to-end, legally safe visual-asset pipeline by authoring a single original humanoid prototype in Blender, validating and exporting it as a self-contained GLB, and replacing MK-005 capsules with cached independently animated Babylon.js instances. A pinned official portable Blender 4.5.12 LTS build executes only versioned repository-owned scripts in background mode. The scripts create/inspect normalized geometry, authored PBR textures, a humanoid rig, clean weights, in-place locomotion/combat clips, representative renders, GLB, and a machine report. Existing server authority and hit geometry remain untouched. The final gate is a real Mac Chrome/WebGPU plus Windows Edge/WebGL2 network fight with safe evidence, using the VM only after an exact physical-laptop blocker is recorded.

## Technical Context

**Languages/Versions**: Blender Python API 4.5.12 LTS; Python bundled with Blender; existing TypeScript 6.0.3 and Node.js 24 Active LTS

**Primary Dependencies**: Existing Babylon.js 9.19.0 and `@babylonjs/loaders` 9.19.0; existing React/Vite/Vitest workspace; Blender's bundled glTF exporter; no new package, add-on, MCP server, paid service, or cloud dependency

**Storage**: Versioned `.blend`, authored PNG texture inputs, self-contained `.glb`, JSON manifest/report/evidence, and small PNG/WebP renders under scoped repository asset/evidence roots; no database, external object store, or Git LFS in this phase

**Testing**: Blender background validation; independent Node GLB/manifest validator; Vitest runtime/state/cache/fallback tests; existing MK-005 suite; browser build; real Mac/WebGPU and Windows/WebGL2 acceptance

**Target Platform**: Blender on Apple Silicon macOS for reproducible asset generation; desktop evergreen browsers on macOS WebGPU and Windows WebGL2 for runtime acceptance

**Project Type**: Existing pnpm browser/server monorepo plus a versioned offline technical-art toolchain

**Performance Goals**: 60 FPS target and 30 FPS sustained floor per required client path; one asset-container load for two identical fighter instances; per-fighter GLB ≤ 2 MiB, source `.blend` ≤ 8 MiB, ≤ 12,000 triangles, ≤ 8,000 vertices, ≤ 4 material slots, ≤ 4 skinned draw calls, ≤ 4 MiB decoded texture memory, and ≤ 2.0 s first fighter readiness on the LAN baseline

**Constraints**: One original prototype only; no extracted/protected asset; in-place animation; server-authoritative transforms/combat unchanged; no unreviewed Python/network call/secret in Blender; regular-Git binary caps because Git LFS is unavailable; deterministic manifest/checksums; physical two-platform evidence

**Scale/Scope**: One fighter definition, one humanoid skeleton, thirteen runtime semantics plus one validation action, two visual variants instantiated from one source load, one current primitive arena, two network participants

## Constitution Check

The repository constitution remains an unratified template. Effective gates are `AGENTS.md`, `docs/development-workflow.md`, accepted product/architecture artifacts, ADRs, and ALE-340.

| Gate                                                | Result | Evidence                                                                                                                         |
| --------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Canonical requirements are not invented             | PASS   | `spec.md` maps ALE-340 and records that no Owner comments existed at start                                                       |
| Full SpecKit is used for high complexity            | PASS   | specify → clarify → plan → tasks → analyze precede implementation                                                                |
| One-prototype scope is preserved                    | PASS   | One data-driven `prototype-vanguard` asset; no roster member, arena, VFX/audio, or gameplay expansion                            |
| IP and provenance are auditable                     | PASS   | Fully project-authored source/textures/animations plus manifest and redistribution assertions                                    |
| Tool execution is bounded and reviewable            | PASS   | Official checksum-pinned Blender; background mode; versioned scripts; allowlisted project outputs; no MCP/add-on/network/secrets |
| Authority boundaries stay intact                    | PASS   | Babylon presentation consumes existing snapshots/events; server packages and combat geometry are not changed                     |
| Binary growth is controlled before generation       | PASS   | Regular-Git thresholds, total cap, checksum/version, and CI validation are frozen in `budgets.md`/`asset-pipeline.md`            |
| Required tests and physical evidence are hard gates | PASS   | Blender/GLB/runtime/MK-005 checks plus Mac WebGPU and Windows WebGL2 scenario                                                    |
| Publication waits for accepted/frozen review        | PASS   | Implementation stops at Ready for Review; post-review publication tasks remain unchecked                                         |

### Post-design re-check

PASS. The design adds one offline tool boundary and one browser presentation module within existing architecture. It adds no runtime service, network protocol field, server rule, dependency, paid integration, LFS requirement, deployment artifact, or protected content.

## Architecture

### Reproducible asset flow

```text
visual-direction.md + research.md + budgets.md
                    │
                    ▼
official Blender 4.5.12 LTS (offline/background)
                    │ versioned project-owned scripts only
                    ├─ create original meshes + UV/PBR texture inputs
                    ├─ normalize names/scale/origin/axes
                    ├─ create humanoid rig + deterministic weights
                    ├─ author in-place actions + timing markers
                    ├─ validate source scene
                    ├─ save .blend + render turn/deformation sheets
                    └─ export self-contained GLB + JSON report
                                      │
                       independent manifest/GLB validator
                                      │
                                      ▼
                         Vite public fighter asset
                                      │ lazy singleton load
                                      ▼
                       Babylon AssetContainer cache
                         ├─ instance for amber participant
                         └─ instance for cyan participant
                                  │ independent clip controller
                                  ▼
                  existing predicted/authoritative transforms +
                  existing action/event/round state (read-only)
```

### Runtime state selection

- Locomotion derives from existing planar velocity projected into the rendered facing basis: forward, backward, strafe left/right, or idle.
- `attacking.attack` selects light or heavy. `blocking` selects block idle, `guard_break`/authoritative blocked events select blocked hit, `hit` events select normal hit, `knocked_out` selects KO, and countdown/round reset selects reset.
- Event-derived hit cues are bounded presentation overlays keyed by existing monotonic `eventSequence`; they never mutate replica or server state.
- One cached `AssetContainer` supplies independent model/armature/animation-group clones. Participant removal disposes only its instance. Scene disposal cancels late attachment and releases the shared container.
- The primitive capsule is created first and remains a fallback until a validated fighter instance is ready. It is hidden, not destroyed, on successful attachment and restored on failure.

## Project Structure

### Feature documentation

```text
specs/005-test-fighter-pipeline/
├── asset-pipeline.md
├── budgets.md
├── checklists/requirements.md
├── contracts/fighter-asset.md
├── data-model.md
├── known-limitations.md
├── plan.md
├── provenance.md
├── quickstart.md
├── research.md
├── spec.md
├── tasks.md
├── test-report.md
├── traceability.md
└── visual-direction.md
```

### Asset tooling and outputs

```text
assets/fighters/prototype-vanguard/
├── evidence/
│   └── five safe Mac/Windows runtime PNGs
├── provenance.json
├── reports/
│   └── validation-report.json
├── renders/
│   ├── deformation-sheet.png
│   └── turnaround.png
├── source/
│   └── prototype-vanguard.blend
└── textures/
    ├── prototype-vanguard-base-color.png
    ├── prototype-vanguard-metallic-roughness.png
    └── prototype-vanguard-normal.png

apps/web/public/assets/fighters/prototype-vanguard/
├── manifest.json
└── prototype-vanguard.glb

tools/blender/
├── README.md
├── build_test_fighter.py
├── fighter_pipeline.py
└── validate_test_fighter.py

tools/assets/
└── validate-fighter-assets.mjs
```

### Runtime and tests

```text
apps/web/src/game/
├── fighter-animation-controller.ts
├── fighter-asset-loader.ts
├── fighter-definition.ts
└── primitive-scene.ts

apps/web/tests/
├── fighter-animation-controller.test.ts
├── fighter-asset-loader.test.ts
└── fighter-definition.test.ts

tests/
├── contract/fighter-asset.test.ts
└── evidence/
    ├── mk006a-2026-08-01.json
    └── run-two-client.cjs
```

**Structure Decision**: Keep technical-art sources under one root-level `assets/` package, runtime-ready public files under the existing Vite public root, versioned Blender tools under `tools/blender/`, and browser presentation in `apps/web/src/game/`. Do not create a new workspace package or duplicate the GLB.

## Implementation Phases

### Phase 0 - Research, safety, and binary gate

1. Record official Blender version/checksum and prove background execution without installing a system-wide add-on.
2. Reject unreviewed MCP integration and document the offline script boundary.
3. Compare source-model options and choose fully project-authored procedural/manual Blender source.
4. Freeze visual direction, initial measured budgets, regular-Git caps, checksums, and provenance schema before generating binaries.

### Phase 1 - Asset contracts and failing validation

1. Define manifest/provenance/report schemas and stable names for fighter, nodes, bones, materials, textures, variants, and fourteen semantic clips.
2. Add failing independent validators for missing assets, invalid GLB header/chunks, external URIs, inventory, scale/pivot, budgets, weights, root drift, and checksums.
3. Add failing runtime tests for state selection, event deduplication, singleton loading, independent instances, and fallback.

### Phase 2 - Blender source, rig, animation, and export

1. Author deterministic stylized original geometry, UVs, three PBR texture maps, four material regions, and one asymmetric readable silhouette.
2. Create a stable humanoid rig, bind one normalized deform influence per procedural region, and author validation/deformation poses.
3. Author fourteen in-place semantic actions matching current light/heavy gameplay timing and record loop/duration/root-drift contracts.
4. Save source `.blend`, render turnaround/deformation sheets, export embedded-resource GLB, emit report/checksums, and independently validate the output.

### Phase 3 - Babylon runtime integration

1. Add a data-driven fighter definition and manifest validation.
2. Lazy-load one `AssetContainer`, instantiate two isolated clones, map bones/animation groups, apply participant accent variants, and preserve the capsule fallback.
3. Add deterministic animation selection/priority and event-driven hit/reset cues without touching protocol/server authority.
4. Measure build chunks, GLB size, load/dedup behavior, material/draw-call facts, and fallback behavior.

### Phase 4 - Automated and physical evidence

1. Run Blender source/export validation, independent manifest/GLB validation, all new runtime tests, existing MK-005 suites, format, lint, typecheck, builds, audit, JSON/link/secret/license/binary/scope checks, and `git diff --check`.
2. Start the LAN client/server, attempt the physical laptop first, and execute Mac Chrome/WebGPU plus Windows Edge/WebGL2 waiting, locomotion, light/heavy/block/hit/KO/reset/reconnect scenario; use the VM only after recording the blocker.
3. Capture safe machine evidence and compact screenshots/renders, measure FPS, load time, fetch count, graphics path, transitions, event consistency, and errors.
4. Update living architecture, context map, implementation log, ADR/evidence/traceability only where actual MK-006A behavior changes them.
5. Audit the full diff and stop at `Ready for Review`, `Needs Fix`, or `Blocked`.

## Validation Strategy

1. Asset contracts fail before the first `.blend` or `.glb` is retained.
2. Every Blender output is regenerated into allowlisted paths and validated in the same headless invocation.
3. A second validator reads the GLB bytes and JSON manifest without Blender or Babylon.
4. Browser unit tests prove semantic state priority, repeated-event deduplication, cache reuse, independent playback, late-load disposal, and fallback.
5. The production build proves the loader and bundled asset path; the full MK-005 suite proves gameplay contracts did not regress.
6. Cross-platform acceptance inspects both render backends and the real network match on independent Mac and Windows environments. Two macOS tabs or only automated socket clients never satisfy the gate.

## Complexity Tracking

No constitution violation is required. Retaining small source/export binaries is justified because review and runtime must work without external services, every file remains far below regular-Git caps, generation is reproducible, and independent checksums prevent silent drift.
