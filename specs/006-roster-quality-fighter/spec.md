# Feature Specification: First Roster-Quality Fighter

**Feature Branch**: `agent/mk-006b-roster-fighter`

**Created**: 2026-08-01

**Status**: Draft

**Input**: Linear ALE-342 / MK-006B Description and Owner comments available on 2026-08-01

## Canonical Context and Scope

- Linear ALE-342 is the canonical source for this phase. No Owner comments were present when work began.
- The feature starts from merged MK-006A and reuses its accepted safe Blender/script, manifest, caching, fallback, provenance, and authority boundaries.
- Exactly one original roster-quality fighter is produced. It is not a technical mannequin, a recolor of `prototype-vanguard`, or a protected Mortal Kombat character/likeness.
- The fighter is a presentation/content upgrade over the unchanged MK-005 server-authoritative movement, hit geometry, damage, resources, round, reconnect, rematch, and result behavior.
- Readiness requires inspectable concept/model/deformation/runtime evidence plus independent Mac Chrome/WebGPU and Windows Edge/WebGL2 proof. The physical Windows laptop is preferred; VM fallback is allowed only after confirmed unavailability.
- Publication is not part of the implementation handoff. Work stops at `Ready for Review`; the accepted/frozen follow-up triggers commit, push, PR, checks/review, ordinary merge, and `main` sync.

## User Scenarios & Testing

### User Story 1 - Review an original roster identity (Priority: P1)

As the Owner or art reviewer, I can evaluate one coherent fighter identity from all sides and distinguish it from both the MK-006A prototype and protected commercial characters.

**Why this priority**: A roster-quality model cannot be judged or safely produced without a frozen silhouette, costume/material language, gameplay temperament, and originality boundary.

**Independent Test**: Review the front/side/back concept sheet, silhouette study, material notes, palette rules, biography/config identity, and IP comparison before approving production geometry.

**Acceptance Scenarios**:

1. **Given** the accepted serious browser-fighter direction, **When** the concept pack is reviewed, **Then** it presents a unique original silhouette, readable temperament, clothing/armor/accessory logic, face/hands/footwear intent, and front/side/back proportions.
2. **Given** the prior Vanguard Prototype and the protected roster references, **When** silhouettes and costume language are compared, **Then** the new fighter is neither a recolor nor a copied likeness, outfit, logo, signature prop, texture, pose, or franchise shorthand.
3. **Given** a mirror match, **When** both palette variants are viewed under gameplay lighting and in grayscale, **Then** participants remain distinguishable without duplicating geometry or relying on color alone.

---

### User Story 2 - Inspect roster-quality model, rig, and motion (Priority: P1)

As a technical-art reviewer, I can rebuild and inspect one materially improved fighter whose anatomy, face, hands, clothing, footwear, topology, skinning, deformation, and authored fighting motion meet the documented browser-first bar.

**Why this priority**: The phase exists to prove that the accepted pipeline can move from a technical prototype to a reusable production-content standard.

**Independent Test**: Run the bounded build/validation workflow, inspect the source, wireframe, turnaround, deformation sheet, animation inventory, and exported artifact, and verify all measured quality and budget gates.

**Acceptance Scenarios**:

1. **Given** the reviewed versioned workflow, **When** the fighter is rebuilt, **Then** it produces one original source scene, authored textures, representative renders, machine report, and self-contained runtime asset with complete provenance.
2. **Given** the model at neutral and combat poses, **When** anatomy/topology are inspected, **Then** the face, fingers/hands, footwear, joint loops, clothing layers, and silhouette are visibly more resolved than MK-006A without acceptance-blocking clipping.
3. **Given** the humanoid rig, **When** shoulders, elbows, wrists, spine, hips, knees, ankles, hands, and combined combat poses are exercised, **Then** weights remain normalized and no critical collapse, inversion, detachment, volume loss, or hard clipping occurs.
4. **Given** the mandatory motion inventory, **When** clips are reviewed, **Then** locomotion, turn, light, heavy, block, two directional hits, KO, reset, victory, and defeat have readable anticipation/contact/recovery, stable feet, smooth interruption, and no unintended root displacement.

---

### User Story 3 - Play an authoritative match with production presentation (Priority: P1)

