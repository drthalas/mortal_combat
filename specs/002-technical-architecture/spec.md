# Feature Specification: Technical Architecture and MVP Plan

**Feature Branch**: `agent/mk-003-technical-architecture`

**Created**: 2026-07-31

**Status**: Draft for technical review

**Input**: Linear ALE-337 Description; accepted Product Vision, GDD, living product spec, and Owner decisions through 2026-07-31 17:13 UTC

## Canonical Context and Precedence

- Product behavior remains governed by Linear ALE-336/ALE-337 and `specs/001-product-vision-gdd/spec.md`; architecture cannot silently change it.
- ALE-337 Accepted / Frozen constraints and playtest baselines define this technical phase.
- This specification defines the required architecture package and next-phase implementation plan, not a playable game implementation.
- Engine, networking, and Railway choices become project decisions only when their decision matrices, trade-offs, and ADRs are internally consistent and reviewable.
- Unknown tuning details remain data-driven or explicit technical Open Questions rather than hidden constants.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choose an Evidence-Based Browser Runtime (Priority: P1)

As the technical reviewer, I can compare the required browser 3D engine alternatives against the actual product and delivery constraints and approve one primary runtime plus a fallback posture.

**Why this priority**: Rendering, animation, asset delivery, input, physics integration, browser compatibility, and developer workflow all depend on this choice.

**Independent Test**: Review one decision matrix that evaluates Babylon.js, Three.js plus a custom gameplay stack, PlayCanvas, Godot Web export, and Unity WebGL against the same weighted criteria, then verify the selected engine and rejected alternatives are reflected in an ADR.

**Acceptance Scenarios**:

1. **Given** the Accepted browser, performance, input, asset, and Railway constraints, **When** the engine matrix is reviewed, **Then** every required alternative has evidence, trade-offs, risks, and a comparable verdict.
2. **Given** the matrix results, **When** the engine ADR is reviewed, **Then** its decision follows from the evidence rather than popularity or an unstated preference.
3. **Given** a later feasibility result contradicts a matrix assumption, **When** the living decision is updated, **Then** the ADR records the superseding evidence and the architecture package remains traceable.

---

### User Story 2 - Define a Network-First Combat Architecture (Priority: P1)

As the next-phase implementer, I can build a playable network 1×1 vertical slice from an explicit authoritative simulation boundary, timing model, message contract, and room/match lifecycle without inventing missing authority rules.

**Why this priority**: A real two-client match is the technical MVP's core proof, and retrofitting server authority after local gameplay would invalidate scope and increase cheating and consistency risk.

**Independent Test**: Walk a complete create/find/join/ready/round/rematch/reconnect scenario through the proposed state machines and message contracts, including input delay, reconciliation, hit validation, packet loss, and rejected stale or invalid messages.

**Acceptance Scenarios**:

1. **Given** authoritative server, deterministic lockstep, rollback-style, and hybrid alternatives, **When** the networking matrix is reviewed, **Then** the selected model explicitly addresses determinism cost, browser feasibility, latency, reconnect, hit validation, and future 2×2/3×3 scaling.
2. **Given** two clients send input under the Accepted playtest network envelope, **When** a combat step resolves, **Then** the architecture identifies which state is predicted, authoritative, interpolated, reconciled, and recorded for diagnostics.
3. **Given** malformed, late, duplicate, or impossible input, **When** the server processes it, **Then** the contract defines validation, rejection, rate limits, and observable error behavior.
4. **Given** a five-second grace pause and up-to-thirty-second reconnect window, **When** a player disconnects, **Then** the room, participant, round, and reconnect-token state transitions are unambiguous.

---

### User Story 3 - Define a Deployable Railway Topology (Priority: P1)

As the operator, I can provision and later deploy the browser client and always-on real-time game service on Railway from a documented topology, environment contract, health posture, and promotion flow without introducing unnecessary persistence.

**Why this priority**: The final architecture must be compatible with the Accepted Railway target and automatic deployment from `main`, while protecting secrets and keeping persistent infrastructure proportional to MVP needs.

**Independent Test**: Review the topology against client delivery, WebSocket connectivity, lobby/room ownership, service restart, secrets, generated domains, logs, and automatic `main` deployment; confirm every stateful dependency has a demonstrated requirement.

**Acceptance Scenarios**:

