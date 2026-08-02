# Feature Specification: Product Vision and GDD

**Feature Branch**: `agent/mk-003-technical-architecture`

**Created**: 2026-07-31

**Status**: Accepted / Frozen product baseline; living implementation update through MK-006D

**Input**: Linear ALE-336 Description and Owner comments through 2026-07-31 17:02 UTC; ALE-337 Accepted technical/playtest baselines; ALE-344 accepted local controls/roster scope; ALE-347 local MVP polish scope and final `Audio fix accepted` verdict as of 2026-08-02

## Canonical Source and Precedence

- Canonical product requirements come from the current Linear ALE-336 Description and comments by Owner Александр Романов.
- When Owner comments conflict, the most recent Accepted / Frozen decision wins.
- The updated Description is the consolidated baseline unless a later Owner comment explicitly supersedes it.
- Repository documents are living mirrors of those decisions; they do not independently change product scope.
- Proposed values and unresolved decisions are kept separate from Accepted / Frozen requirements in `open-questions.md`.

## Clarifications

### Session 2026-07-31

- Q: Which room-discovery flow is canonical after conflicting Owner comments? → A: The latest decision requires `Создать игру` and `Найти игру` with an in-application list of open rooms; private codes and shareable URLs are not the primary MVP flow.
- Q: Which resource model is canonical after the earlier health-only proposal? → A: The latest decision requires visible Health, Guard, and Energy; Stamina is excluded unless later playtest evidence proves its value.
- Q: Does aiming use hard target lock? → A: No; camera direction, position, distance, timing, and actual hit geometry determine attacks, with only bounded non-guaranteed gamepad assistance and a narrow melee startup turn allowed.
- Q: Which roster is Accepted for the first family Railway version? → A: Sub-Zero, Scorpion, Raiden, and Kitana; legal risk remains explicit, the project is not official or licensed, extracted official assets require a separate Owner decision, and the content must remain replaceable by original equivalents.
- Q: What constitutes network-readiness evidence? → A: A full match on two independent client environments, preferably Mac Mini plus the physical Windows laptop and otherwise Mac Mini plus VM; two tabs on one client never qualify.
- Q: Which ALE-337 playtest numbers are Accepted rather than merely Proposed? → A: Guard 100, Energy 100, 90-second round, health-percentage timeout, one short sudden-death extension for exact ties, 5-second reconnect pause, 30-second process-local return window, 60 FPS target/30 FPS floor, and support envelope through 100 ms RTT/2% packet loss; residual tuning/device details remain Open.

### Session 2026-08-01 — MK-006C living implementation boundary

- Q: Does the local four-fighter implementation replace the Accepted first-family Railway roster decision? → A: No. ALE-344 authorizes Aster Rime, Kestrel Vale, Orun Coil, and Sena Gale as an original local MVP validation set. It proves select/mirror/profile/network behavior without silently changing the separately Frozen first-family names or claiming protected content.
- Q: Which desktop mapping is now the accepted implemented subset? → A: Exact-canvas Pointer Lock with native Escape release; relative mouse yaw/pitch; horizontal-yaw camera-relative W/S/A/D; LMB light, RMB block, and `E` heavy. Default sensitivity is `0.85` with the retained slider.
- Q: How are local fighters distinct without breaching the binary cap? → A: All four reuse one accepted project-owned GLB/rig/animation inventory and apply instance-local original proportions, silhouette modules, value-aware palettes, seat markers, and bounded basic profiles. Unique production source models remain deferred.
- Q: Does this phase choose deployment or remote asset storage? → A: No. Two checksummed environment-selected Mac Mini roots provide primary/backup working copies. Object storage, Railway Bucket, Cloudflare, deployment, and public transport remain separately gated.

### Session 2026-08-02 — MK-006D living implementation boundary

