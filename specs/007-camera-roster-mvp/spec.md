# Feature Specification: Camera Controls and Four-Fighter Roster MVP

**Feature Branch**: `agent/mk-006c-camera-roster`

**Created**: 2026-08-01

**Status**: Accepted / Frozen — Ready to Commit; Owner visual acceptance includes the 2026-08-02 test-environment rule

**Input**: Linear ALE-344 / MK-006C Description, incorporated ALE-342 carry-over, and Owner comments through the 2026-08-02 `Accepted with test-environment rule` verdict.

## Canonical Context and Scope

- Linear ALE-344 and the Owner comments it incorporates are canonical for this phase.
- Work begins from merged MK-006B `main` at `5f19023a42cdcd71dbcd4cd509af2cacf57cbf6b` on a separate feature branch.
- Camera and movement form a blocking first gate. Four-fighter work cannot begin until automated regression coverage passes and the Owner manually accepts the control feel.
- The phase delivers a local four-fighter roster MVP and character-select flow while preserving the accepted server-authoritative movement/combat/result boundary.
- All four fighters are original, replaceable project identities. No official or extracted Mortal Kombat asset, likeness, costume, texture, animation, logo, or protected expression is permitted.
- Heavy working assets remain local on the Mac Mini under a documented, checksummed, backed-up workspace. Regular Git stores code, manifests, provenance, scripts, documentation, and only budget-approved small review material.
- Railway, Railway Bucket, Cloudflare, production deployment, production arena, final special-move kits, full VFX/audio, and later game phases are excluded.

## Clarifications

### Session 2026-08-01

- The Accepted/Frozen ALE-344 Description and Owner carry-over resolve every scope-critical product decision; no additional Owner question is required before planning.
- The first click while the pointer is free captures the canvas and does not also attack. Once captured, primary-button press requests light attack and secondary-button hold/release requests block.
- Character selection occurs before room creation/join. A confirmed selection is sent with the room command, remains visible after opponent lock-in, and is reused on reconnect and rematch until the player deliberately returns to selection.
- Kestrel Vale may fill the aggression slot while three original identities cover control, range, and mobility. Shared humanoid foundations are allowed only with silhouette, value, marker, configuration, and gameplay distinctions beyond recolor.
- No new heavy runtime binary is required to prove this local MVP. Existing accepted source content may be reused with data-driven proportions and original procedural silhouette modules; any later unique heavy source/export remains local and checksum-declared.
- Owner physical playtest rejected the first control baseline. The roster hard gate remains closed. The replacement baseline uses a visible `Нажмите, чтобы начать` action, native canvas Pointer Lock, a `Нажмите, чтобы продолжить` overlay after Escape, and no application-triggered release on blur, visibility, pointer leave, mouse leave, mouse release, or canvas boundary.
- While locked, camera look consumes only `MouseEvent.movementX/movementY`; absolute client, screen, page, offset, drag, and pointer positions cannot affect yaw or pitch. Babylon's default camera inputs and Pointer Capture are not used.
- Owner's latest comment accepts/freeze the replacement control baseline and opens the roster gate. The only requested tuning lowers default sensitivity moderately from `1.00` to `0.85` while retaining the slider and all accepted mappings.
- The completed local MVP uses Aster Rime, Kestrel Vale, Orun Coil, and Sena Gale as four original phase identities. This validates local roster behavior and does not silently rewrite the separately Accepted first-family Railway naming decision.
- Final instrumented evidence uses Mac Mini Chrome/WebGPU plus the available physical Windows laptop Edge/WebGL2. Owner's final qualitative verdict classifies Mac Mini Screen Sharing as diagnostic rather than native Mac evidence.

### Session 2026-08-02 — final Owner acceptance

