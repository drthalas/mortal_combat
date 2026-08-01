# MK-006A Test Report

**Status**: Ready for Review

**Date**: 2026-08-01

**Branch**: `agent/mk-006a-art-pipeline`

**Base**: `main` / `origin/main` at `9c12558d9c510c5987d563ceab0904cb5f13a091`

**Asset / pipeline**: `prototype-vanguard` `1.0.0` / `mk006a-blender-1`

## Outcome

Pass. One original, replaceable technical-art fighter completed the full direction → source → cleanup → rig → animations → GLB → Babylon.js → cross-platform evidence path. All hard asset/runtime budgets and mandatory semantic states pass. The implementation does not change authoritative combat, server protocol/config, dependencies, lockfile, Railway, deployment, roster, or final arena content.

Publication remains gated by a later unchanged-diff `Accepted / Frozen` review.

## Blender and asset validation

- Safe workflow: official portable Blender `4.5.12 LTS`, build `84afd5f785f7`, verified DMG SHA-256 `f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0`; read-only temporary mount, factory startup, repository-owned scripts, no add-on/MCP/network/credentials, and no redistributed Blender binary.
- Originality/provenance: anonymous stylized armored training athlete, built numerically from project-owned primitives and original textures. No official Mortal Kombat asset, commercial character likeness, paid service, stock asset, generator, Mixamo/mocap, or external content is present.
- Geometry: one logical skinned mesh, four GLB primitives/materials, `5,196` triangles, `3,298` exported vertices, `2.00 m` height, ground-between-feet pivot, no non-manifold edge, loose vertex, degenerate face, hidden export object, unapplied transform, external resource, or absolute asset path.
- Rig: `20` bones, `19` deform bones, maximum `1` influence, zero unweighted/non-normalized/excess-influence vertices.
- Materials: three original embedded `512×512` PBR maps; decoded budget `3,145,728 B`.
- Animation: fourteen exported actions; all thirteen runtime semantics are present and in place, with zero measured root translation/yaw drift. `PV_validation_poses` remains validation-only.
- Files: GLB `811,400 B`; source `.blend` `2,583,105 B`; `12` retained binaries total `7,123,182 B`; each file and the total comply with the frozen regular-Git caps. No Git LFS pointer is used.
- Independent validation decodes every numeric accessor, verifies finite values, required skinned attributes, normalized weights, inventory, checksums, paths, budgets, evidence links, and provenance.

### Reproduction finding

Clean Blender rebuilds produce identical GLB JSON chunks, animation/mesh/material/skin inventories, accessor facts, bounds, counts, and validator results, but Blender 4.5.12 does not serialize the BIN chunk bit-for-bit on every run. Observed variation is confined to index ordering in three accessors and six bytes in one normal accessor; no semantic value or visual/runtime contract changes. The exact GLB physically tested on both platforms is retained at SHA-256 `e06b2b925e40d629aa3f6abdb0d55df78547cc3221f76aaa45cb7726386ce214`. The wrapper intentionally fails its final evidence-checksum gate if a semantically equivalent rebuild has a different hash; it never silently relabels an untested export as accepted.

The final source-only Blender validation and independent validation both pass. Review sheets were regenerated at `960×480` RGB and are now `1,385,484 B` and `1,385,485 B`, below the frozen `2 MiB` per-image cap.

## Babylon integration

- A strict same-origin manifest loader rejects unknown keys and validates stable IDs, versions, checksum declarations, runtime inventory/budgets, root-motion policy, variants, and clip mapping; the independent validator binds the declarations to retained bytes.
- One scene-local in-flight/ready `AssetContainer` load is shared by the two fighters; each participant receives independent nodes, skeleton, animation groups, material accent, playback, and cleanup.
- The controller uses authoritative state plus deduplicated presentation cues only. Priority is KO → hit/reset presentation → attack → block → turn → facing-basis locomotion → idle, with bounded interruptible cross-fades and non-loop restart behavior.
- Capsules remain visible while loading and on any safe manifest/fetch/inventory/instantiate failure. Late completion after disposal creates no orphan instance.
- Safe DOM telemetry exposes graphics path, asset status/load/fetch/instance counts, measured bytes, and active semantic clips without secrets or local paths.
- Production build: initial chunk `292.22 kB / 89.18 kB gzip`; lazy scene `1,153.83 kB / 264.85 kB gzip`, within the frozen delta budget.

