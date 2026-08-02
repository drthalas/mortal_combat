# Research and Decisions: Production Arena and Local MVP Polish

## Decision 1 — Original procedural Broken Meridian arena

**Decision**: Implement one text-defined, procedurally built Babylon.js arena named Broken Meridian. The playable floor remains planar and exactly `halfWidth=8`, `halfDepth=5`, matching server authority. Visible rails/edge language align with those bounds; skyline ruins, storm horizon, landmarks, and parallax sit outside gameplay space and are explicitly non-colliding.

**Rationale**: The current server owns only X/Z planar movement and clamp. Procedural geometry provides a cohesive original stage with no new heavy binary and deterministic fallback.

**Rejected**: height-bearing ramps/steps (would create client/server collision ambiguity), downloaded marketplace arena (rights/dependency risk), extracted franchise art (forbidden), or a new physics service (scope expansion).

## Decision 2 — Strict manifests with coherent fallback

**Decision**: Arena, presentation, and audio use versioned JSON manifests with exact-key validators. Optional decorative failure falls back to a complete floor, boundary, light, and neutral atmosphere; required contract/bounds mismatch fails safely before combat readiness with an actionable logical diagnostic.

**Rationale**: A production-oriented local MVP needs auditability and predictable degradation without exposing local paths.

## Decision 3 — One authoritative presentation identity fan-out

**Decision**: Convert server event sequences and authoritative phase/tick transitions into stable presentation identities once, then fan out to VFX, audio, animation, and UI. Maintain ledgers across repeated snapshots and reconnect; reset only on a new authoritative match identity.

**Rationale**: Independent watchers could replay cues. Central identity ownership makes exact-once behavior testable and preserves gameplay authority.

**Rejected**: wall-clock-only cues, client hit inference, clearing ledgers on reconnect, or adding protocol events only for presentation.

## Decision 4 — Procedural bounded VFX

**Decision**: Extend the existing procedural hit spark/block ring system with data-driven light/heavy/block/Guard-break/KO/countdown/FIGHT/result cues and frost/flame/storm/blade style parameters. Preserve existing hit-stop and shake bounds and add strict particle/lifetime/concurrency/screen-coverage caps.

**Rationale**: Existing cues already consume authoritative events and dispose safely. Data-driven expansion avoids textures/binaries and keeps accessibility/fallback behavior explicit.

## Decision 5 — Deterministic original Web Audio synthesis

**Decision**: Define every required sound as an original numeric recipe in a strict JSON contract and synthesize mono PCM in memory with native Web Audio. Canonical Int16 PCM hashes, generator version, frames, sample rate, decoded byte budget, role, bus, gain, voices, authoritative trigger, and silence fallback are recorded.

**Rationale**: This is a real original audio package with reproducible provenance and 0 encoded Git bytes. Int16 hashes avoid cross-platform float differences.

**Rejected**: official/franchise audio, public downloads with uncertain terms, paid/credentialed generators, checked-in WAV/MP3, or adding an audio library.

## Decision 6 — Browser unlock and settings ownership

**Decision**: App owns one AudioEngine. The accepted start/continue/canvas or explicit UI interaction attempts `AudioContext.resume()`; locked audio queues no gameplay and falls back silently. Bounded master/music/SFX/mute settings use the current local-browser preference policy. UI navigation sounds are client actions; combat/result sounds require authoritative identities.

## Decision 7 — Explicit animation transition policy

**Decision**: Add semantic priority, interruption, eased blend duration, stable-loop, and one-shot identity rules. KO must remain readable before defeat/victory replacement; result UI may appear without forcing the animation controller past a newer terminal semantic. All clips remain in place.

**Rationale**: The current controller has the required inventory and cross-fades, but outcome priority can visually skip KO and linear transitions can pop.

## Decision 8 — Real preload and non-blocking UI polish

**Decision**: Scene readiness has `loading`, `ready`, `fallback`, and `failed` facts, shown within the existing match lifecycle while the network continues processing. Production UI keeps actionable state prominent and moves prototype telemetry to a development/details surface without removing test selectors.

## Decision 9 — Binary and local-storage policy

**Decision**: MK-006D adds 0 regular-Git binary bytes. The accepted MK-006C Kestrel primary/backup manifest remains frozen and verified. MK-006D records zero new heavy runtime entries unless a local-only review master is created; any such artifact must be checksummed under safe logical paths in two distinct ignored roots and never staged.

**Measured baseline**: 29 tracked binary files, 27,178,297 B cumulative; legacy headroom 916,405 B; local-heavy threshold 524,288 B; Git LFS unavailable.

## Decision 10 — Evidence and stop gate

**Decision**: Mac Mini supplies services, automation, health and LAN preview. Final evidence requires direct physical MacBook Chrome and physical Windows Edge/Chrome on the exact build. Screen Sharing/VM may diagnose but cannot satisfy the interactive verdict. If either physical route or Owner verdict is missing, status is not `Ready for Review`.
