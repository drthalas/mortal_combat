# Feature Specification: Playable 1×1 Combat Slice

**Feature Branch**: `agent/mk-005-playable-combat`

**Created**: 2026-07-31

**Status**: Ready for Review

**Input**: Linear ALE-339 / MK-005 Description, the Owner carry-over findings accepted in ALE-338, and the accepted MK-002/MK-003 product and architecture artifacts.

## Clarifications

### Session 2026-07-31

- Q: Does backward locomotion automatically turn the fighter away from the opponent? → A: No. Backward movement and desired facing are independent intents; holding backward must not produce a 180° facing flip or alternating movement basis.
- Q: What resolves an exact Health tie at the normal timer? → A: One 15-second sudden-death extension runs without resetting resources; if the tie remains exact, that round is replayed from the normal reset/countdown.
- Q: When does a rematch begin? → A: Only after both participants request it; either participant returning to the lobby closes the two-player room cleanly.
- Q: Can tolerance inflation or disabled reconciliation count as the control fix? → A: No. Authority and prediction must share the same bounded locomotion/facing transition, reconciliation stays active, and constants are finalized from physical playtest evidence.
- Q: What qualifies as the controlled-loss evidence? → A: A deterministic documented harness may delay and drop application frames to model 100 ms round-trip delay and 2% loss, but the report must identify this abstraction and may not claim operating-system packet-loss coverage.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Move and turn with confidence (Priority: P1)

As either fighter, I can move forward, backward, and sideways relative to the camera while turning smoothly, so the avatar remains responsive and predictable instead of snapping, vibrating, or fighting the controls.

**Why this priority**: Stable movement is the foundation of every later combat decision. The Owner's physical MK-004 test found abrupt facing changes, missing smoothing, failed backward movement, and backward-input jitter; MK-005 cannot be accepted while any of these defects remains.

**Independent Test**: On both the local and remote client views, hold each movement direction separately, transition between directions, reverse into backward movement for at least ten seconds, and turn through the shortest path. Verify continuous motion, bounded reconciliation, stable backward displacement, and no oscillating facing.

**Acceptance Scenarios**:

1. **Given** a connected fighter in the arena, **When** the player presses forward, backward, left, or right, **Then** the fighter moves in the corresponding camera-relative direction and backward input produces sustained backward displacement.
2. **Given** a fighter moving backward, **When** backward input is held for ten seconds, **Then** movement does not alternate direction, visibly vibrate, or force repeated prediction corrections.
3. **Given** a desired facing direction different from the current direction, **When** the player turns, **Then** the fighter follows the shortest rotation continuously within the configured turn-speed and angular-acceleration limits.
4. **Given** the same input history on the server and predicting client, **When** both advance the simulation, **Then** their movement and facing results agree before network timing differences are applied.
5. **Given** a remote fighter changes movement or facing, **When** snapshots arrive, **Then** the observing client interpolates position and the shortest facing arc without a visible wraparound jump.

---

### User Story 2 - Wait inside the arena and start together (Priority: P1)

As the room creator, I enter the arena immediately and can move while waiting. As the joining player, I enter the same arena and share a clear pre-round countdown before combat becomes active.

**Why this priority**: The arena waiting flow replaces the MK-004 web-page-like holding step with the intended game flow and creates one authoritative transition into combat.

**Independent Test**: Create a room with one client, verify the host is alone in a movable arena with an opponent-waiting message and the room remains joinable, join from a second client, and verify both clients receive the same reset, countdown, and fight start.

**Acceptance Scenarios**:

1. **Given** a guest outside a room, **When** they create a room, **Then** they immediately enter the arena, can move, see `Ожидание соперника`, and the room stays visible and joinable.
2. **Given** a host waiting in the arena, **When** a second guest joins, **Then** both fighters are reset to round spawn state and enter one synchronized `3 → 2 → 1 → FIGHT` sequence.
3. **Given** the room is waiting or counting down, **When** either player attempts to attack, **Then** no attack, damage, guard cost, round timer, or combat result is produced.
4. **Given** the fight has started, **When** a third or stale client attempts to join, **Then** the room is reported as closed to joining and the attempt is rejected safely.

---