1. **Given** the MVP has guest sessions and ephemeral rooms but no accounts or progression, **When** persistence is reviewed, **Then** Redis or PostgreSQL is included only if a concrete lifecycle or recovery requirement cannot be satisfied safely without it.
2. **Given** a Railway service restarts or a deployment replaces an instance, **When** active-room impact is assessed, **Then** expected user behavior, recovery limits, and observability are documented.
3. **Given** a feature branch and `main`, **When** deployment flow is reviewed, **Then** the plan distinguishes optional preview/staging from the Accepted automatic production-like deployment of `main` and performs no deployment in MK-003.

---

### User Story 4 - Execute an Incremental MVP Roadmap (Priority: P2)

As the implementation team, I can follow a dependency-ordered roadmap from application scaffold through a playable network vertical slice and technical MVP, with measurable exit criteria and bounded content scope at every phase.

**Why this priority**: The architecture is useful only when it translates into small, reviewable increments that avoid building all combat and content before network proof.

**Independent Test**: Select any roadmap phase and verify it names its prerequisites, artifact/file scope, tests, manual validation, evidence, risks, rollback or fallback posture, and explicit stop condition.

**Acceptance Scenarios**:

1. **Given** the complete technical plan, **When** phases are inspected, **Then** application scaffold, simulation foundation, network room slice, combat slice, content expansion, Railway validation, and technical-MVP evidence are separated.
2. **Given** a phase has no required environment or external proof available, **When** its stop condition is evaluated, **Then** the plan yields `Blocked` rather than claiming readiness.
3. **Given** a product requirement changes, **When** tasks are updated, **Then** traceability connects the Owner source, product requirement, architecture decision, implementation task, and future evidence.

---

### User Story 5 - Preserve Future Team-Mode Extensibility (Priority: P3)

As the future 2×2/3×3 planner, I can extend participant, team, simulation, message, arena, HUD, and performance models without replacing the 1×1 architecture, while no team-mode implementation enters the technical MVP.

**Why this priority**: The Owner requires architectural foresight, but premature multi-player-count implementation would overengineer the first playable slice.

**Independent Test**: Review the selected architecture with four- and six-participant tabletop scenarios and verify identities, capacities, targeting, elimination, spectating, reconnect, bandwidth, and evidence can be extended through bounded collections and configuration.

**Acceptance Scenarios**:

1. **Given** the 1×1 model, **When** room capacity is hypothetically raised to four or six, **Then** no core contract assumes exactly two participant IDs outside current mode validation.
2. **Given** future multi-target attacks, **When** one action affects several fighters, **Then** the authoritative outcome contract can represent all affected targets deterministically.
3. **Given** team modes remain out of scope, **When** the MK-003 file list is reviewed, **Then** it contains plans and extension constraints only, not team-mode product code.

### Edge Cases

- Browser or graphics API capability differs from the preferred path, requiring a documented supported fallback or explicit unsupported result.
- Animation, physics, or asset-pipeline assumptions cannot be validated from primary evidence; the uncertainty becomes a bounded spike or technical risk, not an invented fact.
- A Railway instance restart loses ephemeral room state during an active match.
- A client reconnects with an expired, replayed, mismatched, or stolen reconnect token.
- Inputs arrive late, duplicated, out of order, above rate limits, or outside physically possible movement/action bounds.
- One client drops below the 30 FPS temporary floor while server simulation remains healthy.
- The network exceeds 100 ms RTT or 2% packet loss and must degrade visibly rather than conceal inconsistency.
- A deployment changes client/server protocol compatibility while an older browser tab remains open.
- The selected engine's WebGPU path is unavailable and WebGL fallback changes visual or performance budgets.
- A content reference requires an extracted official asset; the architecture must reject that dependency and preserve a replaceable asset contract.

## Requirements *(mandatory)*

### Functional Requirements

#### Decision Package

- **TR-001**: The package MUST compare Babylon.js, Three.js plus a custom gameplay stack, PlayCanvas, Godot Web export, and Unity WebGL using one explicit weighted decision matrix.
- **TR-002**: Engine evaluation MUST cover WebGPU/WebGL support, skeletal animation, asset loading, physics/collision integration, gamepad support, browser compatibility, networking integration, bundle/load cost, target-environment performance risk, Codex productivity, Railway delivery, maintenance, and lock-in.
- **TR-003**: The package MUST select one browser engine/runtime and record the decision, rationale, consequences, assumptions, rejected alternatives, and reversal triggers in an ADR.
- **TR-004**: The package MUST compare authoritative server with prediction/interpolation, deterministic lockstep, rollback-style simulation, and hybrid networking without assuming rollback is automatically superior.
- **TR-005**: The package MUST select one MVP networking model and record authority, clock/tick behavior, input replication, state delivery, prediction, reconciliation, interpolation, hit validation, latency handling, reconnect, and future scale in an ADR.
- **TR-006**: The package MUST define a Railway topology and record service boundaries, delivery flow, persistence decision, secrets, domains, health posture, restart behavior, and alternatives in an ADR.