- Owner accepted/froze the complete visual result and authorized publication without any functional change.
- Pointer Lock observed through Mac Mini Screen Sharing is not valid native Mac evidence. Remote cursor escape or reduced smoothness is an environment limitation, not a confirmed native application defect, and does not block MK-006C.
- Mac Mini is permanently the service/build/automation/LAN-preview host. Native Owner verdicts use physical MacBook Chrome and physical Windows laptop Edge/Chrome connected directly to that host.
- Screen Sharing, VM, and remote desktop do not replace a physical verdict for mouse feel, Pointer Lock, camera smoothness, animations, or visual latency. A direct physical MacBook Chrome test is mandatory in the next interactive phase.

## User Scenarios & Testing

### User Story 1 - Aim and move with a captured mouse (Priority: P1)

As a desktop player, I can click the arena to capture the pointer, look smoothly around my fighter, move in camera-relative directions, attack toward my view intent, and release the pointer with Escape.

**Why this priority**: The Owner made the new camera/input scheme a mandatory gate. Roster expansion on top of unstable direction or movement would invalidate every later playtest.

**Independent Test**: With one fighter in the waiting arena, capture and release the pointer, sweep yaw and pitch at multiple sensitivities, hold every cardinal and diagonal movement combination, turn during movement and attacks, and verify continuous bounded behavior with reconciliation enabled.

**Acceptance Scenarios**:

1. **Given** the arena has loaded and the pointer is free, **When** the player activates `Нажмите, чтобы начать`, **Then** `document.pointerLockElement` becomes the canvas, the cursor disappears, and that activation causes no attack.
2. **Given** the pointer is locked, **When** the player presses Escape, **Then** the browser releases Pointer Lock, held movement/block state is cleared, and `Нажмите, чтобы продолжить` appears; its activation restores lock without attacking.
3. **Given** the pointer is locked, **When** the mouse moves continuously along either axis, **Then** yaw uses only `movementX`, pitch uses only `movementY`, the cursor never reaches browser/OS boundaries, and the lock remains until Escape or a real browser/system loss.
4. **Given** any camera yaw, **When** W/S/A/D or a normalized combination is held, **Then** the fighter moves respectively forward/backward/left/right relative to the camera without a camera/facing feedback loop.
5. **Given** strafe or backward movement, **When** camera yaw changes, **Then** movement remains stable and the fighter does not snap through an automatic 180-degree turn.
6. **Given** a light or heavy attack begins, **When** the camera intent differs from current facing, **Then** the fighter turns only through the documented bounded startup allowance and the attack may still miss.

---

### User Story 2 - Read smooth locomotion and combat transitions (Priority: P1)

As a player and visual reviewer, I see forward, backward, strafe, turn, attack, block, hit, KO, and reset motion transition without foot sliding, teleporting, popping, or animation-driven gameplay displacement.

**Why this priority**: The Owner judged current movement/animation quality as an early baseline. The control gate is incomplete if the simulation is stable but the visible fighter still slides or snaps.

**Independent Test**: Review direction changes, speed ramps, loop seams, camera turns, attack enter/exit, interruptions, KO/reset, and authoritative correction on both local and remote fighters at match camera distance.

**Acceptance Scenarios**:

1. **Given** authoritative velocity changes, **When** a fighter starts, stops, reverses, or strafes, **Then** visible stride/playback follows speed and direction without changing the authoritative anchor.
2. **Given** the camera turns while the fighter moves, **When** facing intent changes, **Then** turn and locomotion blend continuously without a hard pose snap or foot pop.
3. **Given** an attack, block, hit, KO, or reset interrupts locomotion, **When** presentation priority changes, **Then** the transition is bounded, non-loop actions do not restart each snapshot, and movement/network processing continues.
4. **Given** reconciliation occurs, **When** authoritative state is applied, **Then** the correction remains measured and visible presentation does not disguise a direction or prediction defect.

---

### User Story 3 - Choose among four original fighters (Priority: P1)

As either participant, I can review four original fighters, select one of two mirror-readable palettes, confirm my choice, and see both locked selections before the arena countdown.