### User Story 3 - Complete an authoritative 1×1 match (Priority: P1)

As either fighter, I can use a light attack, heavy attack, and basic block to complete a best-of-three match whose hits, resources, rounds, and result are decided consistently for both players.

**Why this priority**: This is the first playable combat loop and the narrowest slice that validates the accepted server-authoritative architecture.

**Independent Test**: With two independent clients, exercise valid hits, misses, block, guard depletion, cooldown rejection, simultaneous commands, KO, timeout, tie handling, round reset, match result, and rematch or return-to-lobby choices while comparing both views with authoritative events.

**Acceptance Scenarios**:

1. **Given** the round is active and an opponent is inside the configured melee range and frontal arc, **When** a valid light or heavy attack reaches its active phase, **Then** the server emits one identified hit event and applies the configured authoritative effect once.
2. **Given** the target is outside range or arc, the attacker is in a disallowed state, or the command is stale, duplicated, out of order, or inside cooldown, **When** the command is evaluated, **Then** it causes no damage and no duplicate event.
3. **Given** the defender is blocking toward an incoming valid hit and has Guard available, **When** the hit resolves, **Then** Health damage is reduced, Guard is spent, and depletion can cause the minimal documented guard-break state.
4. **Given** a fighter reaches zero Health, **When** the authoritative hit resolves, **Then** the round ends once as a KO and further combat input cannot change that round result.
5. **Given** the 90-second round timer expires, **When** Health percentages differ, **Then** the fighter with the greater percentage wins; an exact tie enters the documented temporary sudden-death rule.
6. **Given** a round ends and neither fighter has two round wins, **When** the inter-round result completes, **Then** both fighters return to full Health and Guard at their spawns and a new countdown begins.
7. **Given** one fighter wins two rounds, **When** the match result is shown, **Then** both clients see the same winner and may request a rematch or return to the lobby.
8. **Given** both players request a rematch, **When** the requests are accepted, **Then** one fresh match begins without stale attacks, duplicated damage, or carried round resources.

---

### User Story 4 - Read the fight at a glance (Priority: P2)

As a player, I see an original fighting-game interface whose lobby, waiting state, HUD, countdown, round result, and match result make the current state and available actions obvious.

**Why this priority**: Readable state is required to play and diagnose the slice, while final character art and arena production remain deliberately deferred.

**Independent Test**: Traverse the complete two-client flow using keyboard and pointer, inspect all focus/hover states and game phases at desktop sizes, and verify that names, Health, Guard, rounds, timer, connection, countdown, and results remain legible without protected assets.

**Acceptance Scenarios**:

1. **Given** a guest is in the lobby, **When** they create, refresh, or join a room, **Then** the controls use a coherent original fighting-game visual language rather than an admin/dashboard presentation.
2. **Given** a player is in the arena, **When** the match phase changes, **Then** the HUD shows both names, Health, Guard, round wins, timer, connection status, and the appropriate waiting/countdown/result overlay.
3. **Given** keyboard navigation or pointer interaction, **When** a control receives focus or hover, **Then** a visible state communicates the action without relying only on color.
4. **Given** final models and arena art are absent, **When** the scene renders, **Then** the primitive presentation remains intentional, readable, and free of protected Mortal Kombat assets.

---

### User Story 5 - Stay consistent under reconnect and impairment (Priority: P2)

As a player on an imperfect connection, I can reconnect during the allowed grace period and continue from authoritative state without duplicated damage or contradictory match results.

**Why this priority**: Combat adds irreversible events to the existing reconnect path, so idempotence and controlled network evidence are required before the slice can be trusted.

**Independent Test**: Disconnect and reconnect one fighter during an active match, then run a reproducible two-client scenario with 100 ms round-trip delay and 2% controlled loss or record the exact external blocker if safe shaping cannot be established.

**Acceptance Scenarios**:

1. **Given** a fighter disconnects inside the reconnect grace period, **When** the valid one-use reconnect claim is presented, **Then** the client receives current movement, combat, timer, resources, and result state without replaying applied events.
2. **Given** delayed, duplicated, missing, or out-of-order combat commands and events, **When** the authoritative sequence is processed, **Then** damage and round/match transitions remain idempotent and identical for both clients.
3. **Given** the controlled impairment scenario, **When** both players move, attack, block, and complete at least one round, **Then** the run records latency, corrections, event consistency, and any observed limitation without hiding failures.