- Q: Does Broken Meridian change authoritative arena geometry? → A: No. The local-MVP rendition preserves the existing flat `16 m × 10 m` server bounds and safe spawns; landmarks, horizon, lighting, fog, and visible boundary treatment are non-colliding presentation. The broader OQ-011 footprint/verticality remains unresolved.
- Q: What is allowed to trigger VFX/audio? → A: Existing server event sequences, phase/tick identities, result/participant facts, and deterministic cadence derived from authoritative velocity/tick. Local hit guesses and animation callbacks cannot decide contact feedback.
- Q: How is original audio stored without consuming the binary budget? → A: Fifteen project-authored numeric synthesis recipes generate checksum-pinned mono PCM at runtime; Git contains no audio binary and gameplay has a safe silence fallback.
- Q: Does MK-006D change gameplay, dependencies, or deployment? → A: No. Protocol v3, config `mk006c-v2`, server authority, roster profiles, damage/Guard/timing, dependencies/lockfiles, Railway/Cloudflare, and deployment remain unchanged.
- Q: What completes acceptance? → A: Mac Mini automation plus direct physical MacBook Chrome and physical Windows Edge/Chrome review of the exact LAN build, followed by an explicit Owner local-MVP verdict. Screen Sharing/VM/CDP alone cannot supply the qualitative verdict.
- Q: What remains after MK-006D acceptance? → A: Fighter models/silhouettes,
  locomotion/attack/hit animations, and arena art require further visual polish; a genuinely musical
  light original loop will later replace the accepted silence fallback. These items do not reopen the
  frozen local-MVP scope.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Start and Complete a Network Match (Priority: P1)

As a guest player, I can open the browser game, enter a temporary name, create or find an open room, choose a fighter, become ready, and complete a 1×1 match with another person over the internet.

**Why this priority**: A real two-client network match is the minimum proof that the technical MVP delivers its core value.

**Independent Test**: On two independent client environments, create an open room on Client A, find and join it from Client B, select fighters, ready both players, complete a best-of-three-round match, then rematch or return to the lobby.

**Acceptance Scenarios**:

1. **Given** two guests opened the same deployed version, **When** one creates an open room and the other uses `Найти игру`, **Then** the second guest sees the room and can join before the match starts.
2. **Given** two guests are in one lobby, **When** both choose fighters and mark themselves ready, **Then** a network 1×1 match begins on the MVP arena.
3. **Given** a player wins two rounds, **When** the match result is shown, **Then** both players can choose rematch or return to the lobby.
4. **Given** a room already has a match in progress, **When** another guest views the room list, **Then** the room is shown as unavailable and cannot be joined.

---

### User Story 2 - Fight Through Direction, Timing, and Positioning (Priority: P1)

As a player, I control movement, camera, attack direction, distance, defense, and timing directly, so victory comes from readable 3D arena-fighting skill rather than target lock or automatic aiming.

**Why this priority**: Directional combat without hard lock-on is the defining gameplay promise and the basis of the intended skill ceiling.

**Independent Test**: Using keyboard/mouse and then gamepad, verify movement relative to camera, deliberate hits and misses for every required attack geometry, defensive responses, resource behavior, and the absence of guaranteed auto-targeting.

**Acceptance Scenarios**:

1. **Given** an opponent is outside an attack volume, **When** the player attacks without correcting direction or distance, **Then** the attack misses.
2. **Given** multiple opponents are inside the same valid arc, path, or area in a future team-mode test, **When** the attack becomes active, **Then** all valid targets can be hit without target switching.
3. **Given** a gamepad player enables limited aim assistance, **When** an attack starts, **Then** assistance may make a small bounded correction but cannot guarantee a hit.
4. **Given** a defender reads an attack, **When** the defender blocks, parries, dodges, or uses breaker within the applicable rule, **Then** the corresponding counterplay resolves predictably.

---

### User Story 3 - Play a Readable, Complete Combat Loop (Priority: P1)

As a new or returning player, I can understand health, guard, energy, round state, hit feedback, and available actions while experienced players can build short combos and counter them without infinite control chains.

**Why this priority**: The match must be both approachable and deep; an unreadable HUD or unbounded stun invalidates the core combat loop.

**Independent Test**: Play full rounds while exercising normal attacks, special attacks, block, guard break, parry, dodge, breaker, knockdown recovery, a super move, and a staged finisher; verify visible state and anti-stun protections.

**Acceptance Scenarios**:

1. **Given** a player blocks repeatedly, **When** Guard reaches zero, **Then** guard break creates a short readable vulnerability and Guard later recovers under the documented conditions.
2. **Given** a player spends Energy, **When** the player waits or performs approved combat actions, **Then** Energy recovers while strong actions remain protected from spam.
3. **Given** a player is caught in a long or multi-attacker sequence, **When** combo and stun thresholds are reached, **Then** scaling, diminishing hit stun, breaker access, launch limits, or safe recovery prevent an infinite stun lock.
4. **Given** a round ends, **When** the next round begins, **Then** Health is fully restored and the round state is reset according to the GDD.

