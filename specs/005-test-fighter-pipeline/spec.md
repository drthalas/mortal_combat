# Feature Specification: Original Test Fighter Art Pipeline

**Feature Branch**: `agent/mk-006a-art-pipeline`

**Created**: 2026-08-01

**Status**: Ready for Review

**Input**: Linear ALE-340 / MK-006A Description and Owner comments available on 2026-08-01

## Canonical Context and Scope

- Linear ALE-340 is the canonical source for this phase. No additional Owner comments were present when implementation began.
- Accepted product, intellectual-property, presentation, authority, and browser-runtime boundaries remain governed by the GDD, Technical Architecture, ADRs, and the merged MK-004/MK-005 SpecKit packages.
- This feature proves one complete visual-asset pipeline on one original, replaceable humanoid test fighter. It does not create any final roster fighter or scale the pipeline to the roster.
- The fighter is presentation only. Server-authoritative movement, hit geometry, damage, resources, round state, and match results remain unchanged.
- Readiness requires real evidence on Mac Mini Chrome/WebGPU and the physical Windows laptop Edge/WebGL2; the existing VM is allowed only after the laptop is proven unavailable.

## Clarifications

### Session 2026-08-01

- Q: May the prototype reproduce a final Sub-Zero, Scorpion, Raiden, or Kitana design? → A: No. It must be an original, internally replaceable archetype without copied likeness, costume, insignia, texture, animation, or extracted franchise asset.
- Q: May movement depend on animation root motion? → A: No. Every gameplay clip is in-place; server-authoritative transforms remain the only gameplay position source.
- Q: May a paid or credentialed 3D service be connected to accelerate the source model? → A: No. This phase uses only redistributable project-authored inputs unless the Owner separately approves cost, terms, and access.
- Q: Is a third-party Blender MCP mandatory? → A: No. A bounded, versioned local Blender-script adapter is the required fallback when no trusted MCP is available.
- Q: Does one local browser or two macOS tabs satisfy platform acceptance? → A: No. Both requested graphics paths on independent Mac and Windows environments must be observed.

## User Scenarios & Testing

### User Story 1 - Approve a reproducible visual direction and source path (Priority: P1)

As the Owner or reviewer, I can understand what the game's fighter art should look like, why one source-model path was selected, and whether every input is safe to redistribute and reproduce.

**Why this priority**: Modeling without an explicit direction, provenance, budget, and source decision creates expensive rework and legal uncertainty.

**Independent Test**: Review the visual-direction pack, source-option comparison, provenance manifest, binary policy, and pipeline instructions without opening the runtime; each decision has measurable constraints, alternatives, licensing status, and a reproducible path.

**Acceptance Scenarios**:

1. **Given** the accepted serious cinematic browser-fighter goal, **When** the visual-direction pack is reviewed, **Then** it defines stylization, silhouettes, proportions, material language, lighting, color separation, arena readability, hit readability, portrait direction, and browser limits without copying a protected game's content.
2. **Given** manual, generated, licensed-base, and hybrid source options, **When** the source decision is reviewed, **Then** anatomy, topology, rigging fit, PBR quality, provenance, cost, reproducibility, automation, and browser cleanup are compared consistently.
3. **Given** any source, texture, script, animation, or generated artifact, **When** the manifest is inspected, **Then** its author/source, license or terms, allowed use, version, checksum where applicable, and redistribution status are explicit.
4. **Given** a proposed binary artifact, **When** it is added to the repository, **Then** it complies with the documented file-size, generated/source, checksum, Git LFS, and continuous-integration policy.

---

### User Story 2 - Rebuild and validate one original fighter (Priority: P1)

As an art or technical-art contributor, I can use a bounded Blender workflow to recreate one optimized original humanoid fighter with clean geometry, materials, rig, skinning, animations, and a validated browser-ready export.

**Why this priority**: A written pipeline is unproven until one complete source asset passes through it and produces deterministic machine-readable validation.

**Independent Test**: Starting from the versioned project scripts and documented Blender version, regenerate the source scene, textures, export, renders, inventory, and validation report, then confirm the required geometry, rig, clip, material, path, checksum, and budget assertions.

**Acceptance Scenarios**:

