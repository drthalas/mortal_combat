# Feature Specification: Production Arena and Local MVP Polish

**Feature Branch**: `agent/mk-006d-local-mvp-polish`

**Created**: 2026-08-02

**Status**: Accepted / Frozen — Ready to Commit

**Input**: Linear ALE-347 / MK-006D Description and Owner comments available on 2026-08-02

## Canonical Context and Scope

- Linear ALE-347 is the canonical requirement source. No Owner comments were present when work
  began; the later `Audio fix accepted` Owner comment freezes the completed phase and authorizes its
  publication cycle.
- Work starts from merged MK-006C `main` at `b1f0e6ad3c0ddb5adb761c093a1c79e45ed3e573` on a separate feature branch.
- This phase turns the existing local four-fighter network slice into one cohesive local MVP. It does not expand the combat ruleset or replace the accepted stack and authority boundaries.
- The Mac Mini is the host for services, builds, automation, and LAN preview. Final interactive evidence must come directly from a physical MacBook Chrome client and a physical Windows Edge/Chrome client.
- Screen Sharing, VM, and remote desktop may diagnose failures but do not establish the final Owner verdict for mouse feel, camera, animation, or visual latency while both physical devices are available.
- Arena, effects, audio, and presentation content must be original or safely redistributable, provenance-covered, and free of protected Mortal Kombat assets, likenesses, music, voice, or effects.
- New heavy source/runtime assets stay in the accepted checksummed Mac Mini primary/backup workspace. Regular Git stores contracts, manifests, provenance, scripts, documentation, and only policy-compliant lightweight artifacts.
- Railway, Railway Bucket, Cloudflare, public hosting, and deployment are excluded.

## Clarifications

### Session 2026-08-02

- ALE-347 fully fixes the required arena, VFX, audio, presentation, animation, performance, storage, physical-device, and stop boundaries; no critical product clarification is required before planning.
- The production-oriented arena may be constructed from lightweight original runtime content and locally stored heavy sources, provided the resulting stage is cohesive, measurable, and graceful when optional assets fail.
- VFX and audio may react only to authoritative state or deduplicated authoritative events; neither may create hits, damage, Guard changes, movement, round results, or other gameplay outcomes.
- A storm-fighter projectile trail/impact is required only if a projectile already exists. MK-006D does not add a projectile or special move to manufacture that cue.
- Owner acceptance is a hard review gate. Publication remains deferred until both Owner and Review ChatGPT accept the unchanged review diff.

## User Scenarios & Testing

### User Story 1 - Fight in a cohesive original arena (Priority: P1)

As either player, I enter one visually distinctive arena whose boundaries, lighting, landmarks, and background depth make movement and combat easy to read without changing server-owned movement or hit rules.

**Why this priority**: The arena is the visual foundation of the local MVP and must improve atmosphere without creating ambiguous navigation, camera, collision, or performance behavior.

**Independent Test**: Load the arena on both required graphics paths, inspect spawn zones and all movement bounds, traverse the full playable footprint, force optional-content failure, and verify that the visible boundary and server-authoritative clamp agree throughout.

**Acceptance Scenarios**:

1. **Given** a match loads normally, **When** either player enters the arena, **Then** one original stage presents a recognizable silhouette, clear combat floor, environmental depth, readable landmarks, and safe camera space.
2. **Given** either fighter reaches any playable edge, **When** movement continues toward the boundary, **Then** the visible boundary, collision response, navigation limit, and authoritative position remain consistent.
3. **Given** both fighters use different or mirror palettes, **When** they cross bright, dark, foreground, and background areas, **Then** silhouettes, Guard/Health state, attacks, and hit reactions remain readable.
4. **Given** an optional arena resource is absent or invalid, **When** loading completes, **Then** the match remains playable through a coherent fallback and exposes a safe, actionable diagnostic.
5. **Given** arena decoration is active, **When** a full match runs, **Then** no decorative hazard, gameplay damage, hidden corner trap, or camera-blocking obstruction is introduced.

---

### User Story 2 - Read authoritative impact through VFX and audio (Priority: P1)

As a player, I receive distinct, restrained visual and audio cues for attacks, defense, countdown, KO, and roster accents, so I can understand what happened without effects deciding gameplay or obscuring the fight.

