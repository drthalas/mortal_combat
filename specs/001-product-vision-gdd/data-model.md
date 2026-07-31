# Product Domain Model

**Scope**: Conceptual product entities and lifecycle rules for requirements alignment. This is not a database schema, class model, serialization format, or final architecture.

## Guest Session

Represents one temporary player identity for the current browser session.

### Attributes

- Session identity: implementation-independent unique identity.
- Display name: temporary human-readable name.
- Connection state: connected, reconnecting, disconnected, expired.
- Input preference: keyboard/mouse or gamepad, changeable during supported states.
- Current room reference: zero or one Game Room.

### Rules

- No account, password, permanent profile, progression, or long-term identity is required.
- Duplicate-name presentation, validation, and reconnect binding remain `OQ-010`.
- A Guest Session cannot participate in more than one room at a time.

## Game Room

Represents a discoverable multiplayer container before, during, and after a match.

### Attributes

- Room identity.
- Creator Guest Session.
- Mode: `1×1`, future `2×2`, future `3×3`.
- Capacity and occupied slots.
- Lifecycle state.
- Joinability and visible reason when not joinable.
- Participant collection.

### Lifecycle

```text
Creating → Waiting → Ready Check → Match In Progress → Results → Waiting
    └──────────────→ Closed
Waiting/Ready Check/Match In Progress → Reconnection Pending → prior state or Results/Closed
```

### Rules

- Only `Waiting` and eligible `Ready Check` rooms are joinable.
- `Match In Progress` rooms appear unavailable and reject join attempts.
- Public list entries expose creator, mode, occupancy, state, and joinability.
- Private codes, passwords, invitations, and filters are future extensions.

## Lobby Participant

Represents a Guest Session's room-specific state.

### Attributes

- Guest reference.
- Fighter selection.
- Ready state.
- Team assignment for future team modes.
- Slot and connectivity state.

### Rules

- 1×1 starts only with two connected participants, valid selections, and both ready.
- Selection or relevant disconnect resets readiness when required to avoid stale consent.
- Team assignment does not create MOBA roles or character switching.

## Fighter Definition

Represents a playable combat identity independent of protected assets and final implementation.

### Attributes

- Stable fighter ID and public-facing original name.
- Private high-level reference notes, if any.
- Original silhouette, theme, personality boundary, and weapon/power vocabulary.
- Movement, reach, power, defense, and complexity profile.
- Combat Action set.
- Resource costs and gains.
- Finisher and pre-authored dismemberment variants.
- Content provenance and replacement status.

### Rules

- Exactly four definitions belong to the technical MVP content target.
- At most one is strongly ranged.
- Every fighter is independently viable; no mandatory tank/healer/support role exists.
- Protected names, exact costumes, biographies, dialogue, effects, animations, finishers, or move-set copies are not public-facing requirements.

## Combat Action

Represents one deliberate player action that can move, attack, defend, control, or recover.

### Attributes

- Action ID and fighter ownership.
- Category: movement, light, heavy, combo step, block, parry, dodge, breaker, grab, throw, special, enhanced, super, finisher, recovery.
- Startup, active, recovery, and cooldown/timing windows.
- Direction and allowed bounded startup correction.
- Geometry: arc, cone, line, projectile, ground area, radial area, dash/charge, or non-hit utility.
- Range, vertical tolerance, target multiplicity, and obstacle behavior.
- Health/Guard/Energy effects and costs.
- Hit stun, launch, knockdown, scaling, and diminishing-return tags.
- Defensive interaction and precedence.
- Feedback and evidence references.

### Rules

- Target selection never replaces direction and real geometry.
- Valid geometry may affect multiple opponents.
- Basic movement, normal attacks, and baseline defense remain available without Energy.
- Exact timing and precedence values remain `OQ-007`.

## Resource State

Represents combat availability and survivability for one fighter in one round.

### Components