#### Runtime Boundaries and Contracts

- **TR-007**: The architecture MUST separate browser presentation/input from authoritative room, match, combat, and result decisions.
- **TR-008**: The architecture MUST define frontend/game client, lobby/room coordination, authoritative game server, and shared game-core responsibilities with dependency direction and prohibited coupling.
- **TR-009**: Shared deterministic or validation logic MUST NOT depend on browser rendering, DOM state, asset objects, or server-only infrastructure.
- **TR-010**: The architecture MUST define guest session, room, participant, fighter selection, ready state, match, round, combat snapshot, input command, reconnect claim, and validation evidence data models.
- **TR-011**: The package MUST provide versioned client/server message contracts for connection, identity, room discovery, room lifecycle, selection/ready, match bootstrap, input, state snapshots/events, round/match results, rematch, reconnect, errors, ping/time sync, and compatibility rejection.
- **TR-012**: The package MUST provide room, connection, match, and round state machines including invalid transitions and timeout behavior.
- **TR-013**: Exact combat/resource tuning MUST be data-driven and adjustable without rewriting simulation control flow or network schemas.
- **TR-014**: Internal fighter IDs and asset references MUST keep the Accepted Sub-Zero, Scorpion, Raiden, and Kitana roster replaceable without changing core simulation contracts.

#### Quality, Security, and Operations

- **TR-015**: The architecture MUST target 60 FPS and treat sustained sub-30 FPS on the supported floor as failure, with cosmetic degradation before combat cues.
- **TR-016**: The playtest architecture MUST remain observable up to 100 ms RTT and 2% packet loss and MUST expose degradation outside the supported envelope.
- **TR-017**: The server MUST be the source of truth for participant identity, room/match lifecycle, legal inputs, movement bounds, action eligibility, hit outcomes, resource changes, score, and terminal results.
- **TR-018**: The security baseline MUST cover input/schema validation, rate limits, replay/sequence protection, reconnect-token confidentiality and expiry, origin policy, dependency/secret hygiene, log redaction, and denial-of-service constraints appropriate to a private MVP.
- **TR-019**: Observability MUST define structured logs, correlation identifiers, room/match identifiers, protocol/version signals, tick and event-loop health, connection counts, disconnect reasons, latency/jitter/packet-loss observations, validation rejections, and client error reporting without secrets.
- **TR-020**: Error handling MUST give users recoverable states for stale rooms, incompatible clients, reconnect failure, service unavailability, unsupported browsers, asset-load failure, and degraded network/performance.
- **TR-021**: Persistence components such as Redis or PostgreSQL MUST NOT be selected unless a documented MVP requirement justifies their operational and consistency cost.
- **TR-022**: Railway planning MUST include separate static/web-client delivery and an always-on real-time service unless evidence supports a simpler topology with the same behavior.
- **TR-023**: `main` automatic deployment is an Accepted future delivery rule; MK-003 MUST NOT create services, configure deployment, or publish a finished environment.

#### Verification and Roadmap

- **TR-024**: The test strategy MUST cover shared-core unit/property tests, protocol/schema tests, state-machine tests, authoritative integration tests, deterministic geometry tests, two-client end-to-end tests, latency/loss/reconnect tests, browser/input compatibility, performance budgets, security abuse cases, and Railway smoke validation.
- **TR-025**: The preferred two-client evidence path MUST remain Mac Mini plus the physical Windows laptop; Mac Mini plus VM is the fallback, and two tabs on one client do not prove readiness.
- **TR-026**: The implementation roadmap MUST deliver the smallest network vertical slice before full roster, arena, VFX, finisher, or team-mode content expansion.
- **TR-027**: Every roadmap phase MUST define prerequisites, deliverables, tests, manual checks, evidence, exit criteria, risks, and stop conditions.
- **TR-028**: The repository structure proposal MUST name intended application, server, shared-core, protocol, content/config, test, docs, and deployment-config zones without creating them in MK-003.
- **TR-029**: Architecture decisions MUST map to affected product `FR-*` requirements and later support implementation and `EV-*` evidence references.
- **TR-030**: MK-003 MUST end with reviewable documentation and MUST NOT create a playable scaffold, combat implementation, production deployment, or 2×2/3×3 implementation.

### Key Entities