### Edge Cases

- The host disconnects while alone in the waiting arena, reconnects within grace, or lets the claim expire.
- The second player joins while the host is moving near an arena boundary.
- Attack and block commands arrive on the countdown-to-fight boundary or exactly as a round ends.
- Both active attacks could connect on the same authoritative tick.
- A target crosses the range or arc boundary between windup and the active phase.
- Guard reaches exactly zero on a blocked hit, and another command arrives during guard break.
- Both fighters reach zero Health on the same tick or have exactly equal Health when time expires.
- A disconnect happens after damage is applied but before the client receives the corresponding event.
- A reconnecting client presents a replayed claim or old movement/combat sequence.
- One player requests rematch while the other leaves or remains undecided.
- A remote facing angle crosses the ±180° boundary.
- Browser focus is lost while movement, block, or attack input is held.

## Requirements _(mandatory)_

### Functional Requirements

#### Controls remediation

- **FR-001**: Movement MUST support forward, backward, and lateral camera-relative input independently and in normalized combinations.
- **FR-002**: Backward input MUST preserve a stable backward movement direction and MUST NOT implicitly reverse desired facing every simulation step.
- **FR-003**: Movement speed, movement acceleration, movement deceleration, turn speed, angular acceleration, and angular deceleration MUST be data-driven and shared by authority and prediction.
- **FR-004**: Facing MUST rotate along the shortest arc with continuous bounded change; no simulation or presentation layer may replace it with an unbounded instantaneous direction jump.
- **FR-005**: Authority and local prediction MUST use the same movement/facing transition rules, including arena bounds and time-step behavior.
- **FR-006**: Reconciliation MUST remain enabled, replay only unacknowledged inputs, and produce measured corrections rather than hiding disagreement behind increased tolerance.
- **FR-007**: Remote presentation MUST interpolate position and shortest-arc facing without wraparound snaps.
- **FR-008**: The implementation MUST include regression coverage for sustained backward motion, facing interpolation, and bounded reconciliation.
- **FR-009**: Final control constants MUST be recorded after a two-client manual playtest; test thresholds may not be relaxed solely to make a defect pass.

#### Arena waiting and start

- **FR-010**: Room creation MUST place the host immediately into the arena with movement enabled.
- **FR-011**: A one-player arena MUST show `Ожидание соперника`, remain publicly listed, and remain joinable until closed or expired.
- **FR-012**: The second successful join MUST close the room to further joins, reset both fighters, and begin one synchronized countdown.
- **FR-013**: The pre-round sequence MUST visibly present `3`, `2`, `1`, and `FIGHT` to both clients from authoritative phase timing.
- **FR-014**: Attacks, damage, Guard spending, and the round timer MUST remain inactive until the fight phase begins.

#### Basic combat

- **FR-015**: Each fighter MUST have a light attack, heavy attack, and basic block; no special move, combo system, parry, breaker, throw, or finisher is included.
- **FR-016**: Every attack MUST progress through windup, active, and recovery phases and obey a data-driven cooldown.
- **FR-017**: The authority MUST validate attacker state, target state, range, frontal arc, phase, cooldown, sequence, and match phase before applying a hit.
- **FR-018**: Melee targeting MUST use an explicit horizontal range and frontal arc/cone rather than client-reported collision or damage.
- **FR-019**: Each accepted combat event MUST have a unique event identifier and authoritative simulation tick, and MUST be applied at most once by every consumer.
- **FR-020**: Health and Guard MUST each start at 100 for every normal round.
- **FR-021**: A valid unblocked hit MUST reduce Health by the configured light or heavy damage exactly once.
- **FR-022**: A valid frontal block with Guard available MUST reduce Health damage, spend Guard, and enter the minimal documented guard-break state when Guard is depleted.
- **FR-023**: Blocking from the wrong facing, blocking without Guard, or blocking during a disallowed state MUST NOT receive the valid-block reduction.
- **FR-024**: The combat shape MUST identify attacker and target explicitly so a future team mode cannot accidentally damage an ally; team combat itself remains out of scope.
- **FR-025**: Authoritative KO, round result, and match result transitions MUST be single-shot and immune to duplicate or stale commands.