---

### User Story 4 - Run Reliably on the Target Browser Environments (Priority: P2)

As a desktop player on Windows or macOS, I can launch the game from a link, select scalable graphics settings, and play with stable, responsive presentation on the stated target device class.

**Why this priority**: Browser accessibility, frame stability, and network responsiveness are explicit priorities and constrain every later technical choice.

**Independent Test**: Run the same deployed build on the approved macOS and Windows client matrix, capture load time, frame-rate observations, input responsiveness, network conditions, and a complete match result.

**Acceptance Scenarios**:

1. **Given** a supported desktop browser and target-class device, **When** the player opens the game link, **Then** the game reaches an interactive entry state within the documented launch budget.
2. **Given** a demanding combat moment, **When** automatic or manual quality reduction is applied, **Then** gameplay remains readable and above the minimum frame-rate floor.
3. **Given** two independent client environments, **When** they complete the required match and reconnect scenarios, **Then** evidence identifies both environments, browsers, deployed URL, observed frame rate, latency, and results.

---

### User Story 5 - Extend the Product to Team Arena Modes (Priority: P3)

As a future team-mode player, I can participate in 2×2 and later 3×3 matches where every person controls one simultaneously active fighter and team tactics do not create unavoidable infinite control.

**Why this priority**: These modes are not part of the technical MVP, but their product rules must constrain the next architecture so the 1×1 foundation does not require complete replacement.

**Independent Test**: Review the GDD and product model against four-player and six-player tabletop scenarios, confirming participant counts, elimination, spectating, team victory, multi-target attacks, friendly-fire rules, and anti-stun protections without claiming implementation.

**Acceptance Scenarios**:

1. **Given** a future 2×2 round, **When** one fighter is defeated, **Then** that player spectates and the remaining fighters continue simultaneously until both members of one team are defeated.
2. **Given** two allies attack one opponent, **When** both attacks connect, **Then** focus fire is allowed but the documented protections prevent an infinite stun lock and do not grant an automatic stat boost to the outnumbered fighter.
3. **Given** a future 3×3 phase, **When** six active fighters are considered, **Then** the product rules, arena constraints, camera readability, room capacity, and evidence model scale without changing the identity of 1×1.

### Edge Cases

- Duplicate or empty temporary names must not make lobby participants indistinguishable; the display policy remains an Open Question.
- A room that fills, starts, closes, or changes state while the browser list is visible must reject stale join attempts with a clear recoverable result.
- A guest disconnecting in lobby, during a round, between rounds, or on the result screen uses the Accepted 5-second pause/30-second process-local return baseline; the terminal round/match outcome after expiry remains `OQ-004`.
- Simultaneous final hits must resolve deterministically as a win, loss, or draw according to an Owner-approved rule.
- Camera obstruction, arena boundaries, stairs, ramps, height tolerance, and overlapping fighters must not turn direction-based attacks into hidden auto-targeting.
- A projectile, dash, or ground-targeted attack crossing arena bounds or obstacle geometry must stop or resolve according to a visible per-ability rule.
- A block hit that exhausts Guard and deals damage in the same instant must follow one documented order of operations.
- Parry, dodge invulnerability, breaker, throw, knockdown recovery, and super-move interactions must have explicit precedence before implementation.
- Loss of focus, controller disconnect, input-device switching, unsupported browser features, slow asset delivery, and degraded network conditions must produce recoverable feedback.
- Preset finisher and dismemberment sequences must not break camera readability, frame-rate floors, reduced-motion settings, or match-state progression.
- Content derived from protected references must be removable without changing core combat requirements or traceability identifiers.

## Requirements _(mandatory)_

### Functional Requirements

#### Product and Platform

- **FR-001**: The product MUST be a browser-only modern 3D arena fighting game for desktop browsers on Windows and macOS.
- **FR-002**: Mobile-browser support MUST remain outside the technical MVP.
- **FR-003**: Players MUST move freely through a three-dimensional arena using a distant third-person camera positioned slightly above and behind the fighter.
- **FR-004**: The visual direction MUST be modern, expressive, moderate, scalable, and optimized; photorealism MUST NOT be an MVP goal.
- **FR-005**: Stable frame rate, responsive control, combat readability, and fast link-based access MUST take priority over visual excess.
- **FR-006**: Combat MUST feel fast in perception and medium-dynamic rather than chaotic, with short aggressive matches and a high skill ceiling.
- **FR-007**: The game MUST NOT adopt the defining play patterns of a Souls-like, MOBA, or hero shooter.
- **FR-008**: The technical MVP MUST contain four distinct fighters, one quality 3D arena, and network 1×1.
- **FR-009**: The technical MVP MUST be proven through a complete internet match between two independent client environments, not two tabs on one client.
- **FR-010**: 2×2 and 3×3 implementation MUST remain outside the technical MVP while their accepted product constraints remain inputs to future architecture.

