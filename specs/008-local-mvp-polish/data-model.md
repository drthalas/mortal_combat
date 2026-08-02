# Data Model: Production Arena and Local MVP Polish

## ArenaDefinition

| Field                   | Type                     | Rule                                                    |
| ----------------------- | ------------------------ | ------------------------------------------------------- |
| `schemaVersion`         | literal                  | `mk006d-arena-v1`                                       |
| `arenaId`, `version`    | string                   | Stable `broken-meridian` identity and revision          |
| `bounds`                | `{halfWidth, halfDepth}` | Must equal authoritative config `8 × 5`                 |
| `spawns`                | two planar points        | Inside bounds, non-overlapping                          |
| `cameraSafeRegion`      | planar bounds            | Contains playable bounds plus declared boom clearance   |
| `layers`                | array                    | Gameplay floor/boundary or non-authoritative decoration |
| `lighting`, `materials` | records                  | Bounded, named, original procedural values              |
| `fallback`              | record                   | Coherent required floor/boundary/light behavior         |
| `budgets`               | record                   | Mesh, material, draw, triangle, GPU and atmosphere caps |
| `provenancePath`        | logical path             | Repository-relative; never absolute/remote              |

## PresentationIdentity

`{matchId, sourceKind, sourceSequenceOrTick, cueRole, subjectId?}`. Equality of the canonical serialization means the cue was already consumed. Event-backed identities use authoritative `eventSequence`; phase-backed countdown/FIGHT/result identities use authoritative match identity plus phase/tick/result facts.

## PresentationCue

| Field                                               | Meaning                                                        |
| --------------------------------------------------- | -------------------------------------------------------------- |
| `role`                                              | light/heavy/block/Guard break/countdown/FIGHT/KO/result/accent |
| `vfxId`, `audioId`, `animationSemantic`, `uiMarker` | Optional fan-out targets                                       |
| `priority`                                          | Critical cues suppress cosmetic ones                           |
| `lifetimeMs`, `maxConcurrent`, `screenCoverage`     | Hard presentation bounds                                       |
| `hitStopMs`, `shakeMeters`, `shakeMs`               | Existing bounded feedback values                               |
| `accent`                                            | Frost/flame/storm/blade style only; never gameplay             |

## AudioCueDefinition

`id`, logical role, bus, one-shot/loop, bounded gain, voices, sample rate, frames, decoded bytes, deterministic recipe, canonical PCM SHA-256, generator/version, trigger ownership, provenance ID, and `silence` fallback. Runtime state is `locked | ready | suspended | failed | disposed`.

## PresentationSettings

`sensitivity`, `cameraShake`, `masterVolume`, `musicVolume`, `sfxVolume`, and `muted`. Stored input is parsed, finite-checked, clamped, and defaulted per field; settings never enter protocol/server state.

## AnimationTransitionRule

`from`, `to`, semantic priority, blend duration, easing, interrupt rule, one-shot identity requirement, terminal hold, and `rootMotion=false`. Later authoritative result may update UI while KO terminal hold remains visually readable.

## SceneReadiness

`loading | ready | fallback | failed` plus logical stage, optional progress, diagnostic code, arena version/checksum, and resource facts. Network receipt and authoritative simulation remain active in all states.

## LocalAssetRecord

Logical path, role, materialization (`tracked-seed | generated-local`), bytes, SHA-256, provenance ID, runtime/rebuild requirement, future object key, primary/backup status, and fallback. It must not contain an absolute root, credential, remote token, or symlink escape.

## PhysicalEvidenceRecord

Exact build/config/arena/VFX/audio identities; device/browser/graphics path; direct-LAN route; roster/palette/mirror/lifecycle coverage; authoritative agreement; FPS/frame/load/draw/material/GPU facts; audio unlock/playback; settings; safe screenshot reference/checksum; qualitative Owner findings; limitations and verdict.
