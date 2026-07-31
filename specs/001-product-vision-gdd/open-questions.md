# Open Questions for Owner

**Feature**: `001-product-vision-gdd`

**As of**: 2026-07-31

**Status**: Decision queue; none of these questions changes the Accepted / Frozen baseline until Owner answers in Linear.

The specification and GDD can proceed to review without these answers because every gap is isolated as Proposed or deferred. Questions marked P0 should be resolved before Technical Architecture + MVP Plan; P1 before combat/content implementation; P2 before the corresponding team-mode phase.

## P0 — Before Technical Architecture + MVP Plan

### OQ-001 — Public-facing fighter baseline

**Question**: Should the first Railway-accessible MVP ship only the four original public-facing fighter concepts proposed in the GDD, while protected names remain private reference notes?

**Recommended**: Yes. This preserves the desired high-level archetypes while reducing direct-copy and public-distribution risk.

**Impact**: Content pipeline, naming, visual references, move design, evidence boundaries, and later replacement cost.

**Caveat**: Proposed names are un-cleared working labels; MK-002 does not establish trademark or title availability.

### OQ-002 — Guard and Energy tuning baseline

**Question**: Does Owner accept the proposed normalized `100 Guard / 100 Energy` model, recovery delays, gain rates, costs, guard-break vulnerability, and breaker/super thresholds in the GDD as the first playtest baseline?

**Recommended**: Accept as `Proposed for playtest`, not Frozen balance. The model is concrete enough for architecture and tests while remaining tunable from evidence.

**Impact**: Combat-state model, HUD, deterministic tests, action availability, and balance instrumentation.

### OQ-003 — Round timeout and draw resolution

**Question**: Should the first playtest baseline use a 90-second round timer, health-percentage tiebreak, and one short sudden-death extension only for exact ties?

**Recommended**: Yes, subject to playtest. It supports short matches and gives deterministic resolution without making timeouts the dominant strategy.

**Impact**: Match state, UI, test cases, disconnect handling, and target match duration.

### OQ-004 — Disconnect and reconnect policy

**Question**: Should an active-match disconnect reserve the player slot for 30 seconds, pause only during a short 5-second grace period, and then award the round if reconnection fails?

**Recommended**: Use this as the first explicit baseline. It balances family-network recovery against griefing and stalled matches.

**Impact**: Room/match lifecycle, guest identity, server authority, UI, timers, and multi-device acceptance tests.

### OQ-005 — Supported browser and device floor

**Question**: Which exact Windows/macOS versions, browser versions, CPU/GPU/RAM class, display resolution, and network envelope define the minimum supported technical-MVP matrix?

**Suggested starting point**: Current stable Chrome and Edge on Windows 11, current stable Chrome and Safari on the two latest macOS releases, 1080p, 16 GB RAM, a mainstream 2021-or-newer integrated or entry discrete GPU, and stable broadband supporting up to 100 ms RTT and 2% packet loss.

**Impact**: Engine feasibility, visual budgets, input support, performance acceptance, and graceful degradation.

## P1 — Before Combat and Content Implementation

### OQ-006 — Exact input layout

**Question**: Does Owner accept the proposed keyboard/mouse and standard dual-stick gamepad action map in the GDD, including rebindability and input-device switching?

**Recommended**: Accept it as the initial usability-test map, with all bindings configurable later.

**Impact**: Control scheme, tutorials, UI prompts, accessibility, and test scenarios.

### OQ-007 — Defensive timing and precedence

**Question**: What are the accepted initial timing windows and precedence among block, perfect parry, dodge invulnerability, throw, breaker, super armor, knockdown recovery, and simultaneous hits?

**Recommended**: Approve the GDD ordering and ranges as playtest proposals, then tune from deterministic tests and captured matches.

**Impact**: Combat determinism, skill ceiling, animation requirements, networking, and anti-stun rules.

### OQ-008 — Super and finisher eligibility

**Question**: Should supers require full Energy and finishers become available only after the deciding round at a clearly marked low-health threshold?

**Recommended**: Yes for the first baseline, with one finisher opportunity per completed match and no mid-round dynamic dismemberment.

**Impact**: Resource economy, match pacing, presentation, asset volume, and camera transitions.

### OQ-009 — Violence and family-accessibility setting

**Question**: Should the MVP include an Owner-controlled reduced-gore presentation option while preserving the default hard, staged finisher direction?

**Recommended**: Yes. It addresses the stated family context without changing competitive mechanics.

**Impact**: Effects variants, settings, age suitability, evidence capture, and public-facing presentation.

### OQ-010 — Guest-name policy

**Question**: What length, characters, duplicate-name suffixing, moderation, and reconnection identity rules apply to temporary names?

**Recommended**: 2–16 visible characters, trim whitespace, reject control characters, add an unambiguous session suffix for duplicates, and preserve the name only for the current browser session.

**Impact**: Lobby readability, reconnect, abuse handling, accessibility, and test cases.

### OQ-011 — Arena dimensions and obstruction baseline

**Question**: Does Owner accept the GDD's proposed arena footprint, central sightline, modest elevation, boundary, obstacle, spawn, and camera-obstruction budgets for first graybox validation?

**Recommended**: Accept as a graybox hypothesis, not a final art layout.

**Impact**: Movement pace, attack ranges, camera behavior, performance, and future team-mode capacity.

## P2 — Before 2×2 or 3×3 Planning

### OQ-012 — 2×2 spectator information

**Question**: After elimination, may a spectator freely orbit and inspect all fighters, or must the camera remain team-limited to reduce information advantage?

**Recommended**: Team-limited follow camera with no hidden-state advantage.

**Impact**: Fairness, camera UX, information model, and observer controls.

### OQ-013 — Ally interaction for projectiles

**Question**: Which future ability categories may collide with, pass through, or be body-blocked by allies when friendly damage is disabled?

**Recommended**: Pass through allies by default; require an explicit per-ability exception justified by readable counterplay.

**Impact**: Ability schema, collision rules, team tactics, and consistency.

### OQ-014 — 3×3 match and arena scaling

**Question**: Should 3×3 retain the same first-to-two-round elimination structure and scale the arena/HUD, or introduce a separate objective or respawn mode?

**Recommended**: Preserve elimination for the first 3×3 experiment so added complexity comes from player count, not a simultaneous mode redesign.

**Impact**: Phase scope, arena size, match duration, spectating, performance, and network scale.

## Decision Recording Rule

For each answer:

1. Owner records an Accepted / Frozen decision in Linear.
2. Update the relevant `FR-*` requirement only if the decision changes the current baseline.
3. Update the corresponding GDD section and Proposed/Accepted label.
4. Update `traceability.md` with the Owner source and status.
5. Add or update acceptance criteria and evidence expectations.
6. Remove the question from the active queue or mark it `Resolved` with the decision date.