#### Guest Entry, Rooms, and Lobby

- **FR-011**: A player MUST enter a temporary display name without creating an account, password, or persistent profile.
- **FR-012**: The main screen MUST expose separate `Создать игру` and `Найти игру` actions.
- **FR-013**: Creating a game MUST publish an open room to an in-application room list; codes and shareable URLs MUST NOT be the primary MVP discovery flow.
- **FR-014**: Each room-list entry MUST show creator name, mode, occupied and available slots, waiting or in-progress status, and join availability.
- **FR-015**: A room whose match has started MUST NOT accept a new participant.
- **FR-016**: Joined players MUST see lobby membership, fighter selections, and ready state before match start.
- **FR-017**: The match MUST start only after both 1×1 participants have selected fighters and become ready.
- **FR-018**: After a completed match, both players MUST be able to start a rematch or return to the lobby.
- **FR-019**: Active-match reconnect MUST use a 5-second grace pause and a 30-second process-local return window; observable lobby, active-round, inter-round, result and terminal-expiry behavior MUST be defined before network implementation is accepted.

#### Match Rules and State

- **FR-020**: A 1×1 match MUST contain two human-controlled fighters and be won by the first player to win two rounds.
- **FR-021**: Health MUST be fully restored between rounds.
- **FR-022**: Round, match, rematch, and return-to-lobby transitions MUST be visible and deterministic for both clients.
- **FR-023**: A started match MUST preserve authoritative participant, fighter, score, and round state across both clients.
- **FR-024**: A round MUST use a 90-second timer, higher remaining Health percentage MUST win at timeout, and one short sudden-death extension MUST resolve an exact percentage tie; the extension duration and still-tied outcome remain Proposed under `OQ-003`.

#### Directional Combat and Controls

- **FR-025**: Keyboard/mouse control MUST use WASD for camera-relative movement and the mouse for camera and attack direction.
- **FR-026**: Gamepad control MUST use the left stick for movement and the right stick for camera and attack direction.
- **FR-027**: Fighter facing MUST respond quickly to the chosen attack direction without converting into hard target lock.
- **FR-028**: Hard lock-on and automatic attack completion toward a selected enemy MUST NOT be base mechanics.
- **FR-029**: Gamepad aim assistance MAY provide a small configurable bounded correction but MUST NOT guarantee a hit.
- **FR-030**: A melee attack MAY rotate the fighter through only a narrow bounded angle at startup to preserve responsiveness.
- **FR-031**: Hit resolution MUST account for active timing, attacker direction, distance, target position, and actual attack geometry.
- **FR-032**: The combat vocabulary MUST support melee arc, cone, line, non-homing projectile, ground-targeted area, radial area, and directional dash or charge geometries.
- **FR-033**: One attack MUST be able to hit multiple valid opponents inside its geometry without target switching.
- **FR-034**: The movement vocabulary MUST include walk, run, sprint, dodge or dash, and recovery from knockdown.
- **FR-035**: The attack vocabulary MUST include short combos, light attacks, heavy attacks, grabs, throws, melee abilities, limited ranged abilities, directional special abilities, super moves, and staged finishers.
- **FR-036**: The defense vocabulary MUST include block, parry, dodge, breaker, and safe recovery rules.
- **FR-037**: Hit stun, combo scaling, diminishing returns, repeated-launch limits, breaker availability, and short safe knockdown recovery MUST prevent infinite stun locks.
- **FR-038**: Two attackers MAY focus one opponent in future team modes; the outnumbered fighter MUST NOT receive automatic damage or stat amplification.
- **FR-039**: Small height differences, ramps, and stairs MAY affect positioning, while attack checks MUST remain primarily horizontal with a documented height tolerance.
- **FR-040**: Full aerial combat and complex multi-level platforming MUST remain outside the technical MVP.
- **FR-041**: Ranged combat MUST remain secondary to melee; projectiles MUST be non-homing, readable, and avoidable.
- **FR-042**: No more than one of the four MVP fighters MAY be a strongly ranged archetype.
- **FR-043**: Camera response to incoming hits MUST NOT abruptly remove player control; camera shake MUST be moderate and disableable.