## Cross-platform evidence

The saved physical-laptop host did not resolve by mDNS; its last known `192.168.1.87` address timed out over SSH and returned no ICMP response. Per the Owner-approved fallback, the second client ran in an independent Windows VM (`Windows 11`, build `10.0.26100.4349`) using Edge 150 WebGL2 through an isolated test-only profile. No existing browser profile, credentials, or credential store was accessed.

| Observation                    |            Mac Mini |        Windows VM |
| ------------------------------ | ------------------: | ----------------: |
| Browser / graphics             | Chrome 150 / WebGPU | Edge 150 / WebGL2 |
| Asset ready                    |           `60.7 ms` |        `208.1 ms` |
| Full load / fetch / instances  |         `1 / 1 / 2` |       `1 / 1 / 2` |
| Final / minimum FPS            |           `60 / 46` |         `60 / 39` |
| Time below 30 FPS              |              `0 ms` |            `0 ms` |
| Acceptance console/page errors |                 `0` |               `0` |
| Correction p95                 |            `0.00 m` |          `0.00 m` |

Both clients saw all thirteen semantics: idle, forward, backward, left/right strafe, turn, light, heavy, block, blocked hit, normal hit, knockout, and reset. Ten-second backward input travelled `6.89 m` on Mac and `6.00 m` on Windows with zero reversal/tail jitter. A blocked light produced exactly Health `-2` and Guard `-10`; twelve heavy hits produced two KOs and one match result. Both clients observed the same `35` unique ordered events with zero payload/order/cross-client mismatch. Rematch, reconnect watermark `35 → 35`, lobby return, and room cleanup passed. Server rates were `59.993 Hz / 20.006 Hz`, maximum tick `2.845 ms`, with zero rejected messages.

Visual review passed silhouette, graphite/metal plus amber/cyan material separation, scale, facing, ground contact, joint deformation, in-place root behavior, and transitions. A separate intentionally aborted GLB request kept the capsule visible and movement playable; its four expected network/loader console errors are isolated from the zero-error acceptance run.

Evidence:

- `tests/evidence/mk006a-2026-08-01.json`
- `assets/fighters/prototype-vanguard/renders/turnaround.png`
- `assets/fighters/prototype-vanguard/renders/deformation-sheet.png`
- five safe in-game screenshots under `assets/fighters/prototype-vanguard/evidence/`

## Automated checks

Final recorded gates (rerun before handoff):

- Blender source validation and independent GLB/manifest/provenance/binary validation;
- Prettier, ESLint, strict TypeScript, all Vitest suites, and all production builds;
- npm/pnpm high-severity audit;
- JSON parsing, evidence shape, repository-local Markdown links, checksums, finite GLB accessors, licenses/provenance, secret/absolute-path, binary/LFS, dependency/lockfile, Railway/deployment, protected-content, roster/scope, and package-boundary checks;
- read-only Full SpecKit consistency analysis and `git diff --check`.

Exact command outcomes are recorded in the final ALE-340 handoff comment after the last rerun.

## Scope audit

The complete diff contains exactly one original test-fighter source/export/evidence package, versioned Blender/independent validators, presentation-only Babylon integration, evidence/schema/tests, Full SpecKit artifacts, and required living architecture/context/decision/log updates. It contains no final roster asset, copied/protected content, second fighter, final arena/VFX/audio, server gameplay/protocol/config change, runtime dependency or lockfile change, Railway/deployment configuration, secret, or unrelated refactor.

## Known non-blocking limitations

- The prototype deliberately uses low-poly technical-art anatomy, dominant regional weights, no face/hair/cloth/accessories, and no final roster identity.
- Close-range bodies may visually overlap inside the existing MK-005 collision envelope; redesigning collision is outside MK-006A.
- The result overlay partly obscures the terminal KO pose; both clients' sampled active clips, GLB inventory, in-place checks, and source deformation sheet still verify the state.
- The required physical laptop was unavailable, so the explicitly allowed Windows VM fallback was used.
- Blender export is semantically reproducible but not guaranteed bitwise deterministic; the exact cross-platform-tested artifact remains checksum-pinned.

## Review gate

`Ready for Review`. Do not commit, push, open a PR, merge, deploy, or begin the next fighter/content phase until Review ChatGPT records `Accepted / Frozen` for this unchanged diff.