#### Round and match lifecycle

- **FR-026**: A normal round MUST last 90 seconds and end on KO or timer expiry.
- **FR-027**: Timer expiry MUST compare remaining Health percentages; an exact tie MUST enter one 15-second sudden-death extension without a resource reset, followed by a replayed round if still tied.
- **FR-028**: A match MUST be best-of-three: the first fighter to two round wins wins the match.
- **FR-029**: A new normal round MUST reset position, facing, Health, Guard, active actions, cooldowns, and transient combat events for both fighters.
- **FR-030**: Both clients MUST receive the same countdown, timer, resources, round wins, round result, and match result from authoritative state.
- **FR-031**: After a match, both players MUST be offered rematch and return-to-lobby actions; a rematch starts only after both participants request it.
- **FR-032**: Leaving after a match or during a room lifecycle MUST cleanly close the two-player room and return affected connected guests to the lobby.

#### Network continuity and UI

- **FR-033**: Combat commands MUST be sequenced and bounded; stale, duplicate, out-of-order, invalid, and over-rate commands MUST be rejected without mutating combat state.
- **FR-034**: Movement prediction and reconciliation MUST continue during attack, block, countdown, and result presentation according to the phase's movement allowance.
- **FR-035**: Reconnect/resync MUST include current match phase, timer, resources, action states, round score, and a combat-event watermark so already-applied events are not duplicated.
- **FR-036**: The server MUST retain the accepted 60 Hz simulation and 20 Hz snapshot baselines unless measured evidence justifies a documented change.
- **FR-037**: The product MUST provide an original fighting-game UI shell across lobby, waiting arena, HUD, countdown, round result, and match result.
- **FR-038**: The arena HUD MUST display both player names, Health, Guard, round wins, round timer, connection condition, and phase-specific messaging.
- **FR-039**: Interactive controls MUST have visible pointer-hover and keyboard-focus states and remain readable at the supported desktop viewport.
- **FR-040**: The slice MUST NOT include protected franchise assets, final character models, character-specific kits, final arena art/lighting, or other explicitly excluded systems.
- **FR-041**: Acceptance evidence MUST include a real Mac Mini plus Windows-laptop run; Mac Mini plus VM is allowed only if the physical laptop is unavailable and the blocker is recorded.
- **FR-042**: A reproducible 100 ms round-trip / 2% loss scenario MUST be executed with a documented harness, or the exact safe-environment blocker MUST be recorded without claiming the network envelope passed.
- **FR-043**: Evidence MUST record controls behavior, fight lifecycle, reconnect, frame/network observations, corrections, and combat-event consistency without secrets or reconnect claims.

### Key Entities