#### Resources and HUD

- **FR-044**: The HUD MUST expose Health, Guard, and Energy clearly enough for children and first-time players while keeping combat readable.
- **FR-045**: Health MUST NOT regenerate automatically during a round except through a separately Accepted mechanic.
- **FR-046**: Guard MUST be spent by blocking, recover after a period without blocking or taking hits, and create a short vulnerability when depleted.
- **FR-047**: Energy MUST fund special abilities, enhanced moves, breaker and/or super moves under a documented cost model.
- **FR-048**: Energy MUST recover through time and/or successful combat actions, prevent repeated strong-action spam, and never leave a player without basic available actions for a prolonged period.
- **FR-049**: A separate Stamina meter MUST NOT enter the baseline unless playtest evidence demonstrates clear value beyond cooldowns, timing windows, and existing resources.
- **FR-050**: Guard maximum 100 and Energy maximum 100 are Accepted initial technical/playtest baselines from ALE-337; all other exact recovery, gain, cost, threshold, guard-break, and reset values MUST remain marked Proposed until Owner acceptance.

#### Fighters, Violence, and IP Boundary

- **FR-051**: The four fighters MUST be self-sufficient fighting-game characters differentiated by style, speed, reach, power, defense, and move set rather than mandatory tank, healer, or support roles.
- **FR-052**: The first family Railway version MUST use the fighter names Sub-Zero, Scorpion, Raiden, and Kitana under the documented legal risk and MUST NOT present that roster as official or licensed.
- **FR-053**: The product MUST NOT be presented as official Mortal Kombat or as licensed without evidence, and MUST NOT use assets extracted from official games without a separate Owner decision.
- **FR-054**: Names, models, music, effects, dialogue, animations, finishers, and move sets MUST remain replaceable by original content without changing the core combat model.
- **FR-055**: The first family Railway roster MUST remain recognizably close to the four selected references in visual perception and combat behavior while allowing small differences in models, costumes, animations, effects, timing, and move details; original replacement concepts MUST remain available as a later migration path.
- **FR-056**: The MVP MAY use blood, staged finishers, and pre-authored dismemberment variants; fully dynamic body-damage or dismemberment MUST remain deferred.

#### Arena and Presentation

- **FR-057**: The technical MVP MUST contain one cohesive 3D arena with documented theme, dimensions, zones, boundaries, obstacles, modest verticality, camera sightlines, and performance constraints.
- **FR-058**: The competitive arena variant MUST minimize environmental influence on match outcome.
- **FR-059**: Traps, fire, pits, and destructible hazards MAY appear only in a later casual variant.
- **FR-060**: Arena layout and readability constraints MUST account for 1×1, future 2×2, and later 3×3 without requiring the MVP arena to ship every future-mode feature.

#### Performance, Accessibility, and Delivery

- **FR-061**: The product budget MUST target 60 frames per second and define 30 frames per second as the minimum temporary floor during worst-case supported combat scenes; feasibility on the exact supported device matrix remains to be validated.
- **FR-062**: Scalable quality settings and graceful degradation MUST reduce particles, shadows, post-effects, and geometric detail before sacrificing combat clarity.
- **FR-063**: The GDD MUST state a target device class, supported browser matrix, launch-time budget, input-response budget, and network playability envelope for later technical validation.
- **FR-064**: The HUD, targeting feedback, hit feedback, room states, and error states MUST be understandable without relying only on color.
- **FR-065**: Reduced camera shake MUST be available, and camera behavior MUST preserve orientation and control during hits and finishers.
- **FR-066**: Railway is the Accepted deployment platform for the later technical phase; the target delivery flow MUST use a Railway URL and automatic deployment from `main`.
- **FR-067**: MK-002 MUST NOT create Railway services, configure deployment, or select the final engine, networking model, or application stack.

#### Validation and Living Specification

