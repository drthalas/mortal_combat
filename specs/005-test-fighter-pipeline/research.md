# Implementation Research: Original Test Fighter Art Pipeline

**Date**: 2026-08-01

## Decisions

### Blender version and automation boundary

**Decision**: Use the official Apple Silicon portable Blender `4.5.12 LTS`, build hash `84afd5f785f7`, from the Blender Foundation release archive. Pin the downloaded filename and SHA-256 `f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0`. Run it directly from a read-only mounted image in `--background` mode and execute only reviewed repository scripts.

**Observed environment**:

- No `blender` executable or Blender application was installed before the task.
- No trusted Blender MCP/tool was available to Codex.
- The official DMG checksum matched the official `blender-4.5.12.sha256` manifest byte-for-byte.
- The background executable reported Blender 4.5.12 LTS on Darwin arm64.

**Execution boundary**:

- No Blender add-on, MCP daemon, socket listener, credential, API key, arbitrary prompt-to-Python bridge, or external service is enabled.
- The pinned distribution stays outside the repository and is not copied into `/Applications`.
- Repository scripts resolve the repository root from their own reviewed location, reject writes outside allowlisted `assets/fighters/prototype-vanguard/` and `apps/web/public/assets/fighters/prototype-vanguard/`, and use no network operation.
- Inputs are project-authored constants and files; outputs are the scoped source scene, textures, GLB, report, and renders.

**Rationale**: This provides all required inspection/export/report operations with a much smaller permission surface than a third-party MCP. It is reproducible, offline after the official verified download, and inspectable in review.

**Alternatives considered**:

- Third-party Blender MCP: rejected because none was installed/trusted and adding a remote code-execution bridge would increase security and reproducibility risk without an ALE-340 requirement.
- Install Blender system-wide: rejected because the portable verified image is sufficient and leaves no lasting application mutation.
- Ad-hoc Python pasted into Blender: rejected because review, checksum, and clean-checkout reproduction require versioned scripts.

