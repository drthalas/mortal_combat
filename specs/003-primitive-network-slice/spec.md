# Feature Specification: Primitive Two-Client Network Slice

**Feature Branch**: `agent/mk-004-primitive-network-slice`

**Created**: 2026-07-31

**Status**: Draft for implementation

**Input**: Linear ALE-338 Description and Owner comments available on 2026-07-31

## Canonical Context and Precedence

- Linear ALE-338 is the canonical source for this implementation phase.
- Accepted product behavior remains governed by ALE-336 and `specs/001-product-vision-gdd/spec.md`.
- Accepted technical boundaries remain governed by ALE-337, ADR-0002, ADR-0003, ADR-0004, and `specs/002-technical-architecture/`.
- This feature proves only the primitive two-client room and movement slice. It does not implement combat, fighter content, a final arena, team modes, persistence, or production deployment.
- A readiness claim requires two independent client environments: Mac Mini plus the physical Windows laptop, or Mac Mini plus a VM when the laptop is unavailable. Two tabs on one operating-system client are never acceptance evidence.

## User Scenarios & Testing

### User Story 1 - Create and Join an Open Room (Priority: P1)

As a guest, I can enter a temporary name, create an open 1×1 room, or discover and join another guest's open room without an account or an externally shared code.

**Why this priority**: The in-application create/find/join journey is the minimum shared-session proof and the entry point for every later network feature.

**Independent Test**: On two independent clients, Client A creates a room and Client B refreshes the room browser, sees the creator, mode, occupancy, and state, then joins before the room starts.

**Acceptance Scenarios**:

1. **Given** Client A supplied a valid temporary name, **When** A selects `Создать игру`, **Then** one open 1×1 room appears with creator name, mode, occupancy, and waiting state.
2. **Given** an open room exists, **When** Client B supplies a valid name and selects `Найти игру`, **Then** B can see and join that room.
3. **Given** two participants have joined, **When** another client attempts to join, **Then** the attempt is rejected with a recoverable explanation.
4. **Given** room state changed after a list refresh, **When** a client submits a stale join, **Then** the client receives an actionable error and can refresh without restarting.

---

### User Story 2 - Move Two Primitive Avatars Under Server Authority (Priority: P1)

As either participant, I can enter a neutral primitive 3D arena, control my own distinct placeholder relative to the camera, and see the other participant's movement and facing consistently.

**Why this priority**: Server-authoritative two-client movement is the technical risk this phase must prove before combat or content work begins.

**Independent Test**: Both clients join one room, enter the scene, move and turn independently, and compare local presentation with authoritative observations while attempted forged or invalid movement cannot change the shared state.

**Acceptance Scenarios**:

1. **Given** two participants occupy one room, **When** the room becomes active, **Then** both clients enter the same scene with two visually distinct primitive placeholders.
2. **Given** a participant supplies directional input, **When** the shared state advances, **Then** the server determines legal position and facing inside arena bounds.
3. **Given** local network delay, **When** the local participant moves, **Then** local presentation responds immediately and converges to acknowledged authoritative state without persistent drift.
4. **Given** remote movement updates, **When** snapshots arrive with normal variation, **Then** the remote placeholder moves through buffered intermediate states rather than jumping directly between every snapshot.
5. **Given** stale, duplicate, malformed, oversized, over-rate, or impossible input, **When** the server validates it, **Then** it is rejected or bounded before authoritative state mutation and the rejection remains observable without exposing secrets.

---

### User Story 3 - Recover or Exit Cleanly (Priority: P2)

As a participant, I can observe connection health, recover the same process-local session after a brief disconnect, or leave the test session and return to the lobby without orphaning an active room.

**Why this priority**: A two-client demonstration is not reliable if routine disconnect, reconnect, or exit paths corrupt room ownership or require a full browser restart.

**Independent Test**: Disconnect one client during the active slice, reconnect it within the accepted process-local window, verify authoritative resynchronization, then have each participant exit and confirm both return to a usable lobby.

**Acceptance Scenarios**:

1. **Given** an active participant temporarily loses transport, **When** it reconnects within 30 seconds using its current session, **Then** it resumes the same participant and receives fresh authoritative state.
2. **Given** reconnect is in progress, **When** five seconds elapse, **Then** both clients receive an explicit connection/session status rather than silent divergence.
3. **Given** a reconnect claim is expired, mismatched, or already used, **When** resume is attempted, **Then** the attempt is rejected safely and the client can return to guest entry.
4. **Given** a participant selects return to lobby, **When** the server processes the exit, **Then** membership is released and the client can create or find another room.

---

### User Story 4 - Produce Cross-Environment Evidence (Priority: P1)

As the reviewer, I can verify the slice on two independent client environments and inspect reproducible evidence for room flow, movement authority, connection lifecycle, performance, and known limitations.

**Why this priority**: The project explicitly defines network readiness through independent-client evidence rather than compilation or same-device tabs.