- **Participant**: One guest-controlled fighter, including identity, transform, velocity, facing motion, connection status, Health, Guard, action state, cooldowns, and round wins.
- **Input Intent**: A sequenced camera-relative movement and desired-facing request used identically by authority and prediction.
- **Combat Command**: A sequenced request to begin light attack, heavy attack, block, or a post-match action; it never carries trusted damage or hit results.
- **Attack Definition**: Data-driven windup, active, recovery, cooldown, range, arc, Health damage, and Guard pressure for one basic attack.
- **Combat Event**: An identified authoritative occurrence such as attack start, block, hit, guard break, KO, round result, or match result.
- **Room**: A two-seat public session that moves through waiting, countdown, fighting, result, rematch, and closed states.
- **Round State**: Authoritative timer, phase, sudden-death state, resources, transient attacks, and single winner or replay outcome.
- **Match State**: Best-of-three score, current round number, result, and rematch intents.
- **World Snapshot**: A point-in-time authoritative view of transforms, input acknowledgements, combat state, match state, and latest event watermark.
- **Evidence Record**: Safe machine-readable facts from automated and independent-browser validation.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Each of forward, backward, left, and right input produces the intended camera-relative displacement on both clients in 100% of automated direction cases.
- **SC-002**: Ten seconds of uninterrupted backward input produces no direction-sign oscillation, no facing flip-flop, and no visible backward jitter in the required two-client run.
- **SC-003**: Facing changes stay on the shortest arc and inside the configured speed/acceleration envelope in 100% of deterministic tests, including the ±180° boundary.
- **SC-004**: Local reconciliation remains enabled and its measured position-correction p95 remains at or below 0.15 m during the two-client control and combat scenarios.
- **SC-005**: A host reaches a movable waiting arena in under two seconds after room creation on the local network, and the second join causes both clients to display the same fight start within one snapshot interval.
- **SC-006**: In automated geometry/state tests, 100% of valid light/heavy hits apply exactly once and 100% of out-of-range, out-of-arc, stale, duplicate, cooldown, or wrong-phase attempts apply zero damage.
- **SC-007**: Two independent clients complete at least one KO round, one block/Guard interaction, one round transition, and a full first-to-two match with identical authoritative winners and resource values.
- **SC-008**: The 90-second timeout and exact-tie temporary rule produce one deterministic round outcome in 100% of lifecycle tests.
- **SC-009**: Disconnect/reconnect during combat produces zero duplicate damage, KO, round-result, or match-result applications in automated and manual evidence.
- **SC-010**: The fighting UI exposes every required HUD datum and visible hover/focus states, with no protected assets or final character/arena content in the review diff.
- **SC-011**: The required Mac Mini plus Windows-laptop scenario sustains at least 30 FPS per client during observed combat and records RTT, frame rate, tick/snapshot rate, traffic, corrections, and event consistency.
- **SC-012**: The controlled 100 ms round-trip / 2% loss run completes movement, block, attack, and at least one round without contradictory authoritative state; otherwise the report explicitly marks the envelope unverified and names the exact blocker.
- **SC-013**: Formatting, lint, strict type checking, builds, unit, contract, integration, network, documentation-link, JSON, secret, dependency, and diff checks all pass before review.

## Assumptions

- ALE-339 and the latest Owner comments are canonical; accepted MK-002/MK-003 documents and the merged MK-004 implementation remain the baseline.
- Keyboard and pointer are the acceptance input path: WASD movement, primary pointer button for light attack, secondary pointer button for heavy attack, and Left Shift for block. Gamepad completion remains deferred.
- The temporary exact-tie rule is one 15-second sudden-death extension without reset, then replay of the round if still tied; it can be revisited with playtest evidence in a later task.
- Combat tuning begins with explicit provisional data-driven values and is finalized only after the required manual playtest; changing a tolerance or disabling reconciliation is not a valid remediation.
- In-memory room/session state, two participants, one server process, the accepted simulation/snapshot rates, and the existing reconnect grace remain sufficient for this slice.
- No Energy resource, character selection, character-specific abilities, combo grammar, persistence, account system, team mode, deployment, final models, or final arena production is required.
- WebSocket delivery is reliable and ordered in normal operation; the controlled-loss harness may deliberately delay/drop application frames to exercise stale/duplicate/recovery behavior and must document that limitation precisely.

## Dependencies

- Accepted Product Vision, GDD, living product specification, and traceability from MK-002.
- Accepted Technical Architecture, ADRs, protocol boundaries, performance budgets, and MVP plan from MK-003.
- Merged primitive two-client room, movement, prediction/reconciliation, interpolation, reconnect, diagnostics, and physical-device evidence from MK-004.
- Access to the physical Windows laptop for final acceptance, with the existing VM as the explicitly allowed fallback only when needed.

## Out of Scope

- Final Sub-Zero, Scorpion, Raiden, or Kitana models, animations, voices, or character-specific move kits.
- Special moves, Energy, combo chains, cancels, parry, breaker, grabs, throws, blood/gore, fatalities, or finishers.
- Final arena geometry, art, lighting, cinematic cameras, post-processing polish, or protected Mortal Kombat assets.
- Team combat, matchmaking, accounts, persistence, database services, analytics, anti-cheat hardening beyond the scoped authority checks, Railway configuration, deployment, or production operations.
- Any application scaffold replacement, framework migration, unrelated refactor, or new functionality outside the primitive 1×1 slice.