As either player, I see the roster fighter, correct mirror palette, polished current combat-state motion, compact hit/block feedback, and bounded camera response while the server remains the sole gameplay authority.

**Why this priority**: A high-quality source asset is not accepted until it survives real local/remote state mapping and improves combat readability without changing outcomes.

**Independent Test**: Run two clients through room creation/join, waiting, all movement directions, light/heavy/block/hits/KO/result, rematch, reconnect, return, mirror variants, disabled camera shake, and forced asset failure.

**Acceptance Scenarios**:

1. **Given** two participants use the same fighter, **When** the arena loads, **Then** one full source load produces two independent instances with two distinct palette variants and a working primitive fallback.
2. **Given** authoritative locomotion and action state, **When** local and remote presentation updates, **Then** both clients select matching in-place clips without altering position, collision, hit timing, damage, resources, events, or results.
3. **Given** an authoritative normal hit or blocked hit, **When** the event is first observed, **Then** the client presents the correct compact spark/flash, bounded visual hit-stop cue, optional bounded camera shake, and future-audio hook exactly once.
4. **Given** camera shake is disabled, **When** light/heavy/blocked impacts occur, **Then** camera displacement remains zero while all other combat feedback and authoritative results remain intact.
5. **Given** the match ends or resets, **When** terminal state changes occur, **Then** KO, victory, defeat, and reset presentation is selected consistently without delaying or rewriting the server result.
6. **Given** the asset is invalid, missing, or completes after disposal, **When** failure handling runs, **Then** the match remains playable through the capsule, no orphan instance appears, and diagnostics reveal no secret or local path.

---

### User Story 4 - Verify cross-platform quality and budgets (Priority: P1)

As the reviewer, I can inspect safe evidence proving the exact fighter artifact, palettes, animation states, presentation hooks, authoritative consistency, and browser budgets on both required graphics paths.

**Why this priority**: Roster-quality acceptance is visual and runtime-specific; automated source checks or one graphics backend alone cannot establish it.

**Independent Test**: Execute the documented independent-client scenario and compare machine evidence, runtime screenshots, renders, frame/load measurements, event/resource results, and visual-review findings.

**Acceptance Scenarios**:

1. **Given** the physical Windows laptop is available, **When** acceptance starts, **Then** it is used with Mac Mini; otherwise the exact blocker is recorded before the independent Windows VM fallback is used.
2. **Given** Mac/WebGPU and Windows/WebGL2, **When** the full scenario runs, **Then** both clients observe all required states, palette separation, matching authoritative events/results, and zero acceptance-blocking render or browser error.
3. **Given** the representative two-fighter scene, **When** performance is measured, **Then** each path targets 60 FPS, never sustains below 30 FPS for more than five seconds, records frame/load/decode facts, and shows no sustained regression attributable to the fighter.
4. **Given** the retained binaries, **When** the storage audit runs, **Then** every file is provenance-covered and checksum-pinned; any per-file/cumulative policy breach stops before commit for an Owner storage decision.

### Edge Cases

- The original concept still reads as a recolor of the prototype or resembles protected costume/likeness/signature props.
- Two palettes become indistinguishable under color-vision or grayscale review.
- Improved face, fingers, clothing layers, or accessories exceed geometry, material, texture, load, or draw-call budgets.
- An accessory separates, clips, or introduces an unjustified additional draw call.
- A deformation pose exposes shoulder collapse, elbow/knee candy-wrapping, wrist/ankle separation, finger clipping, or spine volume loss.
- A clip is missing, duplicated, generic-looking, has unintended root drift, bad foot contact, or a pop on interruption.
- Directional hit reactions select the wrong side or replay for a duplicated event.
- Victory/defeat presentation races with KO, result overlay, rematch, reconnect, or scene disposal.
- Visual hit stop pauses simulation, delays network processing, or changes authoritative transforms.
- Camera shake stacks without bounds, persists after a cue, affects the wrong camera, or remains active when disabled.
- A spark obscures silhouettes, reads like a protected elemental motif, or survives past its bounded lifetime.
- Two instances share mutable animation, palette, effect, or material state.
- The physical Windows laptop is unavailable and the VM cannot provide an independent WebGL2 environment.
- The exact tested GLB changes after evidence or a clean rebuild is semantically equivalent but byte-different.
- Git LFS remains unavailable while the new or cumulative fighter payload exceeds the accepted regular-Git policy.

