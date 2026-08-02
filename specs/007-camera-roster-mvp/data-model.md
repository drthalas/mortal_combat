# Data Model: Camera Controls and Four-Fighter Roster MVP

## Coordinate and identity conventions

- Horizontal world state uses metres on `x/z`; yaw is radians around +Y; pitch is radians with a documented sign convention.
- Camera basis is planar, normalized, and independent from fighter facing.
- Stable fighter IDs: `aster-rime`, `kestrel-vale`, `orun-coil`, `sena-gale`.
- Stable palette IDs: `primary`, `alternate`; participant slot marker remains `amber`/`cyan` and is not a fighter palette.
- Network and config values are finite, bounded, schema-validated, and versioned.
- Local asset paths are logical POSIX paths; private absolute workspace roots never enter tracked data or evidence.

## CameraControlConfig

| Field                                             | Rule                                               |
| ------------------------------------------------- | -------------------------------------------------- |
| sensitivity default/min/max/step                  | finite bounded scalar; local preference is clamped |
| yaw/pitch acceleration                            | positive radians/s²                                |
| yaw/pitch deceleration                            | positive radians/s²                                |
| yaw/pitch maximum speed                           | positive radians/s                                 |
| pitch minimum/maximum                             | finite ordered values inside `(-π/2, π/2)`         |
| distance/height/shoulder offset                   | finite bounded metres                              |
| target height/look-ahead                          | finite bounded metres                              |
| obstruction minimum distance/padding/restore rate | finite positive values                             |
| maximum frame step                                | finite, no more than 100 ms                        |

## CameraControlState

```text
pointerCaptured
targetYaw / targetPitch
currentYaw / currentPitch
yawVelocity / pitchVelocity
sensitivity
currentBoomDistance
```

Invariants:

- all values remain finite;
- yaw is normalized after every step;
- target/current pitch remain clamped;
- pointer release clears pending delta but preserves view direction;
- camera shake is sampled separately and cannot mutate aim/movement basis.

## Movement and attack intent

Movement input retains the protocol fields `move` and `facing`. `move` is normalized camera-relative world intent. `facing` is normalized planar camera forward.

Attack commands use strict variants:

```text
light { sequence, clientTime, action, facing }
heavy { sequence, clientTime, action, facing }
block_start { sequence, clientTime, action }
block_end { sequence, clientTime, action }
```

At light/heavy acceptance, the server calculates one `attackFacingTarget` no farther than the configured startup-turn cap from actual participant facing. It is mutable server-only state and cleared when the attack ends, round resets, reconnect resyncs, or room closes.

## FighterDefinition

| Field                                | Rule                                              |
| ------------------------------------ | ------------------------------------------------- |
| `fighterId`                          | one of four stable original IDs                   |
| `displayName`                        | original UI name                                  |
| `biography` / `archetypeDescription` | bounded original text                             |
| `archetype`                          | control/aggression/range/mobility semantic        |
| `assetManifestUrl`                   | same-origin safe URL to accepted base asset       |
| `profileId`                          | exact key in server-owned config                  |
| `proportions`                        | bounded per-axis presentation scale               |
| `silhouetteModule`                   | strict lightweight module ID/config; no collision |
| `palettes.primary/alternate`         | independent material values and preview facts     |
| `animationMap`                       | required 17-state mapping/fallback behavior       |
| `provenanceIds` / `budget`           | declared review/storage coverage                  |

Every identity references the same accepted Kestrel heavy source in MK-006C. Identity-specific modules are created at runtime and never become server geometry.

## FighterGameplayProfile

```text
profileId / fighterId / configVersion
movement { speed, acceleration, deceleration, turn speed/acceleration/deceleration }
resources { health, guard }
attackStartupTurnDegrees
light/heavy { windup, active, recovery, cooldown, range, arc, Health/blocked/Guard effects }
```

Invariants:

- resources remain exactly 100/100 in MK-006C;
- every field passes global safe minimum/maximum bounds;
- cooldown covers phases and blocked damage never exceeds full damage;
- server looks up profile by authoritative participant fighter ID;
- predicting client uses the profile sent in slice config and never selects its own unvalidated stats.

## SelectionState

Client-only state machine:

```text
browsing(fighterId, paletteId)
  → confirmed(fighterId, paletteId)
  → submitting
  → in_room(server-confirmed selection)
  → confirmed (deliberate lobby return)
```

- Changing browse focus does not mutate confirmed/server state.
- Create/join requires confirmed state.
- A server error returns to confirmed state with an actionable message.
- Reconnect/rematch keeps authoritative participant selection.
- Deliberate lobby return restores last confirmation for a new room action; the player may edit it.

## ParticipantSnapshot v3 extension

Add required:

| Field       | Rule                                     |
| ----------- | ---------------------------------------- |
| `fighterId` | strict stable ID accepted at create/join |
| `paletteId` | `primary` or `alternate`                 |

Retain `avatar` as authoritative seat/marker identity. Transform, action, resources, acknowledgements, score, and connection remain authoritative. A participant selection is immutable for room lifetime.

## Room and room summary v3

- Create requires a valid selection and stores it on participant zero.
- Join requires a valid selection and stores it on participant one before activation/countdown.
- Summary may expose creator `fighterId` and `paletteId`; it never exposes private session identity.
- Detail/snapshot exposes both locked participant selections.
- Countdown starts only after two valid participants exist; runtime load failure falls back client-side without changing the server selection.

## RosterManifest

```text
schemaVersion / rosterVersion / configVersion
baseAsset { manifest URL, GLB checksum/bytes }
fighters[exactly four]
localAssetManifestPath
provenancePath
budgets { newHeavyGitBytes=0, sharedLoadLimit=1, module limits }
```

Unknown fields/IDs, duplicate identities, unsafe URLs, missing palettes, duplicate modules without declared intent, invalid scale/value separation, or incompatible versions fail validation.

## LocalAssetManifest

| Field                        | Rule                                             |
| ---------------------------- | ------------------------------------------------ |
| schema/policy version        | strict supported version                         |
| logical root variable        | `MK_LOCAL_ASSET_ROOT` only                       |
| backup root variable         | `MK_LOCAL_ASSET_BACKUP_ROOT` only                |
| entries                      | stable unique logical paths                      |
| source path                  | optional tracked seed path; repository-relative  |
| bytes / SHA-256              | exact retained/local bytes                       |
| role / storage class         | source/runtime/review and local-only/frozen-seed |
| required for runtime/rebuild | explicit booleans                                |
| provenance ID                | required lookup                                  |

Verification reports only logical paths, counts, checksums, and pass/fail. It does not serialize resolved absolute roots.

## EvidenceRecord v7 extension

Adds safe fields for:

- exact-canvas Pointer Lock capture/release/error, relative-only deltas, exit attribution, environment signals, and input-map coverage;
- sensitivity/camera bounds/smoothing/obstruction observations;
- camera-relative direction and attack-turn/miss observations;
- four fighter/variant/selection/mirror inventory;
- authoritative selected IDs, profile IDs, events/resources/results per client;
- locomotion/transition/visual distinction review;
- local workspace/backup checksum coverage and zero-heavy-Git result;
- Mac/Windows graphics, FPS/load/correction/server rates and browser errors.

Forbidden: credentials, reconnect claims, private access commands, user profile data, absolute local asset roots, raw browser profiles, or credential-store content.
