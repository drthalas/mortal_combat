# Contract: Roster Fighter Asset and Presentation

## Boundary

This contract extends the MK-006A client-content seam. It does not change WebSocket messages, server simulation, combat timing, collision, hit geometry, damage, Guard/Health, rounds, reconnect, rematch, or result authority.

## Manifest loading

1. The client fetches `/assets/fighters/kestrel-vale/manifest.json` from the current origin.
2. The parser rejects an unknown/missing key, invalid number, unsafe path, unknown animation semantic, duplicate action, missing budget, or remote/non-leading-slash GLB URL.
3. The loader caches the source container promise by manifest GLB URL and may fetch/load it once per scene/cache lifetime.
4. Every fighter receives an independent instantiated hierarchy, skeleton, animation-group set, cloned editable material set, marker, presentation state, and disposal lifecycle.
5. Parse/load/validation failure returns the accepted capsule fallback and a safe diagnostic without absolute path, credential, or remote content.
6. Completion after scene/cache disposal disposes the late source/container and creates no orphan instance.

## Required animation contract

| Semantic                                           | Loop | Source of selection                                                | Priority |
| -------------------------------------------------- | ---: | ------------------------------------------------------------------ | -------: |
| `idle`                                             |  yes | No movement/action/cue/outcome                                     |       10 |
| `forward`, `backward`, `strafeLeft`, `strafeRight` |  yes | Replicated velocity relative to facing                             |       20 |
| `turn`                                             |  yes | Replicated facing delta                                            |       30 |
| `block`                                            |  yes | Replicated `blocking` action                                       |       50 |
| `light`, `heavy`                                   |   no | Replicated authoritative attacking action                          |       60 |
| `blockedHit`                                       |   no | New authoritative blocked event sequence                           |       70 |
| `hitLeft`, `hitRight`                              |   no | New authoritative hit event plus relative replicated pose          |       80 |
| `guardBreak`                                       |   no | Replicated authoritative guard-break action                        |       85 |
| `knockout`                                         |   no | Replicated authoritative knocked-out action before terminal settle |       90 |
| `reset`                                            |   no | New authoritative round reset/countdown sequence                   |       95 |
| `victory`, `defeat`                                |   no | Replicated authoritative match-ended winner ID                     |      100 |

Every selection is presentation-only. All clips are in place. Attack markers can emit visual/audio-hook metadata but never contact or damage.

## Directional reaction rule

For an authoritative `hit` event with actor and target:

1. Read the latest replicated actor/target planar positions and target facing.
2. Compute the presentation-only signed 2D cross product between target forward and the target-to-actor direction.
3. Select `hitLeft` when the actor is on the target's left and `hitRight` otherwise; use a stable sequence-parity fallback only for the degenerate coincident-position case.
4. Do not add a protocol field or alter the event.

Contract tests cover both sides, the degenerate fallback, duplicate sequence suppression, and local/remote equality.

## Palette contract

- `amber` and `cyan` are protocol slot identifiers, not protected character identities.
- Both resolve to the same manifest and GLB.
- Editable skin/cloth/metal/accent material properties are cloned before mutation.
- Amber uses the `solid-chevron` marker and cyan uses `double-bars`; marker geometry is a small client-created presentation object, excluded from collision and hit geometry.
- Disposing or recoloring one instance cannot affect another instance or the source container.

## Impact presentation contract

For each strictly newer cue sequence:

- a normal hit creates one neutral compact starburst/flash at the interpolated contact midpoint;
- a blocked hit creates one distinct ring/chevron cue;
- light and blocked cues use no more than 45 ms visual animation hold and 0.04 m / 60 ms camera response;
- heavy hit uses no more than 70 ms visual animation hold and 0.08 m / 90 ms response;
- camera response decays to exact zero, never stacks above the manifest cap, and is exact zero when disabled;
- all effects self-dispose within 180 ms and are cleared on reset/scene disposal;
- the stable future-audio hook identifier is observed/telemetried but no sound asset or playback engine is added.

The scene continues snapshot application, anchor transforms, input sending, render-loop processing, and result handling during visual hit stop.

## Terminal and fallback contract

- Before `match_ended`, `knocked_out` maps to KO.
- At `match_ended`, the authoritative winner maps to victory and the other participant maps to defeat; the server result overlay remains the source of truth.
- Rematch/reset clears terminal/effect/hit-stop state before selecting reset/idle.
- Asset failure keeps both participants playable as capsules and retains all HUD/result behavior.

## Measured hard gates

- GLB: ≤20,000 triangles, ≤14,000 vertices, ≤5 primitives and materials, ≤8 MiB.
- Rig: ≤48 deform bones, ≤4 influences, zero unweighted/unknown/non-normalized/excess vertices.
- Textures: exactly three embedded 1024² maps, ≤12 MiB decoded total, ≤2 MiB each retained PNG.
- Source: ≤10 MiB; any retained binary ≤10 MiB; complete MK-006B binary diff ≤20 MiB.
- Runtime: exact one source fetch/load for two instances; fighter ready ≤2 s; target 60 FPS and no continuous sub-30 FPS interval over 5 s.
- Rights: 100% provenance coverage and no official/extracted/paid/credentialed/unknown-license input.