**Why this priority**: Four original identities and a fighting-game character select are the core local-roster outcome of MK-006C.

**Independent Test**: Traverse selection with each of four fighter cards, preview both palettes, confirm/cancel where allowed, create and join a room with distinct and mirror choices, reconnect, rematch, and return to selection.

**Acceptance Scenarios**:

1. **Given** a guest has entered a name, **When** character select opens, **Then** four original fighter cards show stable name, visual preview, archetype description, palette choices, and confirmation state.
2. **Given** a fighter card is focused or hovered, **When** selection changes, **Then** a local preview updates without committing room state or hiding critical controls.
3. **Given** the player confirms a valid fighter and palette, **When** they create or join a room, **Then** the selection is validated and associated with that participant before countdown.
4. **Given** both participants lock in, **When** the second participant joins, **Then** both clients see both selections and the chosen fighters are ready before countdown begins.
5. **Given** both participants choose the same fighter and palette, **When** the mirror match loads, **Then** a deterministic alternate value/marker treatment keeps participants distinct without changing geometry or gameplay authority.
6. **Given** reconnect or mutual rematch, **When** the participant resumes, **Then** the last confirmed selection is reused; returning to lobby deliberately returns the participant to character select for the next room action.
7. **Given** a selected asset/config is invalid or unavailable, **When** arena load begins, **Then** the server rejects an invalid identity or the client uses the documented playable fallback with a safe diagnostic.

---

### User Story 4 - Complete a match with distinct roster behavior (Priority: P1)

As either fighter, I can complete the existing authoritative 1×1 match with any roster pairing while movement profile, basic attack timing/reach, Health/Guard limits, silhouette, and presentation make the four choices meaningfully distinct.

**Why this priority**: A selection screen alone is not a roster. The chosen identity must survive the whole network lifecycle and influence only the explicitly accepted data-driven parameters.

**Independent Test**: Exercise every fighter as host and guest, one mirror pairing, every light/heavy/block/hit/KO state, rematch, reconnect, and lobby return while comparing authoritative resources, events, winners, and selected identities on both clients.

**Acceptance Scenarios**:

1. **Given** any validated roster fighter, **When** the match starts, **Then** the authority applies only that fighter's bounded movement, turn, Health, Guard, light, and heavy profile.
2. **Given** two different fighter profiles, **When** the same legal input sequence is executed, **Then** documented speed/timing/reach differences are observable while hit and damage decisions remain server-owned.
3. **Given** camera-facing intent at attack start, **When** the server processes light or heavy input, **Then** the authoritative fighter turns only within the configured startup cap and resolves geometry from its actual resulting facing.
4. **Given** a blocked hit, KO, result, rematch, or reconnect, **When** state replicates, **Then** selected identity, resources, events, and outcome match on both clients without a client-trusted hit or stat.
5. **Given** a fighter-specific signature hook is not required for safe differentiation, **When** the MVP is reviewed, **Then** no special move, projectile, Energy system, combo tree, or scope-expanding mechanic has been added merely for variety.

---

### User Story 5 - Review the local MVP safely on Mac and Windows (Priority: P1)

As the Owner, I can use the Mac Mini as the exact-build/LAN host and inspect interactive behavior directly from physical MacBook Chrome and physical Windows Edge/Chrome clients, while auditing where every asset came from without exposing secrets or filling regular Git with binaries.

**Why this priority**: The accepted workflow requires independent physical evidence and a sustainable local asset policy before publication or deployment.

**Independent Test**: Run the complete documented two-client scenario from direct physical clients when available, validate the local asset manifest and backup copy, inspect safe machine evidence and reports, and audit the complete diff and binary inventory. MK-006C records the Owner-approved Screen Sharing caveat instead of presenting it as native Mac evidence.

**Acceptance Scenarios**:

1. **Given** an interactive manual verdict is required, **When** final evidence starts, **Then** the Mac Mini hosts services/builds/automation/LAN preview while physical MacBook Chrome and physical Windows Edge/Chrome connect directly; Screen Sharing, VM, or remote desktop is diagnostic only.
2. **Given** the complete scenario, **When** the Owner reviews controls, all four fighters, a mirror match, full match, rematch, reconnect, and lobby return, **Then** no acceptance-blocking control, animation, selection, network, or visual issue remains.
3. **Given** representative two-fighter rendering, **When** performance is observed, **Then** both paths target 60 FPS and no continuous sub-30 FPS interval exceeds five seconds.
4. **Given** an active heavy asset, **When** storage validation runs, **Then** its checksum, provenance, local workspace path role, backup state, and runtime mapping are declared without storing a private absolute path in Git.
5. **Given** the feature diff, **When** binary policy is audited, **Then** no new large `.blend`, `.glb`, texture, video, evidence capture, LFS pointer, deployment config, secret, or unrelated change is present.

### Edge Cases

- Pointer Lock is denied, unsupported, lost during an action, or released by a real browser/system event rather than Escape.
- The initial capture click, context menu, repeat key, focus transition, or synthetic event accidentally triggers an attack/block twice.
- Mouse movement arrives in a long frame or high-DPI burst and would exceed the yaw/pitch velocity cap.
- Sensitivity or shake preference is missing, malformed, stale, or outside the accepted range.
- Camera pitch reaches either bound; yaw crosses the signed-angle wrap boundary.
- Camera obstruction probing has no hit, a near hit, or a stale disposed scene target.
- W/S/A/D combinations change while camera yaw is moving; backward and strafe remain stable.
- Pointer Lock is lost while W/S/A/D or secondary-button block is held.
- Attack startup turn reaches the cap but the opponent remains outside the actual attack arc.
- A selection command is stale, invalid, sent before confirmation, or refers to an unknown fighter/palette.
- Two players lock the same fighter/palette simultaneously; deterministic mirror separation remains consistent after reconnect.
- A participant changes local selection after room command submission or reconnects with stale local storage.
- Selected runtime content is absent, checksum-invalid, still loading at countdown, or completes after scene disposal.
- Two fighters accidentally share mutable materials, animation state, effects, or selection state.
- A roster profile could exceed safe Health/Guard/movement/attack bounds or create a client/server configuration mismatch.
- A local asset workspace or backup is missing, stale, partially copied, or contains an undeclared heavy file.
- The Windows laptop becomes unavailable only after Mac evidence starts; evidence must record the route rather than substitute silently.

## Requirements

### Functional Requirements

#### Camera and input gate