1. **Given** the pinned Blender environment and repository scripts, **When** the build command runs from a clean source checkout, **Then** it produces the named source scene, texture set, GLB export, previews, manifest facts, and validation report without secrets, external add-ons, absolute asset paths, or unreviewed Python.
2. **Given** the source fighter mesh, **When** geometry validation runs, **Then** scale, axes, between-feet origin, normals, tangents, manifold status, hidden geometry policy, triangle/vertex/material/texture counts, and LOD decision meet the recorded budget.
3. **Given** the humanoid armature and skinned mesh, **When** deformation poses and automated validation run, **Then** hierarchy, naming, transforms, weights, and the shoulder, elbow, wrist, hip, knee, and foot areas have no critical failure.
4. **Given** the mandatory clip inventory, **When** every clip is inspected, **Then** stable names, loop policy, duration, in-place root behavior, attack timing alignment, and transition suitability are recorded and validated.
5. **Given** the final export, **When** it is parsed independently of Blender, **Then** required nodes, skin, joints, materials, textures, animations, orientation, scale, pivot metadata, and self-contained resource references are present.

---

### User Story 3 - Play the MK-005 combat loop with the fighter (Priority: P1)

As either participant, I see the original fighter instead of the capsule and its locomotion and combat presentation follows the existing authoritative match state without altering combat outcomes.

**Why this priority**: The pipeline is valuable only if the exported asset survives real engine loading, animation control, networking, and the full basic combat lifecycle.

**Independent Test**: Run two clients through waiting, movement in every direction, light, heavy, block, blocked hit, normal hit, KO, round reset, reconnect, and return; verify local and remote animation selection while existing authoritative state tests remain unchanged.

**Acceptance Scenarios**:

1. **Given** a supported client, **When** the arena loads, **Then** the GLB replaces the selected test fighter's capsule, required skeleton and animation groups are discovered, and the fighter uses the existing authoritative transform.
2. **Given** idle, forward/backward/strafe/turn movement, **When** authoritative snapshots and local prediction update, **Then** the corresponding in-place locomotion presentation plays smoothly without moving collision or hit geometry.
3. **Given** light, heavy, blocking, blocked-hit, normal-hit, KO, and reset states, **When** authoritative actions/events arrive, **Then** the matching clip is selected for local and remote fighters without changing hit decisions, timing, damage, or result authority.
4. **Given** more than one participant uses the same fighter asset, **When** both are instantiated, **Then** the full source is loaded once, reusable instances have independent animation state, and startup does not issue duplicate full-asset loads.
5. **Given** the asset is missing, invalid, or fails to initialize, **When** the scene continues, **Then** an intentional primitive fallback remains playable and the failure is observable without exposing internal or secret data.

---

### User Story 4 - Verify quality and budgets on both graphics paths (Priority: P1)

As the reviewer, I can inspect safe cross-platform evidence proving visual quality, animation coverage, network consistency, load behavior, and performance on the required Mac and Windows clients.

**Why this priority**: WebGPU-only or local-only success does not prove the accepted browser art pipeline or WebGL2 compatibility.

**Independent Test**: Execute the documented physical two-client scenario and inspect machine evidence plus representative renders/screenshots for both graphics paths, including load/cache facts, all mandatory states, frame observations, browser errors, and budget results.

**Acceptance Scenarios**:

1. **Given** the physical Windows laptop is reachable, **When** acceptance begins, **Then** Mac Mini Chrome/WebGPU and Windows Edge/WebGL2 run the real network combat scenario; a VM is not substituted for convenience.
2. **Given** either graphics path, **When** the fighter is visible through all required states, **Then** silhouette, materials, deformation, animation transitions, ground contact, scale, facing, and hit readability have no acceptance-blocking artifact.
3. **Given** two independently rendered fighters, **When** movement and combat events occur, **Then** both clients show matching local/remote state transitions and the authoritative Health, Guard, event order, KO, and result remain consistent.
4. **Given** the representative arena scene, **When** performance is observed, **Then** each client records load time, FPS/frame-time, graphics path, asset fetch count, browser errors, and measured asset budgets; sustained rendering below 30 FPS for more than five seconds fails acceptance.
5. **Given** a completed run, **When** evidence is reviewed, **Then** observed facts, screenshots, environment versions, deviations, known limitations, and unexecuted checks are clearly distinguished from targets.