- **Architecture Decision**: Stable ADR identifier, status, context, decision, evidence, trade-offs, alternatives, consequences, reversal triggers, and affected requirements.
- **Runtime Component**: Responsibility, trust boundary, owned state, dependencies, interfaces, scaling/restart behavior, and prohibited responsibilities.
- **Protocol Message**: Version, direction, envelope, sequence/time metadata, payload contract, validation, authority, error outcome, and compatibility policy.
- **Simulation Frame**: Authoritative tick/time, participant inputs, world state, deterministic outcomes, snapshot/event representation, and reconciliation identity.
- **Guest Connection**: Ephemeral session, transport connection, reconnect claim, rate-limit state, protocol version, room association, and lifecycle.
- **Technical Risk**: Probability, impact, trigger, mitigation, fallback, validation method, owner/decision need, and phase gate.
- **Performance Budget**: Metric, target, failure floor, measurement environment, degradation order, and evidence requirement.
- **Roadmap Phase**: Dependencies, scoped deliverables, tests, manual validation, evidence, exit criteria, stop condition, and deferred work.

## Scope Boundaries

### In Scope for MK-003

- Living product-spec synchronization for Accepted Owner decisions.
- Evidence-based engine, networking, and Railway topology choices.
- Technical architecture, contracts, state machines, repository structure proposal, budgets, security, observability, testing, risks, ADRs, and phased MVP roadmap.
- Documentation-only Full SpecKit artifacts through `tasks`.
- A minimal disposable feasibility spike only if primary evidence cannot resolve a decision; any spike must have a written hypothesis, timebox, measurements, and deletion/retention decision.

### Out of Scope for MK-003

- Application scaffold or playable game implementation.
- Complete movement, combat, lobby, room, network, content, or UI code.
- Final models, animations, audio, VFX, finishers, or official extracted assets.
- Railway service creation, deployment configuration execution, or production deployment.
- 2×2/3×3 implementation, accounts, progression, ranking, story, marketing, or monetization.
- Commit, push, merge, or mutation of `main` without separate Owner authorization.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: One engine matrix evaluates all five required alternatives across every `TR-002` criterion and produces one traceable selection plus reversal triggers.
- **SC-002**: One networking matrix evaluates all four required models and produces one authoritative MVP choice whose full two-client lifecycle can be walked without an undefined authority transition.
- **SC-003**: Three ADRs cover engine/runtime, networking, and Railway topology, and each records at least two rejected alternatives with concrete trade-offs.
- **SC-004**: Message contracts cover 100% of the required categories in `TR-011`, and every client-originating message names validation and rejection behavior.
- **SC-005**: Room, connection, match, and round state machines contain terminal, reconnect, timeout, and invalid-transition behavior with no unexplained state.
- **SC-006**: Performance, load, latency, packet-loss, tick-health, and graceful-degradation budgets have a target, failure rule, measurement environment, and future evidence field.
- **SC-007**: The test matrix includes automated and manual coverage for every category in `TR-024`, including the preferred and fallback two-client scenarios.
- **SC-008**: The roadmap reaches a playable network 1×1 vertical slice before full roster/content production and gives every phase an objective exit gate.
- **SC-009**: All 30 technical requirements map to at least one design artifact or roadmap task, and all affected product requirements map to architecture decisions or explicit deferrals.
- **SC-010**: The complete MK-003 diff contains no product source code, dependency manifest, deployment mutation, generated asset, or implementation-phase task marked complete.
- **SC-011**: Living spec, GDD, Open Questions, product traceability, technical spec, architecture, and ADRs agree on the Accepted roster and playtest baselines.
- **SC-012**: Markdown links, stable IDs, decision/status labels, task format, JSON, and `git diff --check` pass before review.

## Assumptions

- Primary-source documentation and current product constraints are sufficient to choose an architecture without a code spike; a spike is exceptional and must remain disposable.
- Guest sessions and active rooms may be ephemeral for the technical MVP unless reconnect or service-restart requirements prove otherwise.
- The first vertical slice may use primitive/original placeholder geometry and separately permitted content representations; it must not depend on extracted official assets.
- Exact balance remains configuration data even where ALE-337 accepts initial playtest baselines.
- The technical architecture may specify intended repository paths without creating application directories or dependency manifests.
- Railway capabilities are planning inputs in MK-003; actual service and deploy verification belong to a later authorized phase.

## Dependencies

- Accepted MK-002 product baseline and latest Owner roster decision.
- Current official documentation for candidate engines, browser APIs, networking/runtime dependencies, and Railway capabilities.
- Owner review for technical Open Questions that materially change cost, security, supported environments, or product behavior.
- Separate authorization before application scaffold, dependency installation, deployment, commit, push, or merge.