Primary references: [Blender requirements](https://www.blender.org/download/requirements/), [Blender command-line arguments](https://docs.blender.org/manual/en/latest/advanced/command_line/arguments.html), and [Blender glTF exporter](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html).

### Source-model option comparison

Scores use 1 (poor/high risk) to 5 (strong/low risk). Cost is scored for no-cost suitability. Cleanup is scored for low browser-optimization effort.

| Option                           | Anatomy | Topology | Rig fit | PBR starting point | Provenance | Cost | Reproducibility | Automation | Browser cleanup | Total / 45 |
| -------------------------------- | ------: | -------: | ------: | -----------------: | ---------: | ---: | --------------: | ---------: | --------------: | ---------: |
| Fully manual/procedural Blender  |       3 |        5 |       5 |                  4 |          5 |    5 |               5 |          5 |               5 |     **42** |
| Image/multiview-to-3D service    |       3 |        2 |       2 |                  3 |          2 |    2 |               2 |          2 |               1 |     **19** |
| Licensed humanoid base mesh      |       5 |        4 |       5 |                  3 |          3 |    3 |               3 |          3 |               4 |     **33** |
| Generated/base → Blender cleanup |       4 |        3 |       4 |                  4 |          2 |    2 |               3 |          3 |               3 |     **28** |

**Decision**: Author the prototype entirely in Blender through reviewed procedural/manual construction scripts.

**Rationale**:

- It has zero third-party content, licensing ambiguity, account, payment, network, or service reproducibility risk.
- Topology, material slots, rig regions, scale, pivot, and budgets are controlled before export rather than repaired after generation.
- The modest anatomy score is acceptable for a deliberate stylized technical-art prototype whose purpose is pipeline proof, not a final roster likeness.
- It is the only option reproducible end-to-end in a clean environment without an Owner purchase or credential decision.

**Deferred alternatives**:

- A licensed base may be evaluated later for final anatomy quality after the Owner approves supplier/terms and the prototype skeleton/manifest contract is accepted.
- Image/multiview generation remains a research input only. No service output or terms are introduced here.
- Mixamo or external mocap is unnecessary because the bounded clip set can be authored in-place and its provenance remains simpler.

### Original prototype direction

**Decision**: Create `prototype-vanguard`, a stylized arena test athlete with an open, abstracted human face, asymmetric left shoulder armor, segmented forearm/shin protection, compact utility belt, and configurable amber/cyan accent panels over graphite cloth and brushed metal.

**Rationale**: The broad/offset shoulder, tapered torso, readable gloves/boots, and color accents stay legible in the current distant camera while avoiding ninja masks, elemental motifs, conical hats, fans, harpoons, franchise logos, and final roster costume language. The internal display name is data, not lore or protocol identity.

### Geometry and LOD strategy

**Decision**: Use one primary skinned mesh with four PBR material regions and one armature. Keep the first prototype under 12,000 triangles/8,000 vertices and four skinned material draw calls. Defer a second LOD because the representative scene contains only two cached instances and both physical graphics paths must first prove 60/30 FPS and memory/load budgets.

**Rationale**: A prematurely authored LOD would add a second topology/weight/animation validation surface. If the measured two-fighter scene misses the floor, exceeds 16 ms GPU frame observation, or future participant counts grow, a generated/reviewed LOD becomes a triggered follow-up rather than hidden scope.

### PBR and texture strategy

**Decision**: Generate three original 512×512 atlas maps: sRGB base color, linear normal, and linear metallic/roughness. Four material slots reuse regions from the same maps. GLB embeds all images so runtime has no external texture request or absolute path.

**Rationale**: One small atlas set demonstrates UV and glTF PBR/color-space behavior while staying below 4 MiB decoded RGBA memory. It supports cloth, skin, metal, and accent surface language without sourced photographs or unknown-license textures. KTX2/Basis compression is deferred because no compressor is installed, the uncompressed-memory budget is already bounded, and one embedded prototype must establish baseline facts before adding tooling.

### Rigging, weights, and retargeting

**Decision**: Use a stable `PV_` humanoid hierarchy rooted at `PV_root`, with hips/spine/chest/neck/head, paired clavicle/upper-arm/forearm/hand, thigh/shin/foot chains, and non-deforming control/root bones excluded from skin influence. Procedural regions receive normalized deterministic weights with no unweighted vertex and a maximum of four influences; the prototype initially uses one dominant influence per rigid/stylized body region.

**Rationale**: Deterministic weights make failure measurable and keep the low-poly armor silhouette stable. The named humanoid semantic map, not Blender object IDs, is the retarget contract for later assets. Final character deformation refinement may introduce blended joint loops without changing runtime clip semantics.

### Animation inventory and root motion

**Decision**: Export fourteen semantic in-place clips:

| Semantic key           | GLB action               | Loop                | Intended duration |
| ---------------------- | ------------------------ | ------------------- | ----------------: |
| idle                   | `PV_idle`                | yes                 |             2.0 s |
| forward                | `PV_locomotion_forward`  | yes                 |             0.8 s |
| backward               | `PV_locomotion_backward` | yes                 |             1.0 s |
| strafe left            | `PV_strafe_left`         | yes                 |             0.9 s |
| strafe right           | `PV_strafe_right`        | yes                 |             0.9 s |
| turn                   | `PV_turn`                | yes                 |             0.8 s |
| light                  | `PV_attack_light`        | no                  |           0.417 s |
| heavy                  | `PV_attack_heavy`        | no                  |           0.900 s |
| block                  | `PV_block_idle`          | yes                 |             1.0 s |
| blocked hit            | `PV_hit_blocked`         | no                  |           0.350 s |
| normal hit             | `PV_hit_normal`          | no                  |           0.450 s |
| KO/fall                | `PV_knockout`            | no                  |           1.200 s |
| get-up/reset           | `PV_round_reset`         | no                  |           0.850 s |
| bind/deformation proof | `PV_validation_poses`    | no/runtime-disabled |             2.0 s |

Root translation and root yaw remain zero in every gameplay clip. Light/heavy key poses align with MK-005 windup/active/recovery totals, but the server remains the only hit/timing authority.

### GLB export and runtime loading

**Decision**: Export one binary GLB with meshes, skin, materials/images, and all actions. Use Babylon's module-level `LoadAssetContainerAsync`, then `AssetContainer.instantiateModelsToScene` for participant instances. Cache one in-flight/resolved container per scene and asset URL; clone animation state per instance.

**Rationale**: `AssetContainer` exposes animation groups and reusable instantiation without duplicate network loads. GLB keeps review/runtime resources self-contained and Vite serves it as a lazy public asset rather than adding it to the JavaScript chunk.

Primary reference: [Babylon.js importing assets](https://doc.babylonjs.com/features/featuresDeepDive/importers/) and [`AssetContainer` API](https://doc.babylonjs.com/typedoc/classes/BABYLON.AssetContainer).

### Binary and Git LFS policy

**Observed**: `git lfs version` is unavailable. GitHub recommends small Git objects and enforces a 100 MiB single-object limit; LFS adds pointer/client/billing behavior.

**Decision**:

- Keep only the reproducible final `.blend`, runtime `.glb`, authored 512 maps, compact renders/evidence, manifests, and reports.
- Regular-Git maximum: 10 MiB per binary, 20 MiB total retained MK-006A binary payload, and 2 MiB target GLB. Any breach stops for Owner decision before staging.
- Mark binary extensions in `.gitattributes`; do not add LFS pointers while the client is unavailable and every file is well below the policy.
- Pin SHA-256 in manifests/reports and validate tracked output. CI/test does not download Blender or LFS content; it validates checked-in assets with Node/Vitest. Reproduction is an explicit Blender-enabled manual/local gate.
- Exclude caches, intermediate renders, unpacked glTF, downloaded Blender, temporary files, and proprietary output.

**Escalation trigger**: Any source/export >10 MiB, total asset set >20 MiB, a need for non-reproducible large binaries, or roster-scale growth requires a separate Owner decision among Git LFS, release/object storage, or reproducible download/generation.

Primary references: [GitHub LFS behavior](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage), [repository limits](https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits), and [LFS billing](https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-git-large-file-storage/upgrading-git-large-file-storage).

### Evidence path

**Decision**: Extend the existing isolated Mac Chrome + physical Windows Edge CDP harness. Record graphics path, GLB fetch count/bytes, asset-ready time, active semantic clip, load/fallback errors, FPS, state/event agreement, and screenshot paths while excluding session/reconnect/access secrets.

**Rationale**: It preserves the accepted physical-device hierarchy and exercises the real MK-005 network/combat flow. Headless Windows Edge is independent physical WebGL2 rendering, but human Windows input feel remains a disclosed limitation unless an interactive route becomes available.

## Resolved Questions

| Question                               | Resolution                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------- |
| Trusted Blender MCP available?         | No; use bounded offline versioned scripts.                                                |
| Need an external source model?         | No; fully project-authored procedural/manual source wins the scored comparison.           |
| Need paid services or API credentials? | No.                                                                                       |
| Root motion allowed?                   | No; all gameplay clips are in-place.                                                      |
| Git LFS required now?                  | No; it is unavailable and measured outputs must stay under strict regular-Git caps.       |
| Need KTX2 or LOD now?                  | No; establish measured two-fighter baseline first, with explicit triggers for later work. |
| Need server/protocol changes?          | No; art presentation consumes existing MK-005 state/events.                               |
| Need more than one fighter?            | No; exactly one original replaceable prototype.                                           |

## Remaining Evidence Facts

- Actual geometry/file/material/texture/weight/root-drift values are written by the Blender/GLB validators after generation.
- Actual Mac/Windows asset-ready time, fetch deduplication, FPS, browser versions, and visual findings are evidence fields, not pre-claimed outcomes.
- Final Ready for Review status depends on the physical Windows path or the explicitly permitted, documented VM fallback.
