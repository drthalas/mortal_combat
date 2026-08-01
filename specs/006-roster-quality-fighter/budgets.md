# Asset, Runtime, and Binary Budgets

## Hard asset caps

| Metric                   | MK-006A reference | MK-006B target | MK-006B hard cap | Stop behavior         |
| ------------------------ | ----------------: | -------------: | ---------------: | --------------------- |
| Source/GLB triangles     |             5,196 |  12,000–18,000 |           20,000 | Build fails           |
| GLB vertices             |             3,298 |        ≤12,000 |           14,000 | Build fails           |
| GLB primitives/materials |                 4 |            4–5 |                5 | Build fails           |
| Deform bones             |                19 |          36–42 |               48 | Build fails           |
| Skin influences          |                ≤4 |             ≤4 |                4 | Build fails           |
| Texture maps             |            3×512² |        3×1024² |  exactly 3×1024² | Build fails           |
| Decoded textures         |             3 MiB |         12 MiB |           12 MiB | Build fails           |
| Individual texture PNG   |            <2 MiB |         <1 MiB |            2 MiB | Asset validator fails |
| GLB bytes                |         811,400 B |         ≤4 MiB |            8 MiB | Asset validator fails |
| Source `.blend` bytes    |       2,583,105 B |         ≤7 MiB |           10 MiB | Asset validator fails |
| Root translation / clip  |          ≤0.005 m |       ≤0.003 m |          0.005 m | Build fails           |
| Root yaw / clip          |             ≤0.5° |         ≤0.25° |             0.5° | Build fails           |

Geometry, file, and texture targets are quality guidance; hard caps are acceptance gates. A target miss can pass only when the hard cap and visible quality gate both pass and the variance is documented.

## Runtime caps

| Metric                          |                             Target | Hard acceptance gate                                                   |
| ------------------------------- | ---------------------------------: | ---------------------------------------------------------------------- |
| Source GLB fetch/container load |             1 for two participants | Exactly one successful full source fetch/load per cache lifetime       |
| Fighter ready time              |                          ≤2,000 ms | Must be measured and reported on both paths                            |
| Frame rate                      |                             60 FPS | No continuous sub-30 FPS interval >5,000 ms                            |
| Visual hit stop                 |   light/block ≤45 ms; heavy ≤70 ms | Animation presentation only; ≤70 ms; zero network/snapshot/input pause |
| Camera displacement             | light/block ≤0.04 m; heavy ≤0.08 m | ≤0.08 m, non-stacking, exact zero when disabled                        |
| Camera response lifetime        |                             ≤90 ms | Exact zero after decay and on reset/disposal                           |
| Impact object lifetime          |                            ≤180 ms | No retained effect after expiry/reset/disposal                         |
| Cue count                       |         one per new event sequence | Zero duplicate cue for repeated snapshot/event replay                  |

The runtime budget is evaluated with the existing waiting/combat/result HUD, two animated instances, palettes/markers, compact cues, and the existing primitive arena. No production arena or full VFX/audio load is included.

## LOD policy

LOD0-only is allowed for MK-006B when both graphics paths pass the runtime caps and the exact two-fighter scene sustains at least 45 FPS outside isolated shader/load warm-up. LOD1 becomes mandatory before roster scaling if:

- either path sustains below 45 FPS in the representative scene;
- fighter ready time exceeds two seconds;
- projected four-fighter geometry or decoded texture cost breaches the accepted architecture envelope;
- later arena/VFX cost removes the current headroom.

This phase does not add speculative LOD runtime code when the evidence does not trigger it.

## Regular Git / Git LFS policy

MK-006A established that Git LFS is unavailable and regular Git is acceptable for its `7,123,182 B` retained package. MK-006B keeps regular Git only under all of these gates:

1. Every retained binary is at most `10 MiB`.
2. Every retained PNG/WebP is at most `2 MiB`.
3. The complete MK-006B binary diff is at most `20 MiB`.
4. The cumulative fighter payload is measured and reported before review/publication.
5. Every binary has provenance and SHA-256 coverage; no accidental LFS pointer is accepted.

If any gate fails, stop before commit and request an Owner choice among Git LFS, object/release storage, or reproducible generation/download. Do not install LFS or silently increase a cap. A future second roster-quality fighter must revisit cumulative storage even if MK-006B passes.

## Measured results

| Metric                                |                          Actual |                 Target / cap | Result                               |
| ------------------------------------- | ------------------------------: | ---------------------------: | ------------------------------------ |
| Source / GLB triangles                |                 17,768 / 17,768 |      12,000–18,000 / ≤20,000 | Pass                                 |
| Source / GLB vertices                 |                  9,034 / 10,654 |        GLB ≤12,000 / ≤14,000 | Pass                                 |
| GLB primitives / materials            |                           4 / 4 |                     4–5 / ≤5 | Pass                                 |
| Deform bones / max influences         |                          38 / 2 |              36–42 / ≤48; ≤4 | Pass                                 |
| Textures / decoded bytes              |          3×1024² / 12,582,912 B |              exact / ≤12 MiB | Pass                                 |
| Largest retained PNG                  |                     1,662,411 B |   <1 MiB target / ≤2 MiB cap | Pass with documented target variance |
| GLB                                   |                     3,086,704 B |              ≤4 MiB / ≤8 MiB | Pass                                 |
| Source `.blend`                       |                     6,706,722 B |             ≤7 MiB / ≤10 MiB | Pass                                 |
| Root translation / yaw                | 0.000 m / 0.000° for every clip |    ≤0.003 m / ≤0.25° targets | Pass                                 |
| Two-instance source loads / fetches   |            1 / 1 on each client |                exactly 1 / 1 | Pass                                 |
| Ready time Mac / Windows              |                   75.2 / 924 ms |                    ≤2,000 ms | Pass                                 |
| HUD FPS Mac / Windows                 |                         60 / 60 |                    target 60 | Pass                                 |
| Longest sub-30 interval Mac / Windows |                    0 / 583.7 ms |                    ≤5,000 ms | Pass                                 |
| Hit stop / camera / camera-off        |         70 ms / 0.08 m / 0.00 m | ≤70 ms / ≤0.08 m / exactly 0 | Pass                                 |
| Duplicate presentation cues           |                               0 |                            0 | Pass                                 |

The largest PNG is the retained animation review sheet; it misses the soft `<1 MiB` target but is
below the explicit 2 MiB cap and preserves readable deformation/pose evidence. No runtime texture
exceeds 671,004 B.

Binary accounting includes source, GLB, textures, five review renders, and all seven platform
screenshots:

- MK-006B binary diff: `20,055,115 B` of the `20,971,520 B` cap (`916,405 B` headroom).
- Frozen MK-006A retained binary package: `7,123,182 B`.
- Cumulative fighter binary payload after MK-006B: `27,178,297 B`.
- Largest single file: source `.blend`, `6,706,722 B`, below the 10 MiB per-file gate.
- `git lfs version`: unavailable (`git: 'lfs' is not a git command`); no LFS pointer is present.

Regular Git remains acceptable for this phase because every hard gate passes and all retained
binaries receive exact SHA-256 provenance. LOD0-only is accepted: the physical Windows minimum of
23 FPS was an isolated 583.7 ms warm-up sample, not sustained load, and both HUDs settled at 60 FPS.
LOD/storage policy must be revisited before the next roster-quality binary package.