**Why this priority**: Clear impact feedback is essential to make the existing combat loop feel complete, but the server-authoritative boundary must remain unchanged.

**Independent Test**: Replay authoritative light, heavy, block, Guard break, countdown, fight, hit, KO, victory, defeat, and duplicate-event scenarios with effects and audio enabled, muted, missing, and reduced; verify exact-once presentation and unchanged gameplay outcomes.

**Acceptance Scenarios**:

1. **Given** a unique authoritative light or heavy hit event, **When** the client first observes it, **Then** a distinct bounded hit spark and corresponding impact sound play once and do not hide the contact pose.
2. **Given** a valid block or Guard break, **When** the event is observed, **Then** each state has a visibly and audibly distinct cue that is not communicated by color alone.
3. **Given** the countdown, FIGHT, KO, round result, victory, or defeat state changes, **When** the state becomes authoritative, **Then** the matching cue appears consistently on both clients without changing timing or result.
4. **Given** Aster Rime, Kestrel Vale, Orun Coil, or Sena Gale is active, **When** an allowed presentation cue occurs, **Then** frost, flame, storm, or blade accent styling reinforces identity while retaining common hit readability.
5. **Given** the same authoritative event is repeated in snapshots or reconnect state, **When** it is processed again, **Then** no duplicate spark, sound, hit stop, shake, or terminal cue is produced.
6. **Given** audio has not been unlocked by a user gesture, is muted, has a missing resource, or cannot decode, **When** the game continues, **Then** no autoplay violation blocks play and visual/state feedback remains complete.
7. **Given** camera shake is reduced or disabled, **When** an impact occurs, **Then** its displacement follows the selected bound or remains zero without suppressing other feedback.

---

### User Story 3 - Experience a polished fighting-game flow (Priority: P1)

As a player, I move from selection through loading, intro, countdown, fight, round result, match result, rematch, reconnect, and return through a coherent game presentation rather than a web-page-like sequence.

**Why this priority**: The local MVP is judged as a complete experience, not as disconnected arena, model, and networking demonstrations.

**Independent Test**: Traverse every front-end and match state with keyboard/pointer on both clients, inspect hierarchy and transition timing, adjust all current settings, interrupt with reconnect, and verify that the next action remains obvious throughout.

**Acceptance Scenarios**:

1. **Given** a guest enters a name and opens character select, **When** they browse and confirm a fighter/palette, **Then** the four-card hierarchy, actual preview, controls, current choice, and room actions remain visually clear.
2. **Given** a confirmed room action, **When** arena content is preparing, **Then** a real preload/loading state communicates progress, fallback, and recoverable failure rather than showing a blank or stale screen.
3. **Given** both fighters are ready, **When** the match starts, **Then** intro, countdown, FIGHT, HUD, timer, resources, player identity, and connection state transition in a consistent fighting-game hierarchy.
4. **Given** a round or match ends, **When** the result becomes authoritative, **Then** KO, winner/loser, round score, rematch, and return actions remain readable without unnecessarily hiding terminal animation.
5. **Given** connectivity changes, **When** a participant disconnects and returns inside the existing window, **Then** waiting/reconnect/resumed state is clear and no stale result or duplicated cue appears.
6. **Given** the player changes sensitivity, camera shake, master volume, music volume, SFX volume, or mute, **When** the current session continues, **Then** the setting applies predictably and remains within documented bounds.

---

### User Story 4 - See smoother fighter motion and transitions (Priority: P1)

As a player and visual reviewer, I see locomotion, attack, block, hit, KO, victory, and defeat flow with fewer foot slides, loop restarts, and pose pops while gameplay position remains authoritative and animation stays in place.

**Why this priority**: Earlier phases proved the state inventory, but ALE-347 must improve how those states connect in the final local MVP presentation.

**Independent Test**: Review both local and remote fighters through starts, stops, reversals, strafes, camera turns, interrupted attacks, repeated hits, Guard break, KO, reset, victory, defeat, reconciliation, and rematch at gameplay camera distance.

**Acceptance Scenarios**:

1. **Given** a fighter changes speed or direction, **When** locomotion presentation updates, **Then** playback and blending follow authoritative velocity without restarting a stable loop or moving the gameplay anchor.
2. **Given** locomotion is interrupted by light, heavy, block, hit, Guard break, KO, reset, victory, or defeat, **When** presentation priority changes, **Then** the transition is bounded and free of an acceptance-blocking hard pose pop.
3. **Given** an authoritative one-shot state repeats in a later snapshot, **When** it is observed without a new event identity, **Then** the one-shot does not restart.
4. **Given** reconciliation adjusts a fighter, **When** the rendered pose follows, **Then** animation does not hide a direction defect, introduce root displacement, or alter the authoritative position.

---

### User Story 5 - Complete and accept the local MVP on physical devices (Priority: P1)

As the Owner, I can connect physical MacBook and Windows clients to the Mac Mini host, complete the full network match with any selected pair, evaluate the cohesive presentation and performance, and audit the local asset backup without deployment.

**Why this priority**: The phase is not complete until the exact local build works on both native physical environments and receives a qualitative Owner verdict.

**Independent Test**: Start one LAN build on the Mac Mini, connect physical MacBook Chrome and physical Windows Edge/Chrome, cover all four fighters and settings, complete match/rematch/reconnect/return, verify assets and metrics, and record the Owner verdict.

**Acceptance Scenarios**:

1. **Given** the Mac Mini hosts the exact feature build, **When** physical MacBook and Windows clients connect directly over LAN, **Then** both reach the same roster, arena, match, authoritative state, and result without a VM or remote-desktop substitute.
2. **Given** any selected fighter pair, including a mirror, **When** the players complete a first-to-two match, **Then** movement, light, heavy, block, Guard break, hit, KO, rematch, reconnect, and return remain consistent on both clients.
3. **Given** all four fighter identities, **When** the physical test matrix is complete, **Then** each appears in selection and arena with its palettes, accent treatment, animation states, and readable HUD identity.
4. **Given** the representative full scene, **When** performance is measured, **Then** each client targets 60 FPS and no continuous interval below 30 FPS exceeds the accepted hard gate.
5. **Given** required heavy sources/runtime content, **When** local storage verification runs, **Then** primary and separate backup copies match declared checksums and no private absolute path or new over-budget binary enters regular Git.
6. **Given** the full scenario and visual review, **When** the Owner records a verdict, **Then** every accepted deviation, failed/unavailable check, and known limitation is documented before `Ready for Review` or publication.

### Edge Cases

- Arena manifest, geometry, material, texture, environment, or optional decorative content is missing, invalid, stale, or still loading when a room starts.
- A visible boundary and server clamp differ at a corner, ramp, step, spawn, or camera-safe edge.
- Foreground decoration occludes a fighter, attack path, Guard break, result action, or pointer-lock overlay.
- A large effect burst overlaps a second hit, block, KO, countdown, or reconnect transition.
- A repeated, delayed, or out-of-order authoritative event attempts to replay VFX, audio, hit stop, or shake.
- Audio is locked by autoplay policy, muted before unlock, resumed after visibility change, missing, decode-failed, or disposed during a cue.
- Master, music, SFX, mute, sensitivity, or shake settings contain malformed or out-of-range stored values.
- A participant reconnects after damage but before receiving the corresponding audio/visual cue.
- Result UI races with KO/victory/defeat animation or hides the rematch/return choice.
- A fast locomotion-to-attack-to-hit transition would restart multiple non-loop clips in adjacent snapshots.
- The physical MacBook or Windows laptop becomes unavailable after implementation; diagnostic evidence must not be mislabeled as final acceptance.
- Primary or backup asset root is missing, identical, stale, checksum-invalid, symlink-escaped, or contains undeclared heavy content.

## Requirements

### Functional Requirements

#### Arena and environment