- **FR-068**: Each future implementation increment MUST follow the documented build, local run, automated check, manual browser check, test deployment, two-client validation, evidence collection, comparison, correction, and living-spec update loop.
- **FR-069**: The preferred network proof MUST use a Mac Mini and the physical Windows laptop at `192.168.1.87` or its saved hostname; a Mac Mini host plus VM is the required fallback attempt.
- **FR-070**: Two tabs or windows on one operating-system client MUST NOT count as proof of network readiness.
- **FR-071**: If neither physical-laptop nor VM two-client validation can be executed in a future implementation phase, that phase verdict MUST be `Blocked`.
- **FR-072**: Evidence MUST identify version, deployed URL, devices, operating systems, browsers, scenarios, results, frame-rate and latency observations, relevant logs, and screenshot or video references.
- **FR-073**: Reference validation MUST use `reference → intended behaviour → implementation → status → deviation → evidence` and MUST NOT claim fidelity without actual comparison evidence.
- **FR-074**: Accepted Owner changes MUST update the living spec, GDD, acceptance status, and traceability; conflicting implementation MUST NOT silently replace requirements.

#### Future Team-Mode Boundaries

- **FR-075**: The next 2×2 phase MUST support four connected people in two teams, one simultaneously active fighter per person, no character switching, and one life per fighter per round.
- **FR-076**: A defeated 2×2 player MUST spectate until the round ends; a team wins the round after both opponents are defeated; the first team to two round wins wins the match.
- **FR-077**: Friendly damage MUST be disabled, allies MUST NOT block ordinary melee attacks, and ability-specific projectile interaction with allies MUST require an explicit rule.
- **FR-078**: Focus fire MUST remain legal while diminishing hit stun, combo scaling, breaker gain, launch limits, and safe recovery prevent infinite team stun locks.
- **FR-079**: The future 3×3 product model MUST support six simultaneously active human-controlled fighters and preserve direction-based multi-target combat.
- **FR-080**: Room capacity, team identity, spawn layout, arena sightlines, HUD readability, spectating, victory rules, evidence, and performance budgets MUST be representable for 3×3 before that phase is planned.

### Key Entities

- **Guest Session**: A temporary player identity for one browser session, including display name, connection state, and input preference; it is not an account.
- **Game Room**: A discoverable waiting or in-progress session with creator, mode, capacity, occupancy, joinability, and lifecycle state.
- **Lobby Participant**: A guest associated with one room, including selected fighter, ready state, team assignment when applicable, and connectivity state.
- **Fighter Definition**: A replaceable product-level combat identity containing the Accepted first-version roster identity, reference intent, stable internal ID, attributes, move vocabulary, resource costs, content provenance, and replacement boundary.
- **Arena Definition**: Theme, navigable bounds, zones, elevation, obstacles, spawn points, camera constraints, hazard policy, and supported player-count envelope.
- **Match**: Participants, mode, arena, round score, lifecycle, result, rematch decision, and return destination.
- **Round**: Active fighters, Health/Guard/Energy state, elapsed time, eliminations, outcome, and transition state.
- **Combat Action**: Startup, active and recovery windows; direction; geometry; range; height tolerance; valid targets; costs; hit effects; defensive interactions; and scaling tags.
- **Resource State**: Current and maximum Health, Guard, and Energy plus recovery, spend, break, and reset rules.
- **Requirement Record**: Stable ID, canonical Owner source, acceptance state, affected GDD section, future implementation link, and verification evidence.
- **Validation Evidence**: Version, environment, scenario, measurements, media/log references, outcome, deviation, and reviewer verdict.

## Scope Boundaries

### In Scope for MK-002

- Product Vision, full GDD, living product specification, documentation-only plan and tasks.
- Open Questions, decision reconciliation, product budgets, MVP readiness criteria, phase boundaries, and traceability.
- Updates to the repository context map and implementation log.

### Out of Scope for MK-002

