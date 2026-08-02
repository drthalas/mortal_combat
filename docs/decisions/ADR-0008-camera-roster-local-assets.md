# ADR-0008: Camera Intent, Original Local Roster, and Local Asset Workspace

**Status**: Proposed for review; implemented and evidence-backed in MK-006C

**Date**: 2026-08-01

## Context

ALE-344 requires a Minecraft-style desktop camera/control baseline before roster expansion, then four original locally playable fighters, character select, mirror handling, server-authoritative profile differences, and physical Mac/Windows evidence. The regular-Git binary allowance remaining after MK-006B is too small for three more independent production sources/exports. Railway Bucket, Cloudflare, deployment, new dependencies, protected assets, and a final move/arena system are excluded.

The accepted MK-005 camera sampled movement through fighter-facing state. That coupling could preserve an obsolete basis while camera/fighter presentation changed. The first MK-006C Pointer Lock attempt also let blur/visibility handling explicitly exit lock. Both defects must be removed at their ownership boundary rather than hidden by reconciliation tolerance or visual smoothing.

## Decision

Use the exact arena canvas as the only Pointer Lock owner. Camera look accepts only `MouseEvent.movementX/movementY`; Babylon default camera inputs and Pointer Capture are disabled. Blur, visibility, leave, button release, and canvas boundary signals may clear held gameplay input and emit development telemetry, but they do not call `exitPointerLock()`. Native Escape or a real browser/system loss owns normal release; scene disposal may perform one reason-tagged explicit exit.

Maintain camera yaw/pitch independently from fighter facing. Every W/S/A/D sample constructs a normalized horizontal-yaw basis, while desired facing/attack intent is a separate vector. Protocol v3 carries normalized attack-facing intent and mandatory fighter/palette selection. The server validates selection, chooses the versioned fighter profile, caps startup turning to `12°`, and remains authoritative for movement, geometry, damage, Guard, KO, result, reconnect, and rematch. Client prediction/replay uses only the matching shared movement profile and does not relax reconciliation.

Implement `mk006c-roster-v1` as four original definitions—Aster Rime, Kestrel Vale, Orun Coil, and Sena Gale—over the exact accepted Kestrel Vale GLB/rig/animation inventory. Distinguish definitions with bounded instance-local proportions, procedural non-colliding silhouette modules, two value-aware palettes, deterministic seat markers, and bounded basic gameplay profiles. Use one actual-GLB preview scene and a latest-request gate. Invalid runtime content falls back to the existing playable capsule; invalid server selection is rejected atomically.

Keep new heavy work outside regular Git. A tracked manifest records logical source/runtime paths, exact bytes/checksums, provenance IDs, and future object keys. Two explicit, distinct environment-selected local roots form primary and backup copies. The verifier is read-only by default; sync repairs only declared missing/checksum-invalid entries through atomic copy/checksum/rename, rejects root/home/repository/identical/traversal/symlink targets, never deletes unknown content, and never prints absolute roots. This is not a cloud transport or deployment decision.

## Consequences

- Camera input, movement intent, fighter facing, presentation, and authority now have explicit non-circular ownership.
- The first capture/resume click cannot attack; LMB light, RMB hold block, and `E` heavy are active only while captured.
- Four local-MVP choices can complete the existing network match without trusting client-selected stats or adding final abilities.
- One heavy source minimizes payload and Git growth, but the other identities are bounded local-MVP presentations rather than unique production sculpts/animation sets.
- Separate preview and arena scene caches each load the source once. Instances remain independently materialized, animated, marked, presented, and disposed.
- Primary plus local backup protects the current Mac workspace but is not remote disaster recovery. A later authorized object-storage decision may preserve logical keys/checksums while replacing transport.
- Protocol v2 clients are intentionally incompatible with the mandatory selection/profile state in v3.

## Alternatives considered

- **Keep movement based on fighter facing**: rejected because it recreates the control feedback loop and unstable backward/strafe behavior.
- **Use absolute cursor coordinates, Pointer Capture, or edge turning**: rejected because none provides confined unlimited desktop look.
- **Release lock on blur/visibility/leave**: rejected because browser/OS boundary signals then become application-owned vertical-look exits.
- **Use Babylon camera inputs beside custom input**: rejected because two handlers can consume the same pointer stream.
- **Client-selected profile values or client-reported hits**: rejected because they violate the frozen authoritative model.
- **Create three new heavy binaries now**: rejected by the remaining regular-Git budget and the absence of an authorized object-storage workflow.
- **Adopt Git LFS, Railway Bucket, or Cloudflare now**: rejected as out of scope and not necessary for the one-source local MVP.
- **Add signature actions/projectiles for differentiation**: rejected because bounded basic profiles already prove the requirement without expanding combat scope.

## Evidence

- Full package: `specs/007-camera-roster-mvp/`
- Roster/provenance/local manifests: `apps/web/public/assets/roster/` and `assets/roster/`
- Physical record: `tests/evidence/mk006c-2026-08-01.json`
- Test report: `specs/007-camera-roster-mvp/test-report.md`
