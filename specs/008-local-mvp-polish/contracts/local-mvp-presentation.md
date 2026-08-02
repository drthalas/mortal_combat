# Contract: Local MVP Presentation Boundary

## Authority

- Server remains sole owner of movement, facing transition, collision, hit geometry, damage, Health, Guard, timers, rounds, KO, winner, reconnect, and rematch state.
- Client presentation consumes immutable snapshot/event facts. It cannot send a VFX/audio/animation result back as gameplay truth.
- Protocol v3 and current rates remain unchanged.

## Identity and deduplication

- Event cue identity uses `{matchId,eventSequence,role}`.
- Countdown/FIGHT/result identity uses `{matchId,phase,authoritativeTickOrResult,role}`.
- The same identity produces at most one VFX/audio/hit-stop/shake/one-shot emission per client.
- Repeated/out-of-order snapshots and reconnect state do not clear the ledger. A new match identity starts a new ledger.

## Arena

- Playable bounds are exactly `x ∈ [-8,8]`, `z ∈ [-5,5]`.
- Only floor and visible boundary describe gameplay space. Decoration is non-colliding and non-authoritative.
- Optional content failure returns a coherent arena; required bounds mismatch blocks readiness with a safe diagnostic.

## Audio

- UI cues may follow local UI actions. Combat, KO, round, victory, and defeat cues require authoritative identities.
- Audio unlock requires a real user gesture. Locked/failed/muted playback never blocks gameplay.
- Synthesis is deterministic and original; no remote request, protected input, or binary download is permitted.

## Animation and UI

- Animation remains in place and cannot move the gameplay anchor.
- Network processing continues through loading, hit stop, transitions, result overlays, visibility changes, and audio suspension.
- KO readability and result actions coexist; presentation timing never delays the authoritative result.

## Compatibility and degradation

- Critical HUD and hit/block state survive disabled shake, muted audio, reduced cosmetic particles, and optional arena failure.
- Degradation order is shadows → cosmetic particles/atmosphere → background/postprocess. HUD, authoritative state, boundary, and critical hit/block/KO cues remain.