**Independent Test**: Execute the complete required scenario on Mac Mini plus the Windows laptop, falling back to Mac Mini plus VM only when the laptop is unavailable, and record environment, browser, address, latency, FPS, frame-time, tick, snapshot, traffic, jitter/correction, reconnect, and outcome observations.

**Acceptance Scenarios**:

1. **Given** the preferred Windows device is reachable, **When** acceptance testing begins, **Then** it is used as Client B and the fallback is not substituted for convenience.
2. **Given** the Windows device is unavailable, **When** the fallback is used, **Then** the reason and independent VM environment are recorded.
3. **Given** neither preferred nor fallback environment can execute the scenario, **When** reporting completes, **Then** the feature status is `Blocked` rather than `Ready for Review`.
4. **Given** both clients complete the scenario, **When** evidence is reviewed, **Then** it identifies the exact environments and distinguishes observed measurements from unverified targets.

### Edge Cases

- A browser lacks the preferred graphics capability but supports the accepted fallback.
- Neither supported graphics path is available or scene initialization fails.
- A room disappears, fills, or starts between discovery and join.
- Two create, join, leave, or reconnect operations race in one server turn.
- Input arrives out of order, repeats a sequence, exceeds bounds, or exceeds configured rate/size limits.
- A client becomes backgrounded, stalls, or stops sending input while the connection remains open.
- A participant disconnects during room activation or while the other participant is moving.
- The server process restarts and intentionally loses ephemeral rooms and reconnect state.
- Client and server protocol versions differ.
- Local prediction receives an authoritative correction larger than the expected observation budget.
- The preferred graphics path behaves differently across the two test environments.

## Requirements

### Functional Requirements

- **FR-001**: The workspace MUST install, build, test, and start reproducibly from documented commands with locked dependency resolution.
- **FR-002**: The system MUST accept a bounded temporary guest name without creating an account or persistent profile.
- **FR-003**: A guest MUST be able to create one open room for the current 1×1 primitive mode.
- **FR-004**: A guest MUST be able to list open rooms with creator name, mode, occupancy, state, and join availability.
- **FR-005**: A guest MUST be able to join a current open room, while full, stale, or active rooms reject the attempt recoverably.
- **FR-006**: A room MUST become unavailable to new participants once two participants have joined and the primitive session activates.
- **FR-007**: Both room participants MUST enter one neutral 3D scene containing a floor, movement boundary, basic lighting, two distinct primitive avatars, and a distant third-person camera.
- **FR-008**: Each client MUST collect camera-relative keyboard movement and facing intent for only its own participant.
- **FR-009**: The server MUST be the source of truth for participant identity, room state, position, facing, movement limits, and session lifecycle.
- **FR-010**: Client-originated movement MUST express sequenced intent and MUST NOT submit an authoritative final position.
- **FR-011**: The authoritative simulation MUST advance at a fixed 60 steps per second and publish state snapshots at 20 updates per second under normal operation.
- **FR-012**: The local client MUST predict its own legal movement, reconcile from acknowledged input sequence, and replay remaining unacknowledged input.
- **FR-013**: The local client MUST render remote movement through a configurable initial interpolation buffer near 100 ms.
- **FR-014**: Protocol messages MUST carry an explicit version and incompatible clients MUST receive a stable actionable rejection.
- **FR-015**: The server MUST validate message type, schema, byte size, sequence monotonicity, input values, movement bounds, and rate before state mutation.
- **FR-016**: Session, room, participant, and active-slice identifiers MUST be stable opaque values rather than display names or collection positions.
- **FR-017**: The server MUST provide a process-local reconnect foundation with one-use bounded claims and a maximum 30-second return window.
- **FR-018**: Both clients MUST display connection status and a latency observation without exposing credentials or internal secrets.
- **FR-019**: A participant MUST be able to exit the active slice and return to a usable lobby.
- **FR-020**: The browser MUST prefer the accepted modern graphics path and fall back to the accepted compatibility path, with clear unsupported/error UX.
- **FR-021**: Scene and user-interface resize MUST preserve usable lobby controls, status, and 3D presentation.
- **FR-022**: Runtime configuration MUST include an exact origin-allowlist foundation and MUST NOT embed secrets in browser-delivered code.
- **FR-023**: Server and client diagnostics MUST use structured, correlation-safe events and redact reconnect claims or other confidential values.
- **FR-024**: Configuration for tick, snapshot, interpolation, arena bounds, movement speed, protocol/data limits, and reconnect timing MUST be adjustable without changing control-flow contracts.
- **FR-025**: Shared movement and protocol logic MUST remain independent of browser rendering, user-interface, transport, hosting, and persistence libraries.
- **FR-026**: Automated verification MUST cover shared movement, boundaries, protocol contracts, room lifecycle, invalid/stale/duplicate input, snapshot acknowledgements, reconnect foundation, and package boundaries.
- **FR-027**: Acceptance MUST execute the complete create/find/join/move/reconnect/return flow on two independent client environments.
- **FR-028**: Acceptance evidence MUST record device, operating system, browser, address, latency, FPS, frame-time observation, server tick stability, snapshot frequency, approximate traffic rate, visible jitter/corrections, reconnect result, startup time, and overall outcome.
- **FR-029**: The preferred acceptance pair MUST be Mac Mini plus the physical Windows laptop; Mac Mini plus an independent VM is allowed only after recording physical-device unavailability.
- **FR-030**: Two tabs, windows, or profiles on one operating-system client MUST NOT count as two-client acceptance evidence.
- **FR-031**: The implementation MUST NOT add combat, Health/Guard/Energy gameplay, attacks, final fighter models or animations, a final arena, team-mode rules, accounts, ranking, progression, Redis, PostgreSQL, or a production deployment.
- **FR-032**: Living architecture, implementation log, technical specifications, test matrix, risks, and traceability MUST state actual implementation and evidence without silently rewriting accepted requirements.

