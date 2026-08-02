# MK-006D Budgets

## Immutable gates

| Budget                        | Target / hard gate                                |
| ----------------------------- | ------------------------------------------------- |
| New regular-Git binary bytes  | target and hard result `0 B`                      |
| Legacy remaining Git headroom | 916,405 B; stop before staging a new binary       |
| Local heavy threshold         | 524,288 B                                         |
| Simulation / snapshots        | preserve 60 Hz / 20 Hz                            |
| Client frame rate             | target 60 FPS; no continuous sub-30 interval >5 s |
| Match-ready load              | p95 ≤15 s on physical clients                     |
| Existing hit stop             | ≤70 ms                                            |
| Existing shake                | ≤0.08 m for ≤90 ms before user scaling            |
| Active-client memory          | target ≤500 MiB                                   |

## Arena planning caps

- No external arena runtime binary bytes.
- Target ≤80 Babylon meshes after logical merging/instances, ≤16 materials, ≤100 approximate draw calls, and ≤150k procedural triangles.
- Estimated additional arena GPU allocation target ≤32 MiB.
- One key, one hemispheric fill, bounded emissive materials; shadow/atmosphere are optional degradation layers.
- Zero collision-bearing decoration and zero authoritative arena script.

### Measured implementation

| Metric                                      |    Actual |          Gate |
| ------------------------------------------- | --------: | ------------: |
| Procedural meshes / approximate draw calls  |   31 / 31 |    ≤80 / ≤100 |
| Materials                                   |         6 |           ≤16 |
| Procedural triangles                        |    17,020 |      ≤150,000 |
| Estimated arena GPU bytes                   | 490,736 B | ≤33,554,432 B |
| Boundary mismatches / decorative collisions |     0 / 0 |         0 / 0 |
| Arena runtime and new Git binary bytes      | 0 B / 0 B |     0 B / 0 B |

## VFX planning caps

- Critical effect lifetime ≤260 ms; cosmetic atmosphere separately bounded.
- At most one primary and one accent effect per authoritative identity.
- Target ≤8 concurrent critical/cosmetic effect objects and ≤256 live procedural particles.
- Critical contact must not cover either HUD resource bar or obscure both fighters.

## Audio planning caps

- Encoded Git audio bytes: `0 B`.
- Mono canonical PCM; total decoded package target ≤8 MiB.
- One ambient voice and at most eight concurrent SFX voices.
- Synthesis/unlock failures fall back to silence and never fail the match.

Measured package: `15` cues, `343,540 B` canonical decoded Int16 PCM, `0 B` encoded Git audio, one ambient voice cap, eight concurrent SFX cap, and checksum coverage for every recipe.

## Degradation order

Shadows → atmospheric motes/accent trails → postprocess/background complexity → optional audio voices. Never remove the playable boundary, fighter silhouettes, HUD, hit/block/Guard-break/KO cues, authoritative state, or networking.