### Edge Cases

- Blender is absent, a different patch is installed, or the pinned portable build cannot execute.
- A script is run with an output path outside the project asset root or a scene refers to an absolute local path.
- The source/export exceeds the regular-Git threshold while Git LFS is unavailable.
- A texture has the wrong color space, missing channel, unsupported encoding, or external URI.
- Geometry contains non-manifold edges, inverted normals, degenerate faces, hidden duplicates, unapplied transforms, or an off-centre pivot.
- A vertex has no deform weight, excessive influences, or a non-normalized weight sum.
- An animation group is missing, duplicated, misnamed, unexpectedly looped, or contains root drift.
- Two fighter instances accidentally share mutable animation playback state.
- A late asset load arrives after the participant leaves or the scene is disposed.
- Asset loading fails after one client has entered the arena.
- A hit event is repeated in snapshots, arrives during a transition, or is not retained in the recent event window.
- The browser loses WebGPU and must use WebGL2, or neither supported graphics path is available.
- The physical Windows device is unavailable and the fallback cannot provide an independent WebGL2 environment.

## Requirements

### Functional Requirements

#### Direction, provenance, and storage

- **FR-001**: The feature MUST include a Visual Direction Pack covering style, stylization/realism, silhouette, proportions, skin/clothing/metal/weapon material language, lighting/mood, color separation, arena readability, hit/VFX readability, portrait/UI direction, and browser constraints.
- **FR-002**: The direction MUST be original and MUST NOT reproduce a protected screen, final character model, costume, logo, texture, animation, or other extracted franchise asset.
- **FR-003**: The source research MUST compare manual Blender, image/multiview-to-3D, licensed base mesh, and hybrid workflows against the same anatomy, topology, rigging, texture, provenance, cost, reproducibility, automation, and optimization criteria.
- **FR-004**: The selected test fighter MUST be one original humanoid archetype whose display name and identity are replaceable configuration data and which is not a final roster member.
- **FR-005**: No paid service, purchased asset, credentialed external generator, or output with uncertain redistribution rights MAY be used without a separate Owner decision.
- **FR-006**: A provenance manifest MUST cover every authored, generated, bundled, and external element with source/author, creation method, license or terms, allowed purpose, redistribution state, version, and checksum where applicable.
- **FR-007**: Binary policy MUST define regular-Git thresholds, total feature asset budget, Git LFS availability/implications, source/generated/reproducible classifications, checksum/version handling, and CI behavior before binary assets are retained.

#### Blender pipeline and source asset

- **FR-008**: Blender MUST be the primary DCC and its exact validated version/platform MUST be recorded.
- **FR-009**: Automation MUST use either a reviewed safe Blender MCP/adapter or bounded versioned local Blender scripts; no unreviewed third-party code or secret may enter the Blender process.
- **FR-010**: The execution boundary MUST reject output outside the project asset roots and document permissions, inputs, outputs, network behavior, and setup commands.
- **FR-011**: Versioned automation MUST support scene construction or inspection, axis/scale/origin normalization, naming, texture generation or linking, mesh validation, rig validation, animation inventory, GLB export, representative renders, and a machine-readable report.
- **FR-012**: The source scene MUST be reproducible and retained with its exported artifacts under one documented asset structure.
- **FR-013**: Mesh validation MUST cover non-manifold geometry, degenerate faces, normals/tangents, hidden or redundant geometry, transforms, scale, orientation, origin/pivot, triangles, vertices, material slots, textures, and LOD policy.
- **FR-014**: Asset budgets MUST be derived from the representative two-fighter scene and measured browser/build facts; triangle, vertex, material, draw-call, texture dimension/memory, GLB size, source size, and load targets MUST be explicit.
- **FR-015**: Materials MUST follow a glTF-compatible PBR metal/rough workflow with correct color spaces, bounded material slots, and no missing, unknown-license, or absolute-path texture reference.

#### Rig and animation

