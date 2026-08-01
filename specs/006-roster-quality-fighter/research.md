# Research and Decisions: First Roster-Quality Fighter

## Decision 1 — Original fighter identity

**Decision**: Use the replaceable project identity **Kestrel Vale** (`kestrel-vale`), a disciplined freight-ring marshal whose visual role is a grounded pressure fighter. The silhouette uses an exposed face and swept-back braided crest, an asymmetric raised left collar/scapular, a short split mantle, offset hip panels, broad articulated gloves, and wedge-soled high boots. No weapon, elemental motif, mask, franchise logo, signature ninja costume, fan, spear, lightning, ice, or fire language is permitted.

**Rationale**: The asymmetry, open face, layered workwear, and weighted lower silhouette materially separate the fighter from the symmetrical armored MK-006A mannequin and the four protected roster references while supporting readable close-range attacks.

**Alternatives rejected**:

- Recolor or remodel the Vanguard Prototype: cannot prove a roster-quality art pipeline or original identity.
- Interpret a protected first-version roster character: ALE-342 explicitly prohibits copied likeness/content.
- Weapon-led silhouette: introduces hit-geometry and special-move expectations outside scope.

## Decision 2 — Safe authoring workflow

**Decision**: Retain the accepted Blender 4.5.12 LTS portable, checksum-pinned, read-only tool boundary and add a separate versioned `roster_fighter_pipeline.py` workflow. Run background with factory startup, repository-root validation, allowlisted output directories, no network, no add-on/MCP, and an independent open-source validation pass.

**Rationale**: This is the already accepted MK-006A trust boundary and provides reproducible source/export facts without credentials, installation changes, paid services, or opaque remote generation.

**Alternatives rejected**:

- Blender MCP or third-party add-on: no bounded security/provenance advantage for deterministic project-authored geometry.
- AI/paid model service or marketplace asset: creates rights, credential, cost, and reproducibility risk.
- Modify MK-006A scripts in place: invalidates prior frozen script checksums and evidence.

## Decision 3 — Geometry, rig, and material tier

**Decision**: Target 12,000–18,000 triangles with a hard cap of 20,000; target at most 12,000 vertices with a hard cap of 14,000; at most five material slots/primitives; at most 48 deform bones and four influences. Use three original 1024² atlases—base color, tangent normal, and metallic/roughness—embedded in one GLB. Improve joint volume with semantic twist/deformation bones and model fingers/face/footwear as visible geometry rather than texture-only suggestions.

**Rationale**: This creates a measurable step above the 5,196-triangle, 20-bone, 512² prototype while remaining conservative for two simultaneous browser instances.

**Alternatives rejected**:

- Photoreal/scan tier: incompatible with browser budgets, provenance boundary, and phase duration.
- Keep the MK-006A topology/rig: would remain a technical prototype.
- More than three 1024² maps or more than five materials: little gameplay-distance value for disproportionate memory/draw cost.

## Decision 4 — Skeleton evolution and retargeting

**Decision**: Preserve semantic root/hips/spine/head/limb names under a new `KV_` namespace, add spine, toe, twist, and simplified finger deform bones, and document a one-to-one semantic map back to the MK-006A hierarchy. All runtime clips remain in-place and authoritative movement continues at the fighter anchor.

**Rationale**: A namespaced, backward-mappable hierarchy supports better deformation without coupling gameplay to the old prototype or changing root authority.

**Alternatives rejected**:

- Reuse `PV_` bone names: obscures asset identity and freezes prototype limitations.
- Root-motion locomotion: conflicts with authoritative transforms and reconciliation.
- Full facial/digit rig: outside gameplay-distance needs and the accepted bone budget.

## Decision 5 — Animation inventory and hit direction

**Decision**: Ship 17 runtime semantics: idle, forward, backward, strafe left, strafe right, turn, light, heavy, block, blocked hit, guard break, hit left, hit right, knockout, reset/get-up, victory, and defeat. Attack markers are presentation metadata only. Hit-left/right selection is derived client-side from the existing authoritative actor/target event plus snapshot poses; no protocol field is added.

