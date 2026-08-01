# Known Limitations and Deferred Scope

## Current implementation limitations

- The accepted artifact is LOD0-only. Physical Windows/WebGL2 briefly measured 23 FPS for
  583.7 ms during warm-up before the HUD settled at 60 FPS; this is below the five-second hard gate,
  but production arena/VFX work must re-evaluate headroom.
- MK-006B retained binaries use `20,055,115 B` of the `20,971,520 B` regular-Git phase cap.
  This phase passes with `916,405 B` headroom, but a second roster-quality package requires a new
  LFS/object-storage decision rather than reusing the limit.
- The existing MK-005 collision envelope permits close-range visual body overlap. Kestrel Vale does
  not change hit geometry, collision, protocol, or server authority, so collision redesign remains
  outside this art/presentation phase.
- The face and simplified fingers are modeled and skinned but have no production facial or
  per-finger performance rig. This is a deliberate roster-first readability level, not final
  dialogue/cinematic fidelity.
- Audio integration is metadata-only (`impact.light`, `impact.heavy`, `impact.blocked`); no sound
  asset is retained or played. Compact sparks/block cues intentionally remain presentation-only.
- Blender 4.5.12 emitted non-fatal NumPy matrix overflow/divide warnings and glTF sampler-duplication
  warnings during export. Independent retained-source reopen plus GLB accessor/finite/checksum
  validation passed with zero finding, so the warnings are recorded rather than suppressed.

## Explicitly deferred by ALE-342

- The other three fighters and any protected roster likeness/content.
- Production arena, production character select/portraits, or roster batch tooling.
- Special moves, projectiles, Energy, combo expansion, throws, parry/breaker, finishers, gore, and balance changes.
- Production facial rig, dialogue/lip sync, dynamic cloth/hair, full VFX/audio/music/voice package.
- New hit geometry, protocol/server authority, persistence, team modes, Railway hardening, or deployment.
- LOD1 unless the exact two-fighter evidence triggers the documented threshold.
- Storage migration or Git LFS adoption without an Owner decision.

Deferred work is not started in ALE-342 and is not implied by presentation hooks.