- **FR-001**: The feature MUST provide exactly one original production-oriented arena with a stable identity, theme, layout, lighting direction, material language, landmark plan, spawn zones, and camera-safe space.
- **FR-002**: The arena MUST define a clear playable floor and visible boundary that agrees with existing server-authoritative movement bounds at every accepted edge and spawn.
- **FR-003**: The arena MAY include shallow ramps, broad steps, or modest visual verticality only when movement, hit, camera, and readability tests remain passing; no jump-required traversal or competitive fall hazard is permitted.
- **FR-004**: Decorative background depth, atmosphere, and parallax MUST remain non-authoritative and MUST NOT create damage, traps, hidden collision, or ambiguous combat geometry.
- **FR-005**: Lighting and materials MUST preserve both fighter silhouettes, palette/value separation, attack contacts, block state, and HUD readability across the playable footprint.
- **FR-006**: Arena content MUST expose validated manifest, provenance, budget, load, collision/bounds, fallback, and safe-error facts without private paths or secrets.
- **FR-007**: Missing or invalid optional arena content MUST fall back to a coherent playable arena and MUST NOT prevent the network match lifecycle.

#### Authoritative VFX

- **FR-008**: The VFX map MUST include distinct bounded cues for light hit, heavy hit, block, Guard break, countdown, FIGHT, KO, frost accent, flame accent, storm accent, and blade accent.
- **FR-009**: Projectile trail/impact cues MUST be included only if an authoritative projectile already exists; this phase MUST NOT add projectile gameplay to satisfy a presentation requirement.
- **FR-010**: Every combat VFX cue MUST be derived from authoritative state or a unique authoritative event sequence and MUST be deduplicated across repeated snapshots, reconnect, rematch, and scene transitions.
- **FR-011**: VFX, hit stop, camera shake, and presentation markers MUST NOT decide or modify input legality, movement, collision, hit geometry, damage, Health, Guard, KO, round, or result.
- **FR-012**: Particle count, lifetime, opacity, scale, brightness, screen coverage, hit stop, and camera shake MUST be bounded, data-driven, and reducible through the accepted degradation/settings rules.
- **FR-013**: Critical cues MUST remain readable without relying only on hue and MUST take priority over cosmetic atmosphere or debris.

#### Original and safe audio

- **FR-014**: The audio package MUST include original or safely redistributable cues for UI navigation, confirm, cancel, light impact, heavy impact, block, Guard break, footsteps/locomotion, countdown, FIGHT, round result, KO, victory, defeat, and one ambient arena loop.
- **FR-015**: Every audio resource MUST have provenance, author/source method, license/terms, redistribution state, version, bytes, checksum, logical role, and fallback declaration.
- **FR-016**: No official/copyrighted Mortal Kombat music, voice, sound effect, extracted asset, paid service, credentialed generator, or uncertain-license input MAY be used without separate Owner authority.
- **FR-017**: Audio playback MUST unlock only after an accepted user gesture, comply with browser autoplay policy, and degrade safely when a resource is missing, blocked, or cannot decode.
- **FR-018**: Combat/result audio MUST be triggered and deduplicated from the same authoritative state/event mapping as visual presentation and MUST NOT create gameplay state.
- **FR-019**: The UI MUST provide bounded master, music, and SFX volume controls plus mute; changes MUST apply predictably during the current local browser policy.

#### UI, presentation, and animation

- **FR-020**: The game shell MUST present coherent character select, loading/preload, match intro, countdown, HUD, round result, match result, victory/defeat, rematch, return, connection, and reconnect states.
- **FR-021**: HUD hierarchy MUST keep names, fighter identity, Health, Guard, round wins, timer, connection state, current phase, and actionable controls readable without color-only communication.
- **FR-022**: The settings surface MUST expose sensitivity, camera shake, master volume, music volume, SFX volume, and mute without expanding into an account or complex settings system.
- **FR-023**: Locomotion playback MUST remain velocity-driven, in place, bounded, and stable across starts, stops, reversals, strafes, and camera turns.
- **FR-024**: Light, heavy, block, blocked hit, Guard break, directional hit, KO, reset, victory, and defeat transitions MUST use explicit priority, blend, interruption, and one-shot deduplication rules.
- **FR-025**: Animation, UI transitions, hit stop, and terminal presentation MUST NOT pause network processing, authoritative simulation, input transmission, snapshots, or match results.
- **FR-026**: Result presentation MUST preserve terminal-pose readability while keeping rematch and return actions accessible.

#### Match, performance, storage, and evidence

