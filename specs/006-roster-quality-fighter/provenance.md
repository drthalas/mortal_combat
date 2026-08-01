# Provenance and Rights Review

## Policy

MK-006B retains only original project-authored content, deterministic derivatives, technical evidence, and a checksum-pinned external tool prerequisite that is not redistributed. No official/extracted Mortal Kombat asset, protected likeness, marketplace content, scan, mocap pack, paid/credentialed service, unknown-license input, or external model/texture/audio/VFX asset is used.

The machine-readable canonical manifest is `assets/fighters/kestrel-vale/provenance.json`. This document explains the human review boundary; final counts and checksums are generated after the exact asset/evidence set stabilizes.

## Creation chain

```text
ALE-342 + project design rules
  → reviewed versioned Blender scripts
  → original numeric mesh / UV / texture / rig / actions
  → retained .blend + rendered review sheets
  → self-contained GLB + strict runtime manifest + validation report
  → Babylon presentation integration
  → Mac/WebGPU + Windows/WebGL2 screenshots and safe evidence JSON
```

Every derivative points back to the versioned scripts/source and exact tool version. No network access occurs during construction or validation.

## Tool prerequisite

- Tool: official Blender 4.5.12 LTS arm64, build `84afd5f785f7`.
- DMG SHA-256: `f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0`.
- License: Blender Foundation GPL-2.0-or-later tool distribution.
- Repository treatment: not retained or redistributed; mounted read-only outside the repository for the bounded build.
- Runtime inputs: no add-on, MCP, bridge, listener, account, credential, remote model, or downloaded content.

## Required coverage classes

| Class                                                      | Origin                                 | Redistribution    | Required exact coverage                 |
| ---------------------------------------------------------- | -------------------------------------- | ----------------- | --------------------------------------- |
| Blender scripts/wrapper/README                             | Project-authored source                | Allowed           | Repository path + SHA-256               |
| Source `.blend`                                            | Deterministic project-authored content | Allowed           | Path + SHA-256 + bytes                  |
| Base/normal/metal-rough textures                           | Numeric project-authored content       | Allowed           | Each path + SHA-256 + bytes             |
| Runtime GLB                                                | Blender derivative of project source   | Allowed           | Path + exact tested SHA-256 + bytes     |
| Runtime manifest/report                                    | Project metadata                       | Allowed           | Path + SHA-256                          |
| Concept/turnaround/wireframe/deformation/animation renders | Blender derivatives                    | Allowed           | Each path + SHA-256 + bytes             |
| Browser screenshots                                        | Recorded test evidence                 | Allowed           | Each path + SHA-256 + environment class |
| Evidence JSON and validation scripts                       | Project metadata/source                | Allowed           | Path + SHA-256                          |
| Blender distribution URL                                   | External tool only                     | Not redistributed | Version/build/URL/license/checksum      |

The provenance self-entry intentionally omits its own checksum. All other existing retained paths must be covered. The validator rejects an unknown redistribution state, missing license, absent retained-binary entry, secret-like value, absolute/private path, external GLB resource, and mismatched checksum.

## IP review

Kestrel Vale uses an exposed original face, asymmetric workwear collar/mantle, broad gloves, offset hip guard, and wedge boots. It carries no protected name, mask, costume silhouette, logo, weapon, signature prop, elemental motif, official animation, or copied texture. Amber/cyan are existing participant slot identifiers and do not claim protected character identities.

## Final coverage result

Final checksum-only refresh produced 35 provenance entries:

- 10 retained source/export/manifest/report/render records, including the checksum-free
  provenance self-entry;
- 3 original numeric texture records;
- 13 reviewed build/runtime/validation dependency records;
- 7 physical-client screenshot records plus 1 safe evidence-JSON record;
- 1 checksum-pinned, non-redistributed Blender tool prerequisite.

All 17 retained MK-006B binary files and every required script/report path are present in the
manifest with explicit license, allowed use, origin, author, redistribution state, and exact
SHA-256 where applicable. The strict validator recomputed every existing path and reported zero
missing entry or checksum mismatch. The exact GLB SHA-256 is
`a0d9c34b6b3074645c99e781839874ce32f8d5e21e6d40e4148f909f2eb0eae3`; both platform records
loaded its `3,086,704 B` payload once and instantiated it twice. The formatted runtime manifest
SHA-256 is `f8b1b8ccde54adfc193a73e1a560d4e4f271cc8b02d2b6f3e1718ee231814819`.

Final policy result: 100% retained-content coverage, zero official/extracted, paid/credentialed,
unknown-license, secret-bearing, absolute/private-path, or externally referenced runtime content.