- **FR-001**: The loaded arena MUST show `Нажмите, чтобы начать`; activating it or the free canvas MUST request Pointer Lock for that exact canvas and MUST NOT also request a light attack. After native Escape release the overlay MUST read `Нажмите, чтобы продолжить`, and recapture MUST also suppress attack.
- **FR-002**: While the arena is active, application handlers for blur, visibility change, pointer leave, mouse leave, mouse release, and canvas boundaries MUST NOT call `exitPointerLock()` or substitute Pointer Capture. Native Escape owns normal release; an actual browser/system loss MUST be observed through `pointerlockchange`, clear held movement/block input, and expose a resume overlay. Arena disposal MAY explicitly exit with a recorded reason.
- **FR-003**: While `document.pointerLockElement` is the canvas, yaw MUST consume only `MouseEvent.movementX`, pitch MUST consume only `MouseEvent.movementY`, and no client/screen/page/offset/drag/pointer position MAY influence camera look. The cursor MUST remain hidden and browser-confined until native release.
- **FR-004**: Camera sensitivity, yaw acceleration/deceleration, pitch acceleration/deceleration, smoothing, pitch bounds, distance, height, shoulder offset, and obstruction probe settings MUST be bounded and data-driven.
- **FR-005**: The player MUST be able to change bounded mouse sensitivity through an accessible local setting.
- **FR-006**: Camera shake MUST remain data-driven, bounded, non-stacking, automatically decaying, and fully disableable.
- **FR-007**: The camera MUST expose an obstruction/collision foundation that can shorten the boom along a validated probe without target lock or forced rotation.
- **FR-008**: W/S/A/D MUST produce normalized camera-relative forward/backward/left-strafe/right-strafe intent from horizontal camera yaw only for all cardinal and diagonal combinations; pitch and animated fighter facing MUST NOT enter the movement basis.
- **FR-009**: Backward and strafe input MUST NOT itself force an instantaneous facing reversal.
- **FR-010**: Camera yaw MUST provide desired facing/attack intent independently of movement intent.
- **FR-011**: Attack startup MAY turn the authority toward accepted camera intent only through a data-driven, bounded, smooth turn allowance; it MUST NOT hard-lock, select a target, bend an attack after activation, or guarantee contact.
- **FR-012**: Primary mouse press while captured MUST request light attack, secondary mouse hold/release MUST request block start/end, and `E` key press MUST request heavy attack with repeat suppression.
- **FR-013**: Browser context-menu, focus, Pointer Lock, repeat, and button-release handling MUST prevent mapping conflicts, stuck block, duplicate commands, and any application-caused lock exit from a background or boundary signal.
- **FR-014**: The UI MUST clearly communicate start/continue capture, Escape-to-release, current capture state, W/S/A/D, primary/light, secondary/block, `E`/heavy, sensitivity, and camera-shake controls. Development builds MUST expose lock identity/change/error/exit telemetry, the last 20 relative deltas, yaw/pitch, environment-signal counts, raw axes, camera basis, intended/predicted/authoritative velocity, and the fact that absolute coordinates are ignored.
- **FR-015**: Existing server authority, prediction, reconciliation, rate/sequence validation, and correction telemetry MUST remain enabled and MUST NOT be weakened through larger tolerance or hidden smoothing.
- **FR-016**: Automated Pointer Lock, camera bounds/smoothing, camera-relative movement, attack-intent, mapping-conflict, and reconciliation regressions MUST pass before roster implementation begins.
- **FR-017**: The Owner MUST manually accept camera/movement feel on a runnable control-gate build before roster implementation begins.

#### Locomotion remediation

- **FR-018**: Visual locomotion MUST distinguish forward, backward, left/right strafe, and turn from authoritative velocity and facing state.
- **FR-019**: Locomotion playback/blending MUST scale with authoritative velocity and remain presentation-only with no root-motion authority.
- **FR-020**: Direction changes, starts/stops, camera turns, and attack enter/exit MUST avoid acceptance-blocking foot slide, teleport, loop inversion, pose pop, or facing snap.
- **FR-021**: One-shot block/hit/guard-break/KO/reset/victory/defeat presentation MUST be deduplicated and MUST NOT restart every snapshot.
- **FR-022**: Locomotion and transition regression tests plus Owner visual review MUST cover local and remote fighters before final readiness.

#### Roster and character select