- **FR-027**: All four existing original fighters, two palettes each, mirror handling, character select, bounded profiles, full best-of-three match, rematch, reconnect, return, and fallback MUST remain passing.
- **FR-028**: Existing Pointer Lock, camera-relative input, attack-intent, server authority, 60 Hz simulation, 20 Hz snapshots, validation, prediction, reconciliation, and event-idempotence contracts MUST remain passing without tolerance inflation or hidden authority changes.
- **FR-029**: Automated validation MUST cover arena manifest/load/schema/provenance/budgets, collision/bounds agreement, authoritative VFX mapping, audio manifest/provenance/fallback/autoplay state, settings, animation transitions, roster/select/match lifecycle, performance, assets/storage, dependencies/licenses/secrets, binaries, local links/JSON, and `git diff --check`.
- **FR-030**: Performance evidence MUST record cumulative runtime bytes, load/decode time, estimated GPU memory, draw calls, materials, frame rate/frame time, longest continuous sub-30 interval, and any chunk warning with measured impact.
- **FR-031**: Each physical client MUST target 60 FPS and MUST NOT remain below 30 FPS continuously longer than five seconds during the representative full match.
- **FR-032**: Heavy source/runtime assets MUST use the versioned local primary/backup policy with completeness/checksum verification and future object-key compatibility; regular Git MUST NOT receive a new heavy binary beyond the accepted policy.
- **FR-033**: Missing required local/runtime content MUST produce an actionable fallback/error and verification MUST distinguish incomplete primary, incomplete backup, checksum drift, and undeclared heavy content.
- **FR-034**: Final interactive evidence MUST use physical MacBook Chrome and physical Windows Edge/Chrome connected directly to the Mac Mini host. Screen Sharing, VM, remote desktop, two Mac tabs, and automation alone MUST NOT substitute for the Owner verdict while both physical devices are available.
- **FR-035**: The physical matrix MUST cover all four fighters, both palette families, one mirror, arena readability, light/heavy/block/Guard break/hit/KO, VFX/audio, settings, full match, rematch, reconnect, return, Pointer Lock/camera/mouse feel, animation quality, startup/load, performance, and fallback.
- **FR-036**: Evidence MUST record exact build/config/arena/VFX/audio/asset identities, devices/browsers/graphics paths, scenario/state coverage, load/performance/network facts, authoritative event/resource/result agreement, safe screenshot references, qualitative findings, and limitations without credentials or private absolute paths.
- **FR-037**: The implementation MUST create the full MK-006D SpecKit/design/evidence package and update GDD, architecture, context map, implementation log, an ADR, and living traceability only for actual accepted behavior.
- **FR-038**: The implementation MUST stop at `Ready for Review`, `Needs Fix`, or `Blocked` after local MVP evidence and Owner review. Commit, push, PR, merge, Railway/Cloudflare/deployment, cloud migration, and later feature work are forbidden before unchanged-diff Owner and Review ChatGPT acceptance.

### Key Entities

