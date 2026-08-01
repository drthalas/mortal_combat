# Technical Risk Register

| ID | Risk | P/I | Trigger | Mitigation / fallback | Validation | Decision owner / gate |
|----|------|-----|---------|-----------------------|------------|-----------------------|
| RK-001 | Babylon scene misses floor on target hardware | M/H | sustained <30 FPS | modular assets; WebGL2 parity; degradation order; reopen ADR-0002 against same fixture | `EV-PERF-*`, TT-015/018 | Technical, P4 |
| RK-002 | Browser/WebGPU fragmentation changes visuals or input | M/H | capability/browser matrix failure | supported WebGL2 fallback; explicit unsupported UX; no combat rule in renderer | TT-015/016 | Owner floor + Technical, P4 |
| RK-003 | Authority model feels laggy at 100 ms RTT | M/H | poor attack feel/corrections exceed budget | local reversible cues; tune interpolation; bounded rewind/rollback spike only on evidence | TT-010/014 | Technical, P3 |
| RK-004 | Shared simulation becomes coupled to Babylon physics | M/H | imports/engine objects enter core or results diverge | custom fixed-step kinematics/geometry; dependency test; Babylon physics cosmetic only | TT-001/002 | Architecture gate, P1/P2 |
| RK-005 | Railway WebSocket lifetime/proxy behavior differs from docs | M/H | soak disconnect/replacement | mandatory reconnect; active/idle soak; graceful drain; alternate host only through new ADR | TT-021/022 | Technical/deployment, P5 |
| RK-006 | Single replica restart loses active matches | H/M | deploy/crash during match | explicit UX/logging/drain; deploy windows; Owner accepts ephemeral MVP or persistence redesign | TOQ-001, TT-021 | Owner before P5 |
| RK-007 | Multi-replica need arrives before state design | L/H | capacity/availability requires replicas | room affinity; introduce Redis registry only with consistency design and ADR | load evidence | Technical, post-MVP |
| RK-008 | Protocol/client deployment incompatibility | M/H | old tab connects after server release | major handshake, backward-compatible server-first deploy, reload UX | TT-006/021 | Release gate |
| RK-009 | Reconnect token theft/replay | M/H | duplicate resume/secret in URL/log | short-lived bound one-use claims, TLS, rotation, redaction and rate limits | TT-013/020 | Security, P3 |
| RK-010 | JSON high-frequency traffic/GC exceeds budget | M/M | TT-018/EV-NET-006 fails | fixed semantic schema; binary codec gate; delta snapshots only after profiling | TT-018/019 | Technical, P4/P5 |
| RK-011 | 3D combat geometry is not sufficiently reproducible | M/H | client/server fixture divergence | integer/quantized state where needed; pure geometry; seed/config hash; no scene physics authority | TT-001/002 | Technical, P2 |
| RK-012 | Exact roster creates legal/asset delivery risk | H/H | official claim or extracted asset dependency | no official claim; separately permitted/original assets; manifest replacement path | content audit | Owner/legal, before public use |
| RK-013 | Scope expands into four polished fighters before network proof | M/H | roadmap content tasks precede two-client slice | hard phase gates; primitive/original placeholders; tasks ordered by story | roadmap audit | Owner/Technical |
| RK-014 | Physical Windows evidence unavailable | M/H | laptop cannot run/connect | VM fallback; if neither works mark Blocked, never substitute two tabs | TT-023/024 | Acceptance gate |
| RK-015 | Node single process misses 60 Hz/load budget | L/H | tick/event-loop thresholds fail | profile allocations; worker/process isolation only on evidence; alternative runtime via ADR | TT-018/019 | Technical, P5 |
| RK-016 | Current support floor is too broad/undefined | M/M | Safari/GPU matrix blocks consistent cues | adopt recommended provisional matrix; Owner narrows/accepts TOQ-002 | TT-015 | Owner before P4 |

`P/I`: probability / impact (`L`, `M`, `H`). A risk is not closed by documentation; it closes only with the named evidence or an Accepted decision.

## MK-004 evidence update

- RK-001/RK-002: primitive scene held 60 FPS on Mac WebGPU and physical Windows Edge WebGL2; broader content/browser matrix remains open.
- RK-003: movement correction p95 was 0.10 m at LAN RTT, within the 0.15 m budget; controlled 100 ms RTT/2% loss remains open.
- RK-004: package-boundary tests keep Babylon/React/transport out of `game-core`.
- RK-009: one-use claim rotation, replay rejection, expiry, and safe logs passed for the process-local slice.
- RK-010: JSON traffic stayed functional; the large lazy scene chunk and measured traffic remain optimization observations, not binary-codec evidence.
- RK-013/RK-014: primitive scope held and physical Windows evidence completed, so the VM fallback was not used.
- RK-015: active interval observed 59.83 Hz with max measured tick work 1.59 ms for one room; multi-room load remains open.