## Requirements

### Functional Requirements

#### Identity, concept, and originality

- **FR-001**: The feature MUST deliver exactly one original roster-quality humanoid fighter with a stable replaceable asset/config identity, display name, short biography, gameplay temperament, and visual-role statement.
- **FR-002**: A concept pack MUST show front, side, and back views, silhouette at match-camera distance, proportions, face/hands/footwear intent, clothing/armor/accessory construction, material notes, and palette rules before final production output.
- **FR-003**: The fighter MUST have a unique silhouette and character and MUST NOT be a recolor or minor edit of `prototype-vanguard`.
- **FR-004**: The fighter MUST NOT reproduce official Mortal Kombat likeness, costume, logo, texture, animation, weapon, signature prop, elemental/VFX motif, or extracted asset.
- **FR-005**: Exactly two mirror-match palette variants MUST share the same geometry/skeleton/clip pipeline and remain distinguishable by value, accent placement, and secondary non-color cues.

#### Modeling and materials

- **FR-006**: The model MUST visibly improve anatomy, facial planes/features, articulated hands/fingers, footwear, joint construction, clothing layers, and silhouette detail relative to MK-006A.
- **FR-007**: Topology MUST use clean deformation-supporting loops and MUST contain no non-manifold, loose, degenerate, hidden duplicate, unapplied-transform, inverted-normal, unsupported-path, or acceptance-blocking clipping finding.
- **FR-008**: Scale, axes, forward convention, ground-between-feet pivot, and authoritative-root attachment MUST remain stable and machine-validated.
- **FR-009**: Accessories MUST be silhouette-justified, securely weighted/parented, provenance-covered, and remain inside declared geometry/material/draw-call budgets.
- **FR-010**: Materials MUST provide original project-authored PBR skin, cloth, metal, and accent treatment with documented color spaces and bounded texture count/resolution/decoded memory.
- **FR-011**: Palette variants MUST not duplicate the full GLB or geometry and MUST not mutate another fighter instance.
- **FR-012**: The feature MUST document and validate the decision to include or defer LOD based on measured two-fighter browser performance and later roster scaling triggers.

#### Rig, deformation, and animation

- **FR-013**: The rig MUST preserve a reproducible humanoid semantic hierarchy compatible with MK-006A or document a backward-compatible improvement and retarget mapping.
- **FR-014**: Skin weights MUST be normalized, limited to the accepted influence cap, and leave zero unweighted or undeclared-deform vertices.
- **FR-015**: Deformation validation and retained evidence MUST cover shoulders, elbows, wrists, spine, hips, knees, ankles/feet, hands/fingers, and combined light/heavy/block poses.
- **FR-016**: Gameplay clips MUST be in place; animation root motion MUST NOT control authoritative position, facing, collision, or hit geometry.
- **FR-017**: Runtime animation semantics MUST include idle combat stance, forward, backward, strafe left/right, turn/facing support, light, heavy, block, blocked hit, at least two directional normal hits, KO/fall, reset/get-up, victory, and defeat.
- **FR-018**: Each clip MUST declare stable name, loop policy, duration, blend behavior, priority, root-drift result, and presentation-only markers.
- **FR-019**: Light/heavy clips MUST visibly align anticipation/contact/recovery with the existing authoritative timing; markers MAY trigger presentation but MUST NOT decide contact or damage.
- **FR-020**: Animations MUST be manually reviewed/refined for fighting-game readability, stable feet, weight transfer, interruption, and transition quality; generic automatic output alone is insufficient.

#### Combat presentation and runtime integration