- **Health**: life remaining; no automatic in-round recovery unless separately accepted; full round reset.
- **Guard**: block capacity; spend, delayed recovery, guard break, and vulnerability.
- **Energy**: special/enhanced/breaker/super economy; time/action gain and anti-spam costs.
- **Stamina**: absent from the baseline.

### Transitions

```text
Health: Full → Damaged → Defeated → Full at next round
Guard: Ready → Spent → Recovering → Ready
Guard: Spent → Broken → Vulnerable → Recovering
Energy: Available ↔ Spent ↔ Recovering/Gaining → Full
```

Exact numeric baselines are Proposed in the GDD and tracked by `OQ-002`.

## Arena Definition

Represents the spatial and presentation envelope for combat.

### Attributes

- Theme and original visual identity.
- Navigable footprint and combat bounds.
- Spawn points by supported mode.
- Key zones, elevation, ramps, stairs, obstacles, and sightlines.
- Camera collision/occlusion constraints.
- Competitive hazard policy and optional casual-hazard extension.
- Visual/performance budgets by player count.

### Rules

- Technical MVP ships one competitive arena with minimal outcome-changing hazards.
- Geometry primarily supports horizontal combat with a documented vertical tolerance.
- The product model reserves capacity for four and six active fighters without requiring those modes in MVP.

## Match

Represents one best-of-three-round competitive session.

### Attributes

- Room, mode, arena, participants, and selected fighters.
- Round collection and score.
- Lifecycle: initializing, active, inter-round, completed, rematch decision, returning.
- Winner or draw resolution.
- Connection and reconnect status.
- Evidence reference.

### Rules

- First player/team to two round wins wins the match.
- Both clients observe consistent score and transitions.
- Rematch preserves the room but requires an explicit decision/readiness rule.
- Timeout, draw, and disconnect outcome details remain `OQ-003` and `OQ-004`.

## Round

Represents one life/reset cycle within a Match.

### Attributes

- Round number and state.
- Active fighters and teams.
- Resource State per fighter.
- Elimination state and spectator transition.
- Timer if accepted.
- Result and reason.

### Rules

- Health fully restores at the next round.
- In future 2×2, each fighter has one life and defeated players spectate.
- In 1×1, defeating the opponent awards the round subject to the accepted draw rule.

## Requirement Record

Represents one living product obligation.

### Attributes

- Stable `FR-*` or `SC-*` ID.
- Requirement text.
- State: Accepted, Proposed, Open, Deferred, Superseded, Implemented, Verified.
- Canonical Owner source and timestamp.
- GDD section.
- Open Question when applicable.
- Future implementation reference.
- Verification Evidence references.

### Rules

- Only Owner decisions can move a product proposal or Open Question to Accepted.
- Implementation cannot silently overwrite the requirement.
- Superseded records retain history and point to the replacing decision.

## Validation Evidence

Represents proof attached during future implementation and review.

### Attributes

- Evidence ID and captured date.
- Commit/build/version and deployed URL.
- Devices, operating systems, browsers, input devices, and network conditions.
- Scenario and linked requirement IDs.
- Expected and actual results.
- FPS/latency/load observations.
- Log, screenshot, or video references.
- Deviation and verdict: Ready for Review, Needs Fix, or Blocked.

### Rules

- Two same-client tabs cannot satisfy two-client requirements.
- Fidelity cannot be marked verified without an accessible reference and actual comparison.
- Evidence must not expose credentials or private access details.

## Relationships

```text
Guest Session 1 ── 0..1 Lobby Participant ── 1 Game Room
Game Room 1 ── 0..* Match
Match 1 ── 1..3+ Round
Lobby Participant 1 ── 1 Fighter Definition per match
Fighter Definition 1 ── 1..* Combat Action
Round 1 ── 1 Resource State per active fighter
Match 1 ── 1 Arena Definition
Requirement Record * ── * GDD sections / Open Questions / Validation Evidence
```