- **FR-023**: The roster MUST contain exactly four original stable fighter identities covering frost/control, flame/aggression, storm/range, and blade/mobility archetypes without protected content.
- **FR-024**: Kestrel Vale MAY be retained as one identity only when its existing provenance and visual direction remain accurate and its roster role is documented.
- **FR-025**: Each fighter MUST have a stable ID, display name, short biography/archetype description, visual-role statement, asset/presentation mapping, fallback, and bounded gameplay profile.
- **FR-026**: Each fighter MUST remain visually distinguishable through silhouette/proportion/accessory/value/marker choices beyond a simple full-body recolor.
- **FR-027**: Shared humanoid source, rig, and animation foundations MAY be reused, but mutable materials, animation, effects, and disposal state MUST remain instance-local.
- **FR-028**: Each fighter MUST provide at least two palette variants with hue-independent value or marker separation and mirror-match behavior.
- **FR-029**: Each fighter MUST cover idle, forward, backward, strafe left/right, turn, light, heavy, block, blocked hit, directional hit, guard break, KO, reset, victory, and defeat through an explicit animation/fallback map.
- **FR-030**: The character-select flow MUST show four cards with name, original preview/portrait or local 3D preview, concise archetype description, two palette choices, focus/hover state, and explicit confirmation.
- **FR-031**: A player MUST confirm selection before creating or joining a room; selection changes before confirmation MUST NOT mutate server room state.
- **FR-032**: Fighter and palette IDs MUST be strictly validated by the server and included in authoritative participant/room/snapshot state.
- **FR-033**: Both clients MUST see the opponent's confirmed selection after room lock-in; selected fighters MUST load or resolve fallback before countdown starts.
- **FR-034**: Reconnect and mutual rematch MUST reuse the participant's confirmed selection; deliberate return to lobby MUST return that guest to selection before a new room command.
- **FR-035**: Mirror match with identical fighter/palette requests MUST remain supported through a deterministic participant marker/value fallback visible on both clients.
- **FR-036**: Unknown/invalid/stale selection, load failure, checksum failure, or late completion MUST produce a safe recoverable error/fallback and never leak a local path or secret.

#### Authoritative gameplay differentiation

- **FR-037**: Each fighter profile MUST define bounded data-driven movement speed, acceleration/deceleration, turn profile, Health, Guard, light/heavy timing, range, arc, damage, and Guard pressure.
- **FR-038**: Fighter profiles MUST stay inside documented safe minimum/maximum envelopes and MUST be shared/versioned so server authority and client prediction use compatible movement facts.
- **FR-039**: The server MUST remain the only authority for profile acceptance, attack timing/facing turn, hit geometry, damage, Guard/Health, KO, round, rematch, reconnect, and result.
- **FR-040**: Client commands MUST continue to express only sequenced movement, camera-facing, combat, selection, and lifecycle intent; they MUST NOT report a trusted hit, damage, stat, target, or winner.
- **FR-041**: Gameplay differentiation MUST be observable across the four profiles without adding final specials, combo trees, Energy economy, projectile systems, or other out-of-scope mechanics unless separately required to pass the frozen baseline.
- **FR-042**: Existing 60 Hz simulation, 20 Hz snapshots, bounded prediction/reconciliation, rate/size/schema validation, reconnect, best-of-three, rematch, and lobby cleanup behavior MUST remain passing.

#### Local assets, evidence, and stop boundary

