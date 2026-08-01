# ADR-0006: Versioned Blender Fighter Asset Pipeline

**Status**: Proposed for review; implemented and evidence-backed in MK-006A

**Date**: 2026-08-01

## Context

ALE-340 requires proof of the complete art path for one original fighter while preserving provenance, browser budgets, authoritative gameplay boundaries, and both WebGPU/WebGL2 paths. No trusted Blender MCP, Blender installation, or Git LFS client was available. Connecting an arbitrary bridge or external model service would broaden permissions, introduce third-party code/content, and weaken reproducibility.

The runtime also needs two independently animated participants without loading the same GLB twice. A generated export must remain reviewable and tied to the exact artifact used for cross-platform evidence.

## Decision

Use official portable Blender 4.5.12 LTS from a checksum-verified, read-only temporary mount. Run only repository-owned Python through `--background --factory-startup`; allow no add-on, MCP/socket bridge, network request, credential, or output outside the declared prototype roots.

Retain one original source `.blend`, three original 512×512 PBR maps, two compact technical renders, one self-contained GLB, machine validation/provenance manifests, and safe platform evidence. Enforce per-file and total regular-Git caps; do not add LFS while the retained package remains below them.

Load the asset through a strict same-origin manifest and one scene-local cached Babylon `AssetContainer`. Instantiate independent skeleton/animation-group/material state for each participant. Animation is presentation-only and consumes existing authoritative transforms, action states, and deduplicated events; the capsule remains the failure/loading fallback.

Treat semantic rebuild validation and accepted-artifact identity separately. Blender 4.5.12 may serialize semantically identical index/normal data with a different BIN checksum. Validators must prove finite accessors and invariant inventory/bounds/weights/clips, while the exact GLB used for Mac/Windows evidence remains checksum-pinned. A different binary requires a new physical evidence run before acceptance.

## Consequences

- The art path is inspectable, reproducible without a credentialed service, and bounded to explicit repository outputs.
- Source, export, visual review, runtime contract, provenance, and evidence remain linked by versions and SHA-256 facts.
- One full load supports two independently animated instances and safe fallback without changing server/protocol/gameplay authority.
- Normal CI can validate retained outputs without Blender; clean source regeneration remains a documented local technical-art gate.
- Bitwise GLB reproducibility is not promised. A clean semantic rebuild can correctly fail the evidence-checksum gate until re-tested cross-platform.
- The current regular-Git decision applies only to the `7,123,182 B` prototype package. Roster-scale storage, compression, and LOD need later measured decisions.

## Alternatives considered

- **Third-party Blender MCP/remote bridge**: rejected because no trusted, scoped implementation was installed and it would add an unnecessary execution/network surface.
- **Paid/generated/licensed model source**: rejected because Owner approval, terms, credentials, cost, and redistribution provenance were not established.
- **Manual unversioned Blender editing**: rejected because it cannot prove a clean source-to-export workflow or machine validation.
- **Runtime procedural capsule only**: rejected because it does not prove mesh cleanup, PBR, rig, skinning, animations, GLB, or real asset loading.
- **Commit Blender/tool distribution or adopt LFS immediately**: rejected because the tool must not be redistributed and all retained binaries fit the frozen regular-Git caps.
- **Normalize evidence by accepting any regenerated checksum**: rejected because it would sever the connection between the reviewed binary and the physical cross-platform run.

## Evidence

- Full package: `specs/005-test-fighter-pipeline/`
- Machine asset report: `assets/fighters/prototype-vanguard/reports/validation-report.json`
- Cross-platform record: `tests/evidence/mk006a-2026-08-01.json`
- Runtime contract: `specs/005-test-fighter-pipeline/contracts/fighter-asset.md`