**Rationale**: This covers every ALE-342 state, supplies directional reactions, and keeps hit decisions/timing entirely server-owned.

**Alternatives rejected**:

- A generic single hit clip: fails directional reaction quality.
- Add hit direction to protocol/server: unnecessary authority/API scope expansion.
- Motion capture library: external provenance and retarget quality risks; all clips are project-authored/refined.

## Decision 6 — Mirror variants

**Decision**: Use one GLB and clone materials/skeleton/animation state per instance. The existing authoritative `amber`/`cyan` slot identifiers select two high-value-separated palettes. A lightweight presentation marker uses one solid chevron for amber and two bars for cyan so identity remains readable in grayscale; it does not change fighter geometry or gameplay.

**Rationale**: This satisfies mirror readability without duplicating binary geometry and prevents mutable material state leaking between instances.

**Alternatives rejected**:

- Separate GLBs: duplicates the largest payload and can drift between variants.
- Color alone: inadequate for color-vision/grayscale review.
- Gameplay-model geometry differences: could imply collision differences and complicate one-asset proof.

## Decision 7 — Impact presentation and camera bounds

**Decision**: Derive one compact cue per new authoritative event sequence. Normal hits produce a short neutral starburst/flash; blocks produce a distinct ring/chevron cue. Visual-only hit stop pauses affected animation playback for at most 70 ms while snapshots, transforms, inputs, networking, and results continue. Camera shake is deterministic, decaying, capped at 0.08 m translation and 90 ms, never accumulates past the cap, and is disableable through the game UI/query setting. Cue metadata exposes stable future-audio IDs but plays no audio.

**Rationale**: These bounds improve contact readability without masking authority bugs, obscuring silhouettes, or introducing a full VFX/audio subsystem.

**Alternatives rejected**:

- Pause render loop or simulation: risks network/input/result drift.
- Unbounded impulse stacking: accessibility and camera stability risk.
- Elemental particles: could resemble protected motifs and exceeds compact-feedback scope.

## Decision 8 — LOD and browser budgets

**Decision**: Ship one LOD0 for this phase if both representative two-fighter paths meet the performance gate. Record LOD1 as a roster-scaling trigger when any representative client sustains below 45 FPS, GLB load exceeds two seconds, or cumulative roster geometry/textures exceed documented four-fighter projections.

**Rationale**: Building an unused LOD before measurements spends the one-fighter phase on speculative content; the explicit trigger makes deferral testable rather than implicit.

**Alternatives rejected**:

- Mandatory LOD1 now: adds model/export/runtime complexity before a measured need.
- Never plan LOD: unsafe for later four-fighter payload growth.

## Decision 9 — Binary and exact-artifact policy

**Decision**: Continue regular Git only if every retained file is at or below 10 MiB and the complete MK-006B binary diff is at or below 20 MiB. Record the cumulative fighter payload. Stop before commit for an Owner decision if either threshold fails. Every retained binary is SHA-256 pinned; cross-platform evidence names the exact tested GLB. A byte-different rebuild requires new evidence even if semantic validation passes.

**Rationale**: Git LFS was unavailable in MK-006A, and ALE-342 requires a reviewed policy rather than an implicit large-file exception.

**Alternatives rejected**:

- Install or enable LFS automatically: storage/workflow change requires Owner authority.
- Commit oversized regular-Git assets: creates permanent repository cost.
- Keep only generators and omit reviewable binaries: conflicts with source/runtime/evidence acceptance requirements.

## Decision 10 — Platform evidence route

**Decision**: Retry the physical Windows laptop first. If it is unreachable/unavailable, record the exact safe blocker and use the already accepted independent Windows VM with Edge-compatible Chromium/WebGL2. Mac evidence uses Chrome/WebGPU. Each browser uses an isolated profile/context and records its own renderer facts.

**Rationale**: This follows the explicit platform hierarchy and prevents two tabs on one host from masquerading as cross-platform proof.

**Alternatives rejected**:

- Mac-only WebGL2 emulation: not Windows evidence.
- Reuse MK-006A screenshots: not evidence for the exact new GLB/runtime diff.
