# ADR-0007: First Roster Fighter and Presentation-Only Combat Feedback

**Status**: Proposed for review; implemented and evidence-backed in MK-006B when validation completes

**Date**: 2026-08-01

## Context

MK-006A proved a safe source-to-browser path on an original technical mannequin. ALE-342 requires a materially higher first roster-quality fighter plus compact impact presentation while preserving the accepted server-authoritative combat loop. Reusing or editing the frozen prototype scripts would invalidate prior evidence, separate mirror binaries would duplicate payload, and pausing simulation for hit stop would blur the authority boundary.

The first roster asset also creates a storage/LOD decision: higher topology, rig, textures, renders, and platform evidence must remain reviewable without silently adopting Git LFS or an external asset service.

## Decision

Create an independent project-authored `kestrel-vale` Blender package under the same checksum-pinned Blender 4.5.12 LTS offline safety boundary as ADR-0006. Preserve MK-006A source/scripts/artifacts unchanged. Export one self-contained GLB with a strict version-2 roster manifest, original 1024² PBR atlases, an extended but backward-mappable humanoid hierarchy, and 17 in-place presentation semantics.

Use the existing authoritative `amber`/`cyan` participant slots to select cloned per-instance material parameters from the same GLB. Add one-chevron/two-bars client marker shapes for non-color mirror readability; they have no collision or gameplay meaning.

Derive directional reactions, hit sparks, block cues, visual animation hold, camera response, and future-audio IDs only from existing replicated snapshots/actions and deduplicated combat-event sequences. Do not add a protocol or server field. Visual hit stop holds animation playback for at most 70 ms but never pauses the render loop, networking, inputs, snapshots, transforms, or results. Camera displacement is disableable, decays to zero, and is capped at 0.08 m / 90 ms.

Retain regular Git only when each binary is at most 10 MiB and the MK-006B binary diff is at most 20 MiB. Record cumulative fighter bytes. A breach blocks before commit for an Owner storage decision. Ship LOD0 only if exact Mac/WebGPU and Windows/WebGL2 two-fighter evidence passes the frame/load gates; otherwise produce LOD1 before acceptance.

## Consequences

- The project proves a separate roster content standard without modifying frozen MK-006A evidence or protected character content.
- Better face/hands/footwear/clothing, deformation, and authored motion consume more geometry/bones/decoded texture memory, but every increase has a hard browser and regular-Git cap.
- One source load still produces two independently recolored/animated/presented fighters and a capsule fallback.
- Compact presentation improves contact/result readability while server snapshots/events remain the only gameplay source of truth.
- Attack markers and audio IDs are presentation hooks, not timing/contact/audio implementation.
- Exact tested GLB bytes remain evidence-bound. A byte-different rebuild requires fresh platform evidence.
- A later fighter or production arena must re-evaluate cumulative storage, LOD, and performance rather than inheriting an unlimited exception.

## Alternatives considered

- **Upgrade `prototype-vanguard` in place**: rejected because the new result must not be a recolor/minor prototype edit and prior checksums/evidence must remain frozen.
- **Protected roster interpretation or extracted official content**: rejected by scope, rights, and originality requirements.
- **Separate GLB per palette**: rejected because it duplicates payload and risks geometry/animation drift.
- **Server-authored hit direction or effect messages**: rejected because current actor/target events and replicated poses are sufficient for client presentation.
- **Pause simulation/network for hit stop**: rejected because it can change authoritative outcomes and hide reconciliation issues.
- **Adopt Git LFS/external object storage immediately**: rejected without a measured threshold breach and Owner workflow decision.
- **Mandatory speculative LOD1**: rejected until the exact two-fighter browser run establishes need; explicit triggers remain mandatory.

## Evidence

- Full package: `specs/006-roster-quality-fighter/`
- Source/report/provenance: `assets/fighters/kestrel-vale/`
- Runtime contract: `specs/006-roster-quality-fighter/contracts/roster-fighter-contract.md`
- Cross-platform record: `tests/evidence/mk006b-2026-08-01.json`
