# MVP Implementation Roadmap

This roadmap is for a separately authorized implementation phase. Every phase ends at an evidence gate; failure or unavailable required environment yields `Needs Fix` or `Blocked`, not silent scope expansion.

## P0 — Repository and Executable Shell

**Prerequisites**: MK-003 review accepted; implementation explicitly authorized; toolchain versions rechecked.
**Deliverables**: workspace/manifests; strict TypeScript; web/server/shared/protocol/config zones; lint/format/test/typecheck; blank accessible shell; server liveness/readiness; WebSocket hello/welcome; structured logs.
**Automated tests**: dependency boundaries, protocol compatibility, config validation, server startup/health.
**Manual validation**: shell loads on supported macOS/Windows browser; unsupported capability UX; server rejects wrong origin/version.
**Evidence**: CI output, dependency graph, cold shell transfer/time, build SHA in web/server.
**Exit**: one browser connects to a local server with compatible version and no game/content implementation.
**Risks**: bundle creep, premature framework layers, toolchain drift.
**Stop condition**: no network implementation proceeds if shared-core imports engine/server infrastructure or protocol negotiation is undefined.

## P1 — Deterministic Simulation and Protocol Foundation

**Prerequisites**: P0 passes.
**Deliverables**: fixed-step scheduler; engine-independent vectors/quantization; fighter/action/arena/tuning schemas; participant/team collections; room/connection/match/round models; golden protocol fixtures; six-participant shape fixtures only.
**Automated tests**: fixed-step repeatability, state-machine transitions, schema fuzz/bounds, config hash, package boundaries.
**Manual validation**: inspect deterministic replay of primitive states; walk invalid transitions and compatibility errors.
**Evidence**: seed/config hash fixtures, transition coverage, protocol schema report.
**Exit**: same command/config stream produces the same authoritative state on repeated server runs; no Babylon/DOM object enters core or wire data.
**Risks**: false determinism through floating/physics coupling; schemas encode exactly two participants.
**Stop condition**: no combat networking if repeatability or versioned contract tests fail.

## P2 — Smallest Two-Client Network Slice

**Prerequisites**: P1 passes; only primitive/original visuals.
**Deliverables**: guest session; create/find/join room; selection/ready; authoritative 60 Hz primitive movement/facing; 20 Hz snapshots; local prediction/reconciliation; remote interpolation; typed errors; process-local reconnect scaffolding.
**Automated tests**: malformed/late/duplicate/future inputs; forged state; prediction/reconciliation; room lifecycle; two browser contexts.
**Manual validation**: Mac Mini and Windows client see each other move in one room; network-quality indicator responds to shaping.
**Evidence**: first `EV-NET-*`, two-view capture, correlated server logs, correction distribution.
**Exit**: physical two-client authoritative movement within the Accepted network envelope before damage, roster art, VFX or full arena.
**Risks**: correction feel; WebSocket/Railway assumptions; client accidentally owns transforms.
**Stop condition**: do not add combat/content while one client can forge position or the physical two-client path is unavailable without a valid fallback.

## P3 — Playable 1×1 Combat Vertical Slice

**Prerequisites**: P2 passes.
**Deliverables**: one primitive fighter configuration per side; directional hit geometries; block/dodge/basic attacks and one projectile representative; Health/Guard/Energy; server hit/result authority; 90 s timeout rules; round/match/rematch; 5 s pause/30 s reconnect; security-abuse baseline.
**Automated tests**: geometry/property tests, action/resource bounds, timeout/tie, hit authority, multi-target event shape, reconnect windows/token abuse.
**Manual validation**: both devices complete full match/rematch using keyboard/mouse, then gamepad where available; disconnect paths are understandable.
**Evidence**: TT-002/003/004/008/009/013/014/023 results, full match capture and logs.
**Exit**: a complete network 1×1 vertical slice passes physical two-client and authority tests with primitive/original content.
**Risks**: latency feel; tuning masquerades as architecture; reconnect griefing.
**Stop condition**: if responsiveness fails budgets, run the bounded network-model spike before adding roster/content.

## P4 — Browser Runtime, Arena, and Four-Fighter Content Integration

**Prerequisites**: P3 network/combat proof; asset provenance approved for the exact environment.
**Deliverables**: Babylon arena/camera/animation pipeline; one arena; Sub-Zero, Scorpion, Raiden, Kitana definition/manifests using only permitted assets; accessible HUD/lobby; quality tiers; WebGPU/WebGL2 fallback; asset error handling. No official/licensed claim.
**Automated tests**: manifest/config validation, animation event semantics, asset failure, browser smoke, bundle budgets.
**Manual validation**: visual readability, obstruction, controls, WebGPU/WebGL2, 60/30 FPS on both physical devices.
**Evidence**: `EV-PERF-*`, provenance checklist, browser/input matrix, screenshots/traces.
**Exit**: four selectable definitions and one arena preserve the P3 authoritative behavior and pass supported-floor budgets.
**Risks**: legal/assets, animation timing coupling, bundle/load/GPU budget.
**Stop condition**: remove/degrade cosmetic content before changing combat cues; block public publication without TOQ-003 resolution.

## P5 — Railway Validation and Technical MVP Hardening

**Prerequisites**: P4 passes; Owner answers TOQ-001/TOQ-002; deployment separately authorized.
**Deliverables**: Railway web/game services, domains/TLS/WSS, variables/secrets, health/drain, `main` autodeploy after CI, optional previews decision, restart UX, structured metrics/errors, capacity/soak/abuse harness results. No Redis/PostgreSQL unless an accepted requirement changes ADR-0004.
**Automated tests**: deployed smoke, protocol compatibility, load, security abuse, health/restart, active/idle socket soak.
**Manual validation**: full Mac Mini + physical Windows match on Railway; VM fallback only with reason; forced restart behavior; old-tab UX.
**Evidence**: deployment SHA/URLs, health/log/metric captures, TT-019…024, all required `EV-*`.
**Exit**: deployed network 1×1 technical MVP passes all mandatory checks with known risks and no P0/P1 blocker.
**Risks**: WebSocket lifetime, service restart, secrets, capacity, deploy compatibility.
**Stop condition**: `Blocked` if the real/fallback two-client environment is unavailable or WSS/health/restart cannot meet the contract.

## P6 — Completion Package and Living-Spec Update

**Prerequisites**: P5 evidence complete.
**Deliverables**: report, evidence index, risk/OQ disposition, architecture/ADR updates, implementation log, traceability `FR → TR → ADR → task → EV`, clean diff review.
**Automated checks**: full CI, links, IDs, traceability coverage, `git diff --check`, secret/dependency audit.
**Manual validation**: inspect changed files, deployment/build SHA alignment, no claimed evidence missing.
**Evidence**: immutable evidence manifest and final status.
**Exit**: `Ready for Review` only if requirements and mandatory evidence pass; otherwise `Needs Fix` or `Blocked` with exact cause.
**Risks**: documentation/evidence drift, unrecorded deviation.
**Stop condition**: never mark implemented/verified from a plan, local two tabs, or an uncorrelated screenshot.

## Deferred Beyond Technical MVP

- 2×2/3×3 rules, matchmaking, spectators, multi-region and multi-replica orchestration.
- Accounts, progression, ranking, match history and their database requirements.
- Final asset polish, broad public launch, monetization, story and content live operations.
- Full rollback or server rewind unless P3 evidence triggers a bounded decision.