- **FR-016**: The fighter MUST contain a stable humanoid bone hierarchy with predictable naming, normalized transforms, clean skinning, and no unweighted vertex.
- **FR-017**: Deformation evidence MUST cover shoulders, elbows, wrists, hips, knees, feet, and at least one combined combat pose without a critical collapse, inversion, or separation.
- **FR-018**: Gameplay root motion MUST be disabled; animation may never become the authoritative movement or hit-position source.
- **FR-019**: A retargeting strategy MUST define the stable skeleton/clip contract even when the prototype animations are authored directly.
- **FR-020**: The asset MUST include stable clips for idle, forward locomotion, backward locomotion, left/right strafe or an equivalent blend, turn/facing support, light, heavy, block idle, blocked hit, normal hit, knockout/fall, and get-up or round reset.
- **FR-021**: Every clip MUST declare loop policy, duration, timing purpose, root-drift result, and transition role; attack clips MUST visually align with existing authoritative windup/active/recovery timing without deciding hits.

#### Runtime integration

- **FR-022**: The browser MUST load the GLB through one asset pipeline and replace the capsule only after successful validation/instantiation.
- **FR-023**: The runtime MUST discover and validate the required skeleton and animation groups before using the model.
- **FR-024**: Local and remote fighters MUST present idle, forward/backward/strafe/turn, light, heavy, block, blocked-hit, normal-hit, KO, and reset states from existing simulation/action/event data.
- **FR-025**: The model and animation system MUST NOT change server collision, melee geometry, movement authority, damage, resource, event, round, or match contracts.
- **FR-026**: Loading MUST be lazy, cached, deduplicated for identical source assets, independently instantiated for each fighter, and safely cancelled or ignored after scene disposal.
- **FR-027**: A failed or incompatible asset MUST retain a functional primitive fallback and expose a safe diagnostic.
- **FR-028**: Fighter identity, asset URL, visual variant, clip map, and tuning-independent presentation metadata MUST be data-driven and replaceable without changing the authoritative protocol.

#### Validation and evidence

- **FR-029**: Automated checks MUST validate manifest schemas, checksums, GLB structure, nodes, skin/joints, animations, scale/orientation/pivot facts, materials/textures/paths, budgets, external references, provenance, licenses, and secrets.
- **FR-030**: Blender validation MUST produce machine-readable geometry, rig, weight, animation, material, file, and checksum facts and fail on acceptance-budget violations.
- **FR-031**: Existing MK-005 format, lint, strict typecheck, unit/contract/integration/network tests, builds, documentation links, JSON, dependency, secret, and `git diff --check` gates MUST remain passing.
- **FR-032**: Manual validation MUST cover silhouette, material readability, deformation poses, every movement direction, all required combat states, local/remote consistency, load/fallback, and transition artifacts.
- **FR-033**: Physical evidence MUST run on Mac Mini Chrome/WebGPU and Windows laptop Edge/WebGL2, using the VM only after an exact laptop blocker is recorded.
- **FR-034**: Evidence MUST record OS/browser/graphics path, fighter/asset versions, load time, fetch count, FPS/frame-time, state coverage, network combat consistency, browser errors, visual findings, and screenshots without credentials or private access data.
- **FR-035**: Each client MUST target 60 FPS and MUST sustain at least 30 FPS; an observed interval below 30 FPS for more than five seconds is a failed run.
- **FR-036**: The implementation MUST include a test report, traceability, known limitations, visual direction, source decision, asset pipeline, budgets, provenance, contracts, and representative render/in-game evidence.
- **FR-037**: Implementation MUST stop after one proven prototype and MUST NOT add other roster fighters, a production arena, final VFX/audio, finishers/gore, dynamic cloth/hair, facial dialogue, character select production UI, final balance, team modes, Railway hardening, or deployment.

### Key Entities