- **Arena Definition**: Stable original identity, bounds, spawn zones, camera-safe region, materials, lighting, environment layers, fallback, budgets, provenance, and runtime asset mapping.
- **Presentation Event Mapping**: Authoritative state/event identity mapped to bounded VFX, audio, hit-stop, shake, animation, and UI cues with deduplication and lifetime rules.
- **VFX Cue**: Original visual instruction with event source, archetype variant, priority, lifetime, density, visibility budget, fallback, and accessibility behavior.
- **Audio Cue**: Original or cleared sound resource with event source, bus, volume, loop/one-shot policy, user-gesture requirement, fallback, provenance, checksum, and logical storage path.
- **Presentation Settings**: Bounded sensitivity, camera-shake, master, music, SFX, and mute values under the current local-browser persistence policy.
- **Animation Transition Rule**: From/to semantic states, priority, blend duration, interruption behavior, one-shot identity, root-motion prohibition, and terminal-state handling.
- **Local Asset Record**: Logical source/runtime path, future object key, bytes, checksum, provenance, required/optional state, primary status, backup status, and safe fallback without an absolute root.
- **Physical Evidence Record**: Safe exact-build observations from physical MacBook and Windows clients covering presentation, authority, performance, assets, and Owner verdict.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Both clients load exactly one original arena whose visible edges and authoritative movement bounds agree in 100% of automated edge/corner/spawn cases, with zero hidden hazard or acceptance-blocking camera obstruction.
- **SC-002**: Light, heavy, block, Guard break, countdown/FIGHT, KO, and all four archetype accent mappings select the intended VFX in 100% of deterministic tests and produce no duplicate cue for a repeated event sequence.
- **SC-003**: Every required audio role has valid provenance/checksum/fallback coverage; deterministic playback mapping produces at most one cue per authoritative event and zero autoplay-blocking gameplay failure.
- **SC-004**: Character select, preload, intro, countdown, HUD, round result, match result, rematch, reconnect, and return each expose the correct state and next action in 100% of structural and lifecycle tests.
- **SC-005**: Required locomotion/combat/terminal transition tests report zero loop restart from a speed-only update, zero duplicated one-shot from repeated snapshots, and zero animation-driven authoritative displacement.
- **SC-006**: Any fighter pairing, including a mirror, completes the full best-of-three, rematch, reconnect, and return flow with identical selections, event order, Health, Guard, round score, and winner on both clients.
- **SC-007**: Physical MacBook Chrome and physical Windows Edge/Chrome each cover all required interactions with zero acceptance-blocking Pointer Lock, camera, movement, VFX/audio, UI, animation, network, or visual finding.
- **SC-008**: Each physical client targets 60 FPS and records no continuous interval below 30 FPS longer than five seconds; load, frame, draw/material, cumulative-byte, and GPU-memory estimates are retained.
- **SC-009**: Local asset verification reports 100% required primary and backup checksum coverage, zero undeclared heavy file, zero private absolute path in tracked files, and zero new over-policy binary in the Git diff.
- **SC-010**: All required automated quality, asset, security, dependency/license, documentation, build, regression, and diff gates pass, or every unavailable check has an exact non-misleading blocker.
- **SC-011**: Owner records an explicit local MVP verdict after direct physical-device review, and the final report/traceability account for every requirement, changed file, evidence item, deviation, and known limitation.
- **SC-012**: The complete diff contains no deployment/cloud configuration, protected content, new gameplay system, dependency/lockfile drift, heavy regular-Git asset beyond policy, or unrelated refactor.

## Assumptions

- The accepted MK-006C four-fighter roster, controls, protocol v3, server authority, Kestrel Vale runtime asset, and local primary/backup workflow remain the starting point.
- Arena and presentation work can be achieved within existing engine/runtime seams and the accepted stack; no new package or architectural service is required unless a measured blocker is discovered.
- The Broken Meridian concept in the living GDD is an original proposed direction suitable for refinement inside this phase, provided implementation remains original and acceptance facts are documented.
- The existing combat vocabulary has no projectile. Therefore storm presentation uses non-projectile accent cues and MK-006D does not add a projectile.
- Audio is synthesized or authored locally with project-owned deterministic scripts and standard local tooling, avoiding paid/credentialed services and uncertain licensing.
- Heavy working sources remain outside Git under environment-selected primary and backup roots; tracked manifests/scripts can reconstruct or validate runtime requirements without recording those roots.
- Physical MacBook and Windows laptops are expected to be available for the final Owner run; if either becomes unavailable, implementation may continue but the phase verdict cannot become `Ready for Review` until the canonical physical evidence gate is satisfied.
- Publication tasks remain externally gated by explicit Owner and Review ChatGPT acceptance of the unchanged review diff.

## Out of Scope

- Railway, Railway Bucket, Cloudflare, public hosting, deployment, or cloud asset migration.
- New fighters, fifth roster entry, four unique production source models, protected Mortal Kombat content, or official audio/likenesses.
- Special moves, projectiles, Energy, combo expansion, parry, breaker, throws, finishers, gore, dismemberment, or gameplay balance expansion.
- 2×2/3×3, accounts, rankings, progression, persistence, matchmaking expansion, or production operations.
- Facial dialogue, lip sync, voice acting, final soundtrack, dynamic cloth/hair, cinematic story content, or AAA-final polish.
- New authoritative damage/collision rules, environment hazards, final gamepad/remapping/accessibility completion, or unrelated refactoring.
- Commit, push, PR, merge, or later-phase implementation before the Accepted/Frozen publication gate.