- Product or prototype code, application scaffolding, dependencies, or tooling.
- Final engine, language, framework, networking, persistence, or deployment architecture selection.
- Railway service creation, CI/CD configuration, deployment, or live testing.
- 3D models, textures, effects, audio, animations, and extracted official assets.
- Implementation of 1×1, 2×2, or 3×3.
- File/module-level implementation planning for the game.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: The technical MVP definition includes one complete 1×1 journey from temporary-name entry through room discovery, fighter selection, readiness, two round wins, result, rematch, and return to lobby.
- **SC-002**: A future acceptance run can complete that journey on two independent Windows/macOS client environments against one deployed version, with no use of two same-client tabs as proof.
- **SC-003**: Every one of the 80 functional requirements maps to at least one canonical Owner decision and at least one GDD section in `traceability.md`.
- **SC-004**: Every proposed but unaccepted tuning value is visibly labeled `Proposed`, linked to an Open Question, and excluded from the Accepted / Frozen baseline.
- **SC-005**: Directional hit tests demonstrate deliberate hit and miss outcomes for all seven required attack geometries without hard lock-on or guaranteed aim assist.
- **SC-006**: The later technical MVP targets 60 FPS, treats sustained sub-30 FPS on the supported floor as failure, and preserves combat cues under degraded quality settings; the exact device/browser matrix remains `OQ-005` and requires future feasibility evidence.
- **SC-007**: A new player can identify Health, Guard, Energy, room joinability, ready state, round score, and match result without relying solely on color.
- **SC-008**: Full-match test scripts cover keyboard/mouse and gamepad, disconnect/reconnect, room join rejection after start, rematch, and return to lobby.
- **SC-009**: The MK-002 product package contains no product code, does not itself select a final stack, performs no deployment, and marks no implementation task complete; a later separately scoped architecture package may select the stack without changing this historical phase gate.
- **SC-010**: Product rules for 2×2 and extensibility constraints for 3×3 are documented but clearly excluded from the technical MVP acceptance scope.
- **SC-011**: Legal and content-replacement risks are explicit, and no document claims license, official status, or permission from the Mortal Kombat rightsholder.
- **SC-012**: Cross-document link, Markdown structure, requirement-ID uniqueness, traceability coverage, and whitespace checks pass before review.

## Assumptions

- The latest Accepted / Frozen Owner comment supersedes an earlier conflicting comment; the current Description already reflects the latest room-discovery and resource decisions.
- A public Railway URL is a future delivery constraint, not authorization to publish protected content or claim official status.
- Product tuning numbers remain proposals except the ALE-337 initial baselines: Guard 100, Energy 100, 90-second round, health-percentage timeout, one short sudden-death extension for exact ties, 5-second reconnect pause, 30-second return window, 60/30 FPS, and support envelope through 100 ms RTT/2% packet loss.
- The technical architecture phase will choose the engine, networking authority model, hosting topology, persistence approach, and exact browser/device support within this product envelope.
- The physical Windows test device and VM fallback are future implementation-phase resources; MK-002 documents but does not access them.
- English identifiers such as `FR-001` remain stable even when narrative documentation is in Russian.

## Dependencies

- Owner review of the remaining items in `open-questions.md`, especially resource rates/costs, residual tie/reconnect outcomes, input mapping, and exact device/browser matrix; accepted ALE-337 baselines and `OQ-001` are already recorded.
- A separate Technical Architecture + MVP Plan phase before any application scaffolding or implementation.
- Future access to Railway and two independent client environments for implementation evidence.

## Open Questions

The complete Owner decision queue is maintained in `open-questions.md`. Open Questions are not Accepted requirements until Owner records a decision in Linear and the living documents are updated.

## MK-005 Implementation Extension

ALE-339 implements and verifies a narrow playable subset without changing the 80 canonical product requirements:

| Product area    | MK-005 evidence-backed state                                                                                                                         | Deliberately still deferred                                                                |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Guest/discovery | Temporary-name create/find/join, public waiting room, started-room rejection and lobby return work on two physical clients                           | Fighter selection and ready check                                                          |
| Controls        | Camera-relative WASD, stable backward/strafe, bounded acceleration/turning, prediction/reconciliation and remote shortest-arc interpolation verified | Gamepad, sprint, dodge and knockdown                                                       |
| Combat          | Server-authoritative light/heavy frontal arcs, block, Health/Guard, KO and unique ordered events                                                     | Remaining geometries, combos, throws, specials, Energy, parry, breaker, super and finisher |
| Match           | Waiting arena, countdown/FIGHT, 90-second timer, temporary sudden death/replay rule, first-to-two, rematch and return implemented                    | Final lobby/content journey and deployed internet proof                                    |
| UI/evidence     | Original primitive fighting shell; 60 FPS Mac/Windows; 59.98/19.99 Hz; reconnect/idempotence; 104.74 ms application-frame KO-round evidence          | Final fighters/arena, complete accessibility/input matrix and Railway                      |

Detailed scope, deviations and machine evidence are in [`specs/004-playable-combat`](../004-playable-combat/) and [`tests/evidence/mk005-2026-07-31.json`](../../tests/evidence/mk005-2026-07-31.json). Values validated for `mk005-v1` remain slice-level tuning unless Owner separately freezes them for the complete product.