- **FR-021**: The existing manifest/config/loader MUST evolve to represent a reusable roster asset while retaining strict same-origin validation, checksums, inventory, budgets, one-load caching, independent instances, and capsule fallback.
- **FR-022**: Local and remote fighters MUST map the same authoritative state/events to the same semantic presentation and MUST preserve lobby, waiting, combat, rematch, reconnect, return, and cleanup behavior.
- **FR-023**: Normal-hit events MUST expose a compact impact flash/hit-spark hook and blocked-hit events MUST expose a visually distinct block cue exactly once per authoritative event sequence.
- **FR-024**: Presentation MAY use a bounded client-only visual hit-stop cue, but network processing, simulation, authoritative transforms, input sending, snapshots, and results MUST continue normally.
- **FR-025**: Camera shake MUST be bounded, configurable in intensity, non-stacking beyond its cap, automatically decaying, and fully disableable.
- **FR-026**: Animation markers MUST cover windup/contact/recovery for attack presentation; SFX hooks MUST expose future cue identifiers without adding a full audio package.
- **FR-027**: Client presentation MUST NOT create or modify a hit, damage, block decision, Guard/Health value, round result, movement, collision, protocol field, or server timing.
- **FR-028**: A missing/invalid asset or late asynchronous completion MUST retain playable fallback, safe cleanup, and non-sensitive diagnostics.

#### Validation, evidence, provenance, and stop boundary

- **FR-029**: Automated checks MUST cover Blender scene/geometry/rig/weights/animations, manifest/provenance/schema/checksums, GLB structure/load, palette variants, paths, budgets, binaries/LFS, secrets, runtime state/effect/camera logic, and all MK-005/MK-006A regressions.
- **FR-030**: Machine reports MUST record source/export inventory, measured geometry/material/texture/rig/animation facts, clip markers/root drift, file sizes/checksums, and hard-budget results.
- **FR-031**: Manual review MUST cover concept/silhouette, wireframe, materials, face/hands/footwear, deformation poses, every locomotion/combat/result semantic, transitions/pops, mirror variants, effects readability, disabled camera shake, fallback, and local/remote consistency.
- **FR-032**: Acceptance MUST run on Mac Chrome/WebGPU and Windows Edge/WebGL2, preferring the physical laptop and using VM only after a recorded availability blocker.
- **FR-033**: Evidence MUST identify exact tested asset/pipeline checksums, environments, graphics paths, load/fetch/decode/instance facts, animation/effect states, FPS/frame time, authoritative event/resource/result agreement, screenshots, findings, and limitations without private credentials/access data.
- **FR-034**: Both graphics paths MUST target 60 FPS and MUST NOT render below 30 FPS continuously for more than five seconds during the representative two-fighter scenario.
- **FR-035**: Provenance MUST cover 100% of retained source, textures, animations, scripts, exports, renders, screenshots, reports, and tool prerequisites with explicit redistribution status.
- **FR-036**: Binary policy MUST be reviewed against the new fighter and cumulative repository payload before commit; a policy breach MUST stop for Owner choice of LFS, object/release storage, or reproducible generation/download.
- **FR-037**: The implementation MUST add the required Full SpecKit package, machine report, concept/wireframe/deformation/runtime evidence, traceability, test report, and known limitations.
- **FR-038**: The feature MUST stop after this one fighter and MUST NOT add the other three fighters, production arena, special moves, Energy, combo expansion, parry/breaker/throws/finishers, gore, facial dialogue/lip sync, full VFX/audio, production character select, team modes, Railway hardening, or deployment.
- **FR-039**: The implementation handoff MUST stop at `Ready for Review`, `Needs Fix`, or `Blocked`; publication begins only after an unchanged-diff Accepted / Frozen review.

### Key Entities

