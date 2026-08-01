# MK-006A Traceability

**Direction**: ALE-340 requirement → specification → task → implementation/evidence.

| Requirement group                                         | Implementation                                                                                                                       | Evidence                                                                                                     | Status                                             |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Visual direction / originality, FR-001…FR-005             | `visual-direction.md`, `research.md`, one configurable `prototype-vanguard`; project-authored geometry/maps/actions                  | requirements checklist; turnaround; provenance; protected-content/scope audit                                | Verified                                           |
| Provenance / binary policy, FR-006…FR-007                 | `provenance.md`, `budgets.md`, `.gitattributes`, `.gitignore`, machine manifest/report                                               | 24 provenance entries; 12 binaries / `7,123,182 B`; checksum/license/secret/LFS/cap tests                    | Verified                                           |
| Blender safety / reproducibility, FR-008…FR-012           | pinned portable Blender 4.5.12 LTS; `tools/blender/`; factory-startup bounded outputs; no MCP/add-on/network                         | official DMG checksum/build log; source rebuild; source validator; semantic drift comparison                 | Verified; non-bitwise BIN serialization documented |
| Geometry / PBR / budgets, FR-013…FR-015                   | original normalized mesh, one UV, four glTF PBR regions, three embedded 512 maps                                                     | `validation-report.json`; independent GLB parser; turnaround; budget actuals                                 | Verified                                           |
| Rig / skin / animation, FR-016…FR-021                     | stable 20-bone `PV_` hierarchy, normalized skin, fourteen actions / thirteen runtime semantics, no root motion                       | hierarchy/weight/root-drift/accessor tests; deformation sheet; both-client state coverage                    | Verified                                           |
| Babylon loading / instances, FR-022…FR-023, FR-026…FR-028 | `fighter-definition.ts`, `fighter-asset-loader.ts`, scene-local cache, independent instances, data-driven variants, capsule fallback | loader/manifest unit tests; one load/fetch and two instances per client; forced-failure smoke                | Verified                                           |
| Presentation-only state mapping, FR-024…FR-025            | `fighter-animation-controller.ts`, `client-replica.ts`, `primitive-scene.ts`; authoritative transforms/state/events are read-only    | priority/crossfade/deduplication/root immutability tests; 13-state cross-client evidence; 35 matching events | Verified                                           |
| Automated validation, FR-029…FR-031                       | Blender validator, independent Node validator, fighter contract/package/documentation tests                                          | final format/lint/typecheck/test/build/audit/asset validation and `git diff --check`                         | Verified                                           |
| Manual/cross-platform evidence, FR-032…FR-036             | extended two-client evidence types/schema/harness and retained safe artifacts                                                        | Mac Chrome/WebGPU + allowed Windows VM Edge/WebGL2; visual review; performance/network/evidence record       | Verified; physical-laptop blocker recorded         |
| Stop condition, FR-037 / SC-012                           | one prototype only; review/publication task gates                                                                                    | complete diff and protected/server/dependency/Railway/roster scans; ALE-340 handoff                          | Verified                                           |

## Success-criteria evidence

| Criterion                              | Evidence                                                                                  | Status                                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| SC-001 / reproducible source           | pinned workflow, source `.blend`, versioned scripts, source and independent validators    | Verified semantically; Blender BIN byte order is explicitly non-deterministic |
| SC-002 / original direction and rights | visual/source comparison plus 24-entry provenance manifest                                | Verified                                                                      |
| SC-003 / geometry/material budgets     | `5,196` tris, `3,298` GLB verts, 4 materials, 3×512 maps, `811,400 B` GLB                 | Verified                                                                      |
| SC-004 / rig/deformation               | 20 bones, 19 deform, zero weight defects; deformation sheet and runtime views             | Verified                                                                      |
| SC-005 / animation inventory           | all 13 runtime semantics + validation action; zero root drift                             | Verified                                                                      |
| SC-006 / one load, two instances       | each client `load=1`, `fetch=1`, `instances=2`                                            | Verified                                                                      |
| SC-007 / fallback                      | intentionally aborted GLB preserved capsule and playable movement                         | Verified                                                                      |
| SC-008 / Mac path                      | Chrome 150 WebGPU, 60 final / 46 minimum FPS, 60.7 ms ready                               | Verified                                                                      |
| SC-009 / Windows path                  | Edge 150 WebGL2 on allowed VM, 60 final / 39 minimum FPS, 208.1 ms ready                  | Verified with recorded laptop blocker                                         |
| SC-010 / authoritative consistency     | 35 matching events, two KOs, one match result, zero mismatch/rejection, correction p95 0  | Verified                                                                      |
| SC-011 / evidence and report           | machine record, five in-game captures, two source renders, test report, known limitations | Verified                                                                      |
| SC-012 / scoped stop                   | no final fighter/arena, gameplay authority, dependency, Railway, deploy, commit, or push  | Verified                                                                      |

## Protected accepted evidence

| Prior contract                                | MK-006A verification                                                                                             |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| MK-004/MK-005 server-authoritative transforms | Model roots follow presentation transforms; all clips have zero root drift; protocol/server simulation unchanged |
| MK-005 light/heavy/block/hit/KO events        | Controller consumes snapshots and deduplicated events only; no client hit/damage decision                        |
| MK-005 WebGPU/WebGL2 support                  | Real GLB passed Mac WebGPU and independent Windows WebGL2 paths                                                  |
| MK-005 one-process/two-client scope           | One cached GLB/container yields two independent fighter instances                                                |
| ADR content/IP boundary                       | Only original project-authored source, maps, rig, clips, renders, and screenshots are retained                   |

All implementation-phase tasks T001–T046 are complete. Publication tasks T047–T052 remain unchecked and externally gated by `Accepted / Frozen`.
