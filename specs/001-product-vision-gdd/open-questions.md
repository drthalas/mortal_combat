# Open Questions for Owner

**Feature**: `001-product-vision-gdd`

**As of**: 2026-08-02

**Status**: Living decision queue. `OQ-001` is resolved. ALE-337 partially resolves `OQ-002` through `OQ-005`; remaining questions are narrower and do not change the recorded Accepted / Frozen baseline until Owner answers in Linear.

The specification and GDD can proceed because every remaining gap is isolated as Proposed or deferred. Questions marked P0 should be resolved or explicitly bounded during Technical Architecture + MVP Plan; P1 before the corresponding combat/content implementation; P2 before the corresponding team-mode phase.

## Resolved Owner Decisions

### OQ-001 — First-version fighter roster — Resolved

**Decision**: Accepted / Frozen by Owner comment `b7585894-a463-4fdb-b852-2fc21c45954e` on 2026-07-31 17:02 UTC. The first family Railway version uses Sub-Zero, Scorpion, Raiden, and Kitana.

**Supersedes**: The earlier proposal to use only original public-facing fighter names and the 17:00 UTC intermediate OQ-001 decision.

**Constraints retained**: Do not claim official or licensed status; do not use extracted official-game assets without a separate Owner decision; keep legal risk explicit; preserve a later migration path to original content.

## P0 — During Technical Architecture + MVP Plan

### OQ-002 — Remaining Guard and Energy tuning — Partially resolved

**Accepted in ALE-337**: Guard maximum 100 and Energy maximum 100 as initial technical/playtest baselines.

**Question**: Does Owner accept the proposed recovery delays, gain rates, costs, guard-break vulnerability, reset rules, and breaker/super thresholds in the GDD as the first playtest baseline?

**Recommended**: Accept as `Proposed for playtest`, not Frozen balance. The model is concrete enough for architecture and tests while remaining tunable from evidence.

**MK-005 evidence**: The narrow light/heavy/block slice uses Guard pressure `10/24`, no in-round Guard recovery, and a `750 ms` minimal guard break. Those values passed the physical vertical-slice scenario but do not resolve the broader Guard/Energy economy or replace the GDD proposal.

**Impact**: Combat-state model, HUD, deterministic tests, action availability, and balance instrumentation.

### OQ-003 — Residual exact-tie resolution — Partially resolved

**Accepted in ALE-337**: 90-second round timer, health-percentage tiebreak, and one short sudden-death extension only for an exact tie.

**Question**: Should the short extension be 15 seconds, and if it is still tied, should the round be recorded as a draw and replayed without awarding a point?

**Recommended**: Yes, subject to playtest. It supports short matches and gives deterministic resolution without making timeouts the dominant strategy.

**MK-005 evidence**: The exact proposed `15 s → replay if still tied` rule is implemented and covered deterministically as a temporary slice rule. Owner acceptance for the complete product remains open.

**Impact**: Match state, UI, test cases, disconnect handling, and target match duration.

### OQ-004 — Disconnect terminal outcome — Partially resolved

**Accepted in ALE-337**: reserve the active-match slot for a 30-second process-local reconnect window and pause only during a short 5-second grace period.

**Question**: After the 30-second window expires, should the connected player receive the round, and when should repeated/terminal loss award the match?

**Recommended**: Use this as the first explicit baseline. It balances family-network recovery against griefing and stalled matches.

**Impact**: Room/match lifecycle, guest identity, server authority, UI, timers, and multi-device acceptance tests.

### OQ-005 — Exact supported browser and device floor — Partially resolved

**Accepted in ALE-337**: 60 FPS target, temporary 30 FPS floor, and playtest envelope through 100 ms RTT and 2% packet loss.

**Question**: Which exact Windows/macOS versions, browser versions, CPU/GPU/RAM class, display resolution, and network envelope define the minimum supported technical-MVP matrix?

**Suggested starting point**: Current stable Chrome and Edge on Windows 11, current stable Chrome and Safari on the two latest macOS releases, 1080p, 16 GB RAM, a mainstream 2021-or-newer integrated or entry discrete GPU, and stable broadband supporting up to 100 ms RTT and 2% packet loss.

**MK-005 evidence**: The primitive slice sustained 60 FPS on Mac Mini Chrome 150/WebGPU and physical Windows 10 Enterprise LTSC Edge 150/WebGL2. This is useful feasibility evidence, not a final supported-device floor.

**Impact**: Engine feasibility, visual budgets, input support, performance acceptance, and graceful degradation.

## P1 — Before Combat and Content Implementation

### OQ-006 — Exact input layout

**Question**: Does Owner accept the proposed keyboard/mouse and standard dual-stick gamepad action map in the GDD, including rebindability and input-device switching?

**Recommended**: Accept it as the initial usability-test map, with all bindings configurable later.

**MK-005 evidence**: WASD plus primary-pointer light, secondary-pointer heavy and Left Shift block completed the physical slice. Gamepad, remapping and the remaining actions were not evaluated, so the question remains open.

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

**MK-006D evidence boundary**: Broken Meridian now has an original production-oriented local-MVP visual rendition, but it deliberately stays on the existing flat `16 m × 10 m` authoritative footprint and adds no colliding obstacle or elevation. This proves lighting, landmarks, visible boundaries, camera readability, fallback, VFX/audio integration, and budgets; it does not silently accept the broader proposed footprint, ramps, galleries, or future team-mode geometry.

**Impact**: Movement pace, attack ranges, camera behavior, performance, and future team-mode capacity.

### OQ-015 — Asset storage after the local roster proof

**MK-006C boundary**: One accepted Kestrel source/runtime pair is checksummed in two distinct environment-selected Mac Mini roots. The four local definitions add no heavy Git binary. Railway Bucket, Git LFS, Cloudflare, remote backup, and deployment are explicitly not selected.

**Question**: Before the next unique heavy roster source is authored, which authorized remote/versioned asset transport should replace the nearly exhausted regular-Git budget while preserving logical keys, checksums, provenance, reproducible builds, review access, backup, and runtime fallback?

**Recommended**: Decide the transport and access/recovery workflow as a dedicated storage phase before another unique fighter binary. Keep the MK-006C local manifest contract stable so migration changes transport rather than fighter IDs or loader semantics.

**MK-006D update**: The arena and audio packages are generated from tracked code/recipes and add zero heavy entries and zero regular-Git binary bytes. The existing Kestrel primary/backup contract remains valid, but this does not resolve remote recovery or authorize the next unique heavy fighter.

**Impact**: Source/runtime backup, collaboration, CI/build reproducibility, review evidence, disaster recovery, future CDN/runtime URLs, cost, and secrets management.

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
