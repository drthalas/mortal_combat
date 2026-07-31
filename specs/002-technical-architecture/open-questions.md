# Technical Open Questions

**Status**: Non-blocking for architecture review; required before the named implementation/deployment gate.

## Owner Decisions Needed

### TOQ-001 — Ephemeral active matches across service restart

**Question**: Does Owner accept that the single-replica technical MVP cannot resume an active match after a Railway process restart/deploy, even though it supports process-local reconnect for 30 seconds?

**Recommendation**: Accept for the private technical MVP. Expose the interruption, drain when possible, record a terminal reason, and let players create/rejoin a room. Add Redis/state transfer only if cross-restart recovery becomes an explicit requirement.

**Impact**: Railway cost/complexity, deployment cadence, reconnect promise, readiness text.
**Gate**: before Phase P5 Railway readiness.

### TOQ-002 — Exact supported browser/device floor

**Question**: Does Owner accept the provisional matrix: current stable Chrome and Edge on Windows 11; current stable Chrome and Safari on the two latest macOS releases; 1080p, 16 GB RAM, mainstream 2021-or-newer integrated or entry discrete GPU; WebGPU preferred with WebGL2 fallback?

**Recommendation**: Accept as technical-MVP support, with Firefox best-effort until separately validated. Pin exact versions in each evidence run rather than freezing evergreen browser numbers in the product spec.

**Impact**: Acceptance scope, asset/quality tiers, Safari/WebGPU risk, test effort.
**Gate**: before Phase P4 compatibility sign-off.

### TOQ-003 — Public-facing exact roster/content authorization

**Question**: What asset provenance and public-access boundary is permitted for the Accepted Sub-Zero, Scorpion, Raiden, and Kitana roster when moving beyond private family validation?

**Recommendation**: Keep MK-003 technical IDs/manifests replaceable, use only separately permitted or original assets, make no official/licensed claim, and require a separate Owner/legal decision before broader publication.

**Impact**: Content pipeline, public deployment risk, replacement work.
**Gate**: before public content publication; does not block primitive/original technical vertical slice.

## Technical Validation Questions

These are answered by evidence, not Owner preference:

- **TVQ-001**: Can the representative Babylon.js scene pass WebGPU and WebGL2 budgets on both physical clients? → P4 benchmark.
- **TVQ-002**: Is baseline authority responsive enough at 100 ms RTT/2% loss, or is bounded server rewind/rollback research needed? → P3 network evidence.
- **TVQ-003**: Does Railway preserve active/idle WebSockets for the required soak and drain behavior? → P5 deployed soak.
- **TVQ-004**: Does JSON exceed traffic, encode/decode, GC or frame budgets? → P4/P5 measurement before binary codec.
- **TVQ-005**: How many rooms fit the initial Railway service size while preserving tick budget? → P5 load test.

## Resolved in MK-003

- Engine: Babylon.js selected through the required five-candidate matrix.
- Network baseline: authoritative server with prediction/reconciliation/interpolation; no full rollback/lockstep in MVP.
- Railway: web + single-replica game service; lobby co-located; no Redis/PostgreSQL.
- Roster: Sub-Zero, Scorpion, Raiden, Kitana per latest Owner decision.
- Accepted baselines: Guard 100, Energy 100, 90 s round, health-% timeout, one short exact-tie sudden death, 5 s pause/30 s reconnect, 60/30 FPS, 100 ms RTT/2% loss.