- **Roster Fighter Definition**: Replaceable identity, biography, asset version, palette variants, animation map, presentation markers, fallback, and provenance references.
- **Fighter Concept Pack**: Orthographic views, silhouette/value studies, material/costume notes, palette rules, originality review, and model-production constraints.
- **Roster Source Asset**: Versioned Blender scene plus original textures and project-owned inputs that produce the runtime export and review evidence.
- **Humanoid Rig Contract**: Semantic hierarchy, rest transforms, deform/accessory bones, influence rules, retarget mapping, and root-motion policy.
- **Animation Semantic**: Stable in-place clip, direction, loop/duration/blend/priority, authoritative source, and windup/contact/recovery presentation markers.
- **Palette Variant**: Instance-local material parameters and value/accent rules sharing one source geometry/skeleton/animation payload.
- **Combat Presentation Cue**: Deduplicated client-only spark/flash/hit-stop/camera/SFX-hook instruction derived from an authoritative event and constrained by accessibility settings.
- **Asset Validation Report**: Machine-produced model, rig, clip, material, file, provenance, budget, and pass/fail facts tied to exact tool/asset versions.
- **Cross-Platform Evidence Record**: Safe Mac/Windows observations tying exact asset bytes to graphics, performance, state coverage, presentation, and authoritative consistency.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Review evidence shows one coherent original fighter whose front/side/back silhouette and costume differ materially from MK-006A and protected roster references, with zero unresolved originality finding.
- **SC-002**: A clean documented workflow rebuilds or validates the source, textures, runtime export, report, and renders with zero paid service, credential, unknown-license content, or unreviewed tool dependency.
- **SC-003**: Machine validation reports zero non-manifold/loose/degenerate/hidden/absolute-path findings, zero unweighted/non-normalized/excess-influence vertices, and every hard asset budget passing.
- **SC-004**: Retained turnaround, wireframe, and deformation evidence shows resolved face, hands/fingers, footwear, clothing, and stable required joints with zero acceptance-blocking clip or deformation defect.
- **SC-005**: Every required animation semantic is present exactly once, all gameplay clips stay within root-drift limits, and 100% of deterministic state tests choose the expected local and remote presentation.
- **SC-006**: Two mirror-match instances share exactly one full asset fetch/load while maintaining independent palettes, materials, skeletons, animation playback, effects, and disposal.
- **SC-007**: Every observed authoritative hit/block sequence produces at most one appropriate presentation cue; camera-shake-off produces zero camera displacement; presentation changes zero gameplay result.
- **SC-008**: Mac Chrome/WebGPU and Windows Edge/WebGL2 each complete waiting, movement, combat, KO/result, rematch, reconnect, return, variants, and fallback with identical authoritative event/resource/result facts.
- **SC-009**: Each required client path targets 60 FPS, records zero interval below 30 FPS longer than five seconds, and has zero acceptance-blocking browser/render error in the representative run.
- **SC-010**: Provenance accounts for 100% of retained content, each retained binary is checksum-pinned, and all files/cumulative bytes comply with the reviewed regular-Git/LFS decision.
- **SC-011**: Existing MK-005/MK-006A format, lint, strict typecheck, test, build, dependency, authority, fallback, and scope gates remain passing without a protocol/server-authority change.
- **SC-012**: Full diff and traceability account for every changed file and confirm exactly one roster fighter plus scoped presentation/tooling/tests/evidence/docs, with no out-of-scope fighter, arena, gameplay system, deployment, or unrelated refactor.

## Assumptions

- The merged MK-006A pipeline and exact portable Blender 4.5.12 LTS safety boundary remain the starting point; no new MCP, paid source, or system-wide install is required.
- A new original project-authored fighter identity may be selected inside this phase because Linear freezes originality and scope but does not prescribe a protected roster identity or final name.
- The current MK-005 light/heavy/block timing and authoritative event vocabulary are the animation/presentation contract; this phase does not tune combat.
- Browser-first roster quality means a visible, reviewed improvement at actual gameplay distance, not photoreal close-up or AAA facial performance.
- The current physical Windows laptop route is attempted first. The already accepted independent VM path remains a valid fallback only after unavailability is recorded.
- The exact cross-platform-tested binary remains checksum-pinned; a byte-different rebuild requires fresh platform evidence even when semantic validation passes.
- Publication tasks remain externally gated by Review ChatGPT Accepted / Frozen on the unchanged review diff.

## Out of Scope

- Sub-Zero, Scorpion, Raiden, Kitana, or any other protected character model/likeness/content.
- More than one roster-quality fighter, production arena, production portrait/character-select screen, or roster-scale asset batch.
- Special moves, projectiles, Energy, combo expansion, parry, breaker, throws, finishers, gore, dismemberment, or gameplay balance changes.
- Facial dialogue/lip sync, production facial rig, dynamic cloth/hair, full VFX package, music/voice/full SFX package.
- New collision/hit geometry, protocol/server authority changes, persistence, 2×2/3×3, Railway hardening, deployment, or unrelated refactoring.
- Paid services/assets, uncertain-license content, external credentials, or storage migration without Owner approval.
