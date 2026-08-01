# MK-006A Provenance and Redistribution Record

**Policy status**: Frozen before asset generation; verified against retained inventory 2026-08-01

The machine-readable source of truth is `assets/fighters/prototype-vanguard/provenance.json`. This document explains the review policy and expected inventory. No item with unknown or incompatible rights may enter the retained asset set.

## Content policy

- All fighter geometry, UVs, materials, textures, rig, weights, clips, renders, and pipeline scripts are authored specifically for this repository by the project/Codex workflow from numeric primitives and original direction.
- No official Mortal Kombat model, texture, animation, rig, audio, logo, promotional art, likeness, extracted package, or reverse-engineered file is used.
- No Street Fighter or other commercial game's model, screen, animation, or asset is copied.
- No paid service, API, stock marketplace, Mixamo, mocap library, scanned person, image-to-3D output, or licensed base mesh is used in MK-006A.
- Blender is a tool prerequisite, not redistributed project content. Its version, source URL, checksum, and GPL license family are recorded; the downloaded application is not committed.
- Existing Babylon.js/npm dependencies retain their accepted package licenses and lockfile. No dependency changes are planned.

## Required manifest fields

Each retained item records:

| Field            | Meaning                                                                            |
| ---------------- | ---------------------------------------------------------------------------------- |
| `id`             | Stable provenance entry ID                                                         |
| `path`           | Repository-relative retained file or tool reference                                |
| `category`       | source, texture, animation, export, render, evidence, script, or tool prerequisite |
| `origin`         | project-authored, deterministic-generated, existing-project, or external-tool      |
| `author`         | responsible project/workflow identity, not a third-party likeness                  |
| `creationMethod` | concise reproducible method and source script                                      |
| `sourceVersion`  | asset/pipeline/tool version                                                        |
| `license`        | license or project-content terms                                                   |
| `termsUrl`       | authoritative terms/license link where external                                    |
| `redistribution` | allowed, not-redistributed-tool, or forbidden                                      |
| `allowedUse`     | scoped purpose                                                                     |
| `sha256`         | required for each retained binary/file after generation                            |
| `notes`          | limitations or derivation facts                                                    |

## Retained inventory

| Category                                | Item                                       | Origin                                                 | Terms / redistribution                        |
| --------------------------------------- | ------------------------------------------ | ------------------------------------------------------ | --------------------------------------------- |
| Direction/specification                 | `specs/005-test-fighter-pipeline/*.md`     | project-authored                                       | repository documentation; allowed             |
| Blender scripts                         | `tools/blender/*.py`, README               | project-authored                                       | repository source; allowed                    |
| Independent validator                   | `tools/assets/validate-fighter-assets.mjs` | project-authored                                       | repository source; allowed                    |
| Fighter geometry/UV/rig/weights/actions | `prototype-vanguard.blend`                 | deterministic project-authored                         | original project content; allowed             |
| Texture atlases                         | three `prototype-vanguard-*.png` maps      | deterministic project-authored                         | original project content; allowed             |
| Runtime export                          | `prototype-vanguard.glb`                   | generated exclusively from the project-authored source | allowed                                       |
| Manifest/report                         | JSON files                                 | deterministic generated/project-authored               | allowed                                       |
| Turnaround/deformation renders          | PNG files                                  | generated from project-authored source                 | allowed                                       |
| Mac/Windows screenshots                 | five compact PNG captures                  | generated from the project runtime                     | allowed; no credentials/private UI            |
| Blender 4.5.12 LTS                      | temporary external tool                    | Blender Foundation                                     | GPL tool; not redistributed in repository     |
| Babylon.js/runtime packages             | existing lockfile dependencies             | accepted external package                              | Apache-2.0/MIT inventory inherited; no change |

## License snapshot policy

- For an external tool, record the official source URL, exact version/checksum, license identifier/family, access date, and that the binary is not redistributed.
- For a future external content asset, retain an immutable terms snapshot or stable official terms URL plus purchase/account decision before use. A marketing page or filename alone is insufficient.
- If terms prohibit public redistribution, model training, derivatives, or repository storage, the item is excluded unless the Owner explicitly chooses a different private artifact workflow.
- AI-generated output requires the service/model/version, input ownership, generation date, terms, redistribution statement, and source prompts/images; none is used here.

## Checksum and version policy

- SHA-256 is computed for every retained `.blend`, `.glb`, PNG, JSON manifest/report, and versioned script listed in the machine provenance manifest.
- Self-referential provenance/manifest files exclude their own checksum or place the checksum in the paired report to avoid an impossible recursive hash.
- Runtime manifest includes `assetVersion`, `pipelineVersion`, GLB checksum/bytes, and required inventory.
- A changed retained binary without a corresponding source/pipeline/report/version/provenance update fails review.

## Forbidden evidence

Never store API/PAT/OAuth tokens, SSH keys, reconnect claims, credentials, credential-store output, private remote access commands, user profile data, full local filesystem paths, or screenshots of unrelated applications. Device/browser/OS facts and the accepted LAN test role may be recorded in safe generalized form.

## Review assertions

- [x] All `12` retained binaries and all supporting scripts/manifests/evidence are covered by `24` provenance entries.
- [x] Every generated item names its versioned source script/input and SHA-256 where retained locally.
- [x] No external content or unknown-license texture/animation exists.
- [x] Blender 4.5.12 LTS is checksum-pinned and not redistributed.
- [x] Independent GLB inspection finds only project-authored geometry, four materials, three embedded maps, one skin, and fourteen project-authored actions.
- [x] Binary sizes comply with the regular-Git policy: `7,123,182 B` total, no file over its class cap, and no Git LFS pointer.
- [x] Secret/path scans and evidence inspection find no credential, private access command, user profile, or absolute asset path.