- **Test Fighter Definition**: Replaceable identity, asset location, visual variant, clip map, fallback, and presentation-only metadata.
- **Source Asset**: Versioned Blender scene and authored inputs from which runtime exports and evidence are produced.
- **Asset Manifest**: Stable machine-readable contract containing file inventory, checksums, budgets, dimensions, rig/clip requirements, provenance links, and runtime mapping.
- **Humanoid Rig**: Named hierarchy, bind/rest transforms, deform bones, weight constraints, root-motion policy, and retargeting contract.
- **Animation Clip**: Named in-place timeline with duration, loop policy, semantic state, timing markers, and validation results.
- **Runtime Fighter Instance**: One independently animated presentation instance attached to an authoritative participant transform.
- **Asset Validation Report**: Machine-produced source/export measurements and pass/fail findings tied to tool and asset versions.
- **Cross-Platform Evidence Record**: Safe facts and artifact references from Mac/WebGPU and Windows/WebGL2 runs.

## Success Criteria

### Measurable Outcomes

- **SC-001**: A clean checkout can regenerate or validate the `.blend`, textures, `.glb`, reports, and representative renders with the documented pinned Blender workflow and zero network/service credential requirement.
- **SC-002**: The provenance inventory accounts for 100% of retained source, generated, texture, animation, script, export, render, and evidence files, with no unknown or prohibited redistribution status.
- **SC-003**: Independent Blender and GLB validation finds every required mesh, material, skin/joint, and animation group; zero required field, file, texture, joint, or clip is missing.
- **SC-004**: Geometry, material, texture, source/export size, draw-call estimate, rig influence, root drift, and clip-duration measurements stay inside every accepted per-fighter budget.
- **SC-005**: Automated deformation checks and reviewed pose renders find zero critical shoulder, elbow, wrist, hip, knee, or foot defect.
- **SC-006**: In 100% of deterministic runtime state tests, idle, locomotion, light, heavy, block, blocked hit, normal hit, KO, and reset select the required animation without changing authoritative gameplay state.
- **SC-007**: Two instances share one full asset fetch/load result while retaining independent animation playback, and a forced load failure leaves a playable primitive fallback.
- **SC-008**: Mac Chrome/WebGPU and Windows Edge/WebGL2 each complete the real two-client waiting/movement/combat/KO/reset flow with matching authoritative Health, Guard, event order, and result.
- **SC-009**: Each required client path sustains at least 30 FPS throughout the observed representative fight, targets 60 FPS, records load time and asset fetch count, and reports zero acceptance-blocking browser or rendering error.
- **SC-010**: Representative source/turnaround/deformation/in-game evidence shows a readable original silhouette, stable ground contact, coherent PBR materials, and every mandatory state without a critical transition pop or unintended root displacement.
- **SC-011**: Existing MK-005 tests and repository quality gates pass without adding a paid dependency, protected asset, server combat change, Railway configuration, or deployment artifact.
- **SC-012**: Full diff and traceability review accounts for every changed file and confirms the feature contains exactly one original prototype pipeline plus required integration, tests, evidence, and documentation.

## Assumptions and Dependencies

- The merged MK-005 implementation and protocol version 2 are the runtime baseline; this phase does not redesign combat or locomotion.
- The repository currently contains no trusted Blender MCP and the Mac Mini has no installed Blender; a pinned official portable Blender build plus versioned project-owned scripts is the safe default adapter.
- The prototype may use intentionally stylized, authored geometry and textures rather than an external generated or licensed base, provided the result proves cleanup, rigging, skinning, animation, export, integration, and validation.
- Mobile hardware, facial animation, simulated clothing/hair, production-quality likeness, and final character-specific combat timing are outside this proof.
- The physical Windows laptop was attempted first but was unreachable through its saved host/address; the exact blocker and permitted independent Windows VM fallback are recorded in the evidence package.
- Publication begins only after Review ChatGPT records Accepted / Frozen for the unchanged review diff.

## Out of Scope

- Final Sub-Zero, Scorpion, Raiden, or Kitana models, likenesses, costumes, signature props, textures, or animation sets.
- Extracted official Mortal Kombat assets or copied assets/screens from any commercial fighting game.
- More than one prototype fighter or roster-scale automation.
- Production arena, character select, full portrait set, VFX/audio package, gore, finishers, dismemberment, facial dialogue, or lip sync.
- Special moves, Energy, combos, balance changes, new collision/hit geometry, rollback/rewind, 2×2/3×3, or other gameplay systems.
- Paid services/assets without Owner approval, new cloud storage, Railway hardening, deployment, or production operations.