### Key Entities

- **Guest Session**: Ephemeral identity, display name, connection state, reconnect capability, current participant association, and expiry.
- **Room**: Stable identifier, creator, mode, capacity, participants, joinability, waiting/active state, and lifecycle timestamps.
- **Participant**: Stable identity bound to one session and room slot, with authoritative position, facing, connection state, and last processed input sequence.
- **Input Command**: Versioned participant intent, monotonic sequence, client time, directional axes, facing direction, and validation result.
- **World Snapshot**: Authoritative server tick/time, room/session state, participant transforms, and last acknowledged input per participant.
- **Reconnect Claim**: Confidential, single-use, session-bound, participant-bound capability with expiry and rotation state.
- **Evidence Record**: Build/config/protocol identity, environment, scenario, measurements, result, deviations, and artifact references.

## Scope Boundaries

### In Scope

- Reproducible application workspace and strict quality gates.
- Guest entry and open-room create/find/join flow.
- Primitive 3D arena and two distinguishable placeholder avatars.
- Camera-relative movement and facing.
- Authoritative fixed-step movement with prediction, reconciliation, and interpolation.
- Versioned validated real-time communication, latency observation, reconnect foundation, and return to lobby.
- Automated tests plus mandatory independent two-client evidence.
- Living documentation and traceability updates for actual results.

### Out of Scope

- Fighter selection/ready flow beyond the automatic two-participant primitive-slice start.
- Damage, Health, Guard, Energy, attacks, defense, rounds, results, rematch, combat geometry, or balance.
- Final fighter models, animations, audio, VFX, or the final arena.
- Matchmaking beyond the open-room browser.
- Gamepad completion beyond an optional non-blocking input foundation.
- Accounts, durable profiles, ranking, history, progression, Redis, or PostgreSQL.
- 2×2 or 3×3 implementation.
- Finished Railway deployment or production hardening.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Two independent clients complete temporary-name → create/find/join → primitive scene in one uninterrupted acceptance run.
- **SC-002**: Both clients can move independently for at least two minutes while each displays the other participant's changing position and facing.
- **SC-003**: Forged final positions, invalid values, duplicate/stale sequences, oversized messages, and over-rate input cannot move authoritative state outside configured bounds.
- **SC-004**: Local movement responds without waiting for a full network round trip and converges after acknowledged authoritative snapshots without persistent drift.
- **SC-005**: Remote movement is presented through buffered intermediate states, with default buffering documented and observable.
- **SC-006**: The server records approximately 60 simulation steps and 20 snapshots per second during the measured acceptance interval without sustained tick debt.
- **SC-007**: Each client records observed FPS and frame time; sustained performance below 30 FPS for more than five seconds is a failed acceptance run.
- **SC-008**: The acceptance run records latency and approximate message rate/traffic; testing through 100 ms RTT and 2% loss is attempted when reproducible shaping is available and otherwise listed explicitly as not executed.
- **SC-009**: A participant can disconnect and resume the same authoritative identity within 30 seconds, then both participants can return to a usable lobby.
- **SC-010**: All required automated checks pass, including lint, typecheck, client/server builds, unit/contract/integration tests, whitespace, secret scan, and reasonable dependency/security/license review.
- **SC-011**: The evidence report identifies both independent environments and records whether the preferred physical Windows device or documented VM fallback was used.
- **SC-012**: Source and dependency inspection finds no combat system, final character/arena content, persistent database, team mode, or production deployment implementation.

## Assumptions

- The accepted automatic transition to the primitive scene after the second participant joins is specific to MK-004 and does not replace the future fighter-selection/ready product flow.
- Guest names are trimmed, bounded presentation labels; exact long-term moderation policy remains outside this private technical slice.
- Rooms, sessions, and reconnect state are process-local and intentionally disappear on server restart.
- The initial human-inspectable message representation is sufficient unless measured traffic or runtime evidence violates the accepted budget.
- The Mac Mini can host the local server on a LAN-reachable address for the preferred test; otherwise the existing VM fallback is attempted.
- The feature can be `Ready for Review` before publication, but commit, push, PR, merge, and main synchronization occur only after Review ChatGPT records Accepted / Frozen as required by ALE-338.