- **FR-043**: A versioned roster manifest MUST account for all four identities, variants, presentation modules, animation/fallback maps, gameplay-profile references, provenance, budgets, and checksum expectations.
- **FR-044**: The local heavy-asset workspace MUST use a documented platform-neutral logical layout and environment-selected root; tracked files MUST NOT contain a private absolute filesystem path.
- **FR-045**: A reproducible verify/sync tool MUST detect missing, unexpected, stale, checksum-invalid, over-budget, or partially backed-up local assets without introducing a runtime cloud-storage dependency.
- **FR-046**: The backup procedure MUST create or verify a second local copy of each required local-only heavy asset and record safe checksum/status facts, not private access details.
- **FR-047**: No new large `.blend`, `.glb`, texture, video, or evidence binary MAY enter regular Git; any proposed small binary MUST pass the remaining cumulative hard cap before review.
- **FR-048**: Provenance MUST cover every retained or locally required source/export/preview/script/tool input with origin, author, creation method, license/terms, redistribution state, version, bytes, and checksum where applicable.
- **FR-049**: Automated validation MUST cover Pointer Lock, camera math/settings/obstruction, input conflicts, camera-relative movement, attack direction, locomotion transitions, roster schema/inventory, selection state machine, mirror handling, selected spawn/load/fallback, profile bounds/authority, all prior regressions, format/lint/typecheck/tests/build, JSON/local links, dependencies/licenses/secrets, binaries/LFS/storage/provenance/scope, and `git diff --check`.
- **FR-050**: Manual evidence MUST cover Owner-visible control feel, every direction and mapping, camera during all combat/result states, all four fighters and mirror select, full match, rematch, reconnect, return, visual differentiation, locomotion quality, and fallback.
- **FR-051**: Mac Mini MUST host services, builds, automation, instrumented checks, and LAN preview. Native Owner verdicts MUST use physical MacBook Chrome and physical Windows laptop Edge/Chrome directly; Screen Sharing, VM, and remote desktop MUST NOT substitute for physical mouse/camera/animation/latency judgment. MK-006C's accepted Screen Sharing caveat MUST remain documented, and direct MacBook testing is mandatory in the next interactive phase.
- **FR-052**: Evidence MUST record exact branch/build/config/profile/asset identities, device/browser/graphics route, selection/state coverage, FPS/load/startup/corrections/events/results, visual findings, screenshots stored outside regular Git when large, and limitations without credentials or private access data.
- **FR-053**: Both evidence clients MUST target 60 FPS and MUST NOT remain below 30 FPS continuously for more than five seconds in the representative two-fighter scene.
- **FR-054**: Implementation MUST update the required SpecKit package, GDD, Technical Architecture, context map, implementation log, decision record, and living traceability only for actual MK-006C behavior.
- **FR-055**: Implementation MUST stop after the local four-fighter roster slice and accepted camera/input scheme at `Ready for Review`, `Needs Fix`, or `Blocked`; no commit, push, PR, merge, Railway/Cloudflare/deployment, production arena, remaining content phase, or unrelated feature is permitted before Accepted/Frozen review.

### Key Entities

- **Camera Control State**: Pointer Lock state, desired/current yaw/pitch velocities, sensitivity, bounds, boom offsets, obstruction result, and shake preference.
- **Input Intent**: Sequenced normalized world movement, camera-facing intent, combat action, and lifecycle/selection intent with no trusted outcome.
- **Fighter Definition**: Stable original identity, archetype, preview, asset/presentation mapping, palettes, animation map, fallback, profile ID, and provenance/budget references.
- **Fighter Gameplay Profile**: Bounded authoritative locomotion, resources, attack timing/geometry/damage, and startup-turn values.
- **Palette Variant**: Instance-local material/value settings and non-color participant marker sharing one fighter source.
- **Selection State**: Local browse/preview/confirmed state and server-validated participant fighter/palette lock.
- **Roster Manifest**: Versioned four-fighter inventory and links to presentation, profile, provenance, storage, checksum, and fallback facts.
- **Local Asset Record**: Logical path, role, bytes, checksum, provenance entry, workspace state, backup state, and runtime contract path without a private absolute root.
- **Evidence Record**: Safe exact-build Mac/Windows observations for controls, selection, roster, match authority, performance, storage, and limitations.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Pointer Lock capture, native Escape release, recapture, non-releasing blur/visibility/leave handling, real-loss cleanup, and first-click suppression pass 100% of deterministic cases. Instrumented Mac Mini Chrome and physical Windows Edge/Chrome 10-second up/down/left/right sweeps retain `document.pointerLockElement === canvas`; native manual verdict classification follows FR-051.
- **SC-002**: Camera yaw/pitch remains finite, smooth, and within configured bounds in 100% of deterministic long-frame, high-delta, sensitivity, wraparound, and decay cases.
- **SC-003**: W/S/A/D and all normalized diagonal combinations produce the intended camera-relative direction at every tested yaw with zero backward/strafe sign oscillation.
- **SC-004**: Primary/light, secondary/block, `E`/heavy, Escape/release, context-menu suppression, key repeat, and focus transitions produce zero duplicate or stuck command in automated and physical runs.
- **SC-005**: At attack start, authoritative facing never turns more than the configured allowance toward camera intent; all out-of-arc/range attacks remain valid misses and no hard target selection exists.
- **SC-006**: Reconciliation remains enabled; physical position-correction p95 remains at or below `0.15 m`, with zero ten-second backward reversal or tail jitter on each client.
- **SC-007**: Owner visual review finds zero acceptance-blocking foot slide, teleport, loop inversion, hard transition pop, or animation-driven root displacement in required locomotion/combat/result paths.
- **SC-008**: Character select exposes exactly four original identities and two variants each; 100% of fighter/palette combinations validate, and invalid combinations are rejected without room-state mutation.
- **SC-009**: Four fighters are distinguishable in silhouette/value/marker review beyond recolor, including grayscale mirror inspection, with zero unresolved protected-content or provenance finding.
- **SC-010**: Any roster pairing, including an identical-fighter mirror, completes countdown, light/heavy/block, KO, first-to-two result, mutual rematch, reconnect, and lobby return with identical selections/events/resources/winner on both clients.
- **SC-011**: Profile-bound tests apply 100% of safe movement/resource/attack ranges on the server and reject every out-of-range, stale, client-trusted, or config-mismatched value.
- **SC-012**: One shared accepted heavy source is fetched/loaded no more than once per scene cache while every participant keeps independent palette, animation, marker, effect, selection, and disposal state.
- **SC-013**: Instrumented Mac Mini Chrome/WebGPU and physical Windows Edge/WebGL2 each target 60 FPS, record no continuous sub-30 interval above five seconds, and have zero acceptance-blocking browser/render error; remote observations do not claim native visual-latency judgment.
- **SC-014**: Local asset verification reports 100% required checksum/provenance/backup coverage, zero undeclared heavy file, and zero new heavy binary in the Git diff.
- **SC-015**: All required repository, asset, documentation, security, dependency/license, regression, production-build, Full SpecKit consistency, and `git diff --check` gates pass before review, or every unavailable check and exact blocker is reported.

## Assumptions

- The existing accepted TypeScript/Babylon/browser and authoritative server architecture is retained; ALE-344 does not authorize a stack or service replacement.
- Pointer Lock is a desktop-only acceptance path. Touch/mobile and gamepad completion remain outside this phase.
- The first capture click suppresses light attack; this prevents accidental combat while satisfying both capture and primary-attack mappings.
- Character selection precedes room create/join so the current waiting-arena flow can remain simple and the second join can start countdown only after both valid selections exist.
- Rematch/reconnect reuse the confirmed selection. A deliberate lobby return resets the room but keeps the guest session and returns to selection.
- Kestrel Vale can serve the aggression archetype; three additional original identities may reuse its accepted humanoid binary with materially different data-driven proportions and original procedural silhouette modules for the local MVP.
- Distinct basic profiles are sufficient for MK-006C differentiation. Signature abilities, projectile gameplay, Energy, and final move kits are deferred unless the frozen acceptance criteria prove impossible without one.
- Heavy local workspace and backup roots are environment-specific and never committed. Runtime logical URLs and checksums remain stable so later object-storage migration can preserve the contract.
- Owner manual control acceptance was satisfied as the explicit mid-phase gate. Owner then accepted the final visual result with the explicit test-environment caveat; automated/remote evidence is not presented as a substitute for that judgment.

## Out of Scope

- Railway, Railway Bucket, Cloudflare, deployment, public hosting, or production operations.
- Production arena, final lighting, full VFX/audio/music/voice package, gore, dismemberment, or finishers.
- Final special moves, projectiles, Energy economy, expanded combo trees, dodge/parry/breaker/throws, or balance completion.
- Additional fighters beyond the exact four, protected character assets/likenesses, 2×2/3×3, accounts, ranking, progression, persistence, or matchmaking expansion.
- Mobile/touch input, completed gamepad/remapping system, production accessibility suite, facial dialogue/lip sync, dynamic cloth/hair, or AAA-final character polish.
- Git LFS, cloud object-storage migration, or a new asset vendor/service without separate Owner authority.
- Commit, push, PR, merge, or next-phase implementation before Accepted/Frozen review of the unchanged diff.
