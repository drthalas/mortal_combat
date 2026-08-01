# Technical Test Matrix

No test below ran in MK-003. MK-004 updates only the primitive subset it actually exercised; `Planned` still means the future contract/evidence gate exists.

| ID | Layer | Scenario | Method | Required evidence | Phase | Status |
|----|-------|----------|--------|-------------------|-------|--------|
| TT-001 | Shared core | fixed-step movement and facing | unit + golden fixtures | seed/config hash, expected states | P1 | Passed — MK-004 primitive bounds |
| TT-002 | Shared core | seven directional attack geometries, vertical tolerance, multi-target result | unit + property tests | boundary cases and invariant report | P2 | Planned |
| TT-003 | Shared core | Health/Guard/Energy bounds and data-driven costs/recovery | unit + property tests | config matrix | P2 | Planned |
| TT-004 | Shared core | 90 s timeout, health-% tiebreak, one sudden-death extension | deterministic state-machine tests | tick-exact results | P2 | Planned |
| TT-005 | Protocol | every message schema accepts valid/rejects malformed/unknown/oversize | contract/golden fixtures | schema coverage report | P1 | Passed — MK-004 message subset |
| TT-006 | Protocol | major mismatch and old-tab behavior | integration | typed error/reload UX | P1 | Passed — mismatch rejection; old-tab deployment UX remains Planned |
| TT-007 | State machines | connection/room/match/round valid and invalid transitions | model-based tests | transition coverage | P1/P2 | Planned |
| TT-008 | Authority | forged position/hit/damage/resource/result ignored/rejected | integration abuse tests | rejection codes/log events | P2 | Planned |
| TT-009 | Authority | late, duplicate, future, impossible and over-rate input | integration/property tests | no illegal mutation; metrics | P2 | Passed — implemented primitive input subset |
| TT-010 | Prediction | acknowledge/replay/reconcile and correction smoothing | deterministic client/server fixture | correction distributions | P2 | Passed — movement replay/reconcile; smoothing remains future |
| TT-011 | Interpolation | 20 Hz snapshot jitter/gap/out-of-order application IDs | simulated transport | visual/state invariants | P2 | Passed — baseline two-frame interpolation; impairment extensions Planned |
| TT-012 | Room journey | guest → create/find/join → select/ready → match → result/rematch | Playwright two contexts + server | trace/video/log IDs | P3 | Planned |
| TT-013 | Reconnect | loss <5 s, 5–30 s, >30 s, replayed/stolen/mismatched claim | integration + two clients | state/result/token-redaction evidence | P3 | Passed — MK-004 resume/rotation/replay/expiry subset |
| TT-014 | Network envelope | 0/50/100 ms RTT and 0/1/2% loss | controlled impairment | per-client FPS, correction, outcome/log report | P3/P5 | Planned |
| TT-015 | Browser | WebGPU preferred and forced WebGL2 fallback | Chrome/Edge/Safari matrix | capability/fallback and FPS report | P4 | Passed — Mac Chrome WebGPU + Windows Edge WebGL2; Safari Planned |
| TT-016 | Input | keyboard/mouse and gamepad complete match; hot disconnect | manual + browser automation where possible | checklist/video/input IDs | P4 | Planned |
| TT-017 | Assets | missing/corrupt/slow fighter or arena asset | integration | retry/fallback/leave UX | P4 | Planned |
| TT-018 | Performance | active combat, projectile/event burst, 3 rematches | trace + budget collector | `EV-PERF-*`/`EV-SRV-*` | P4/P5 | Planned |
| TT-019 | Load | 10 active 1×1 rooms / 20 connections | server load harness | tick/event-loop/heap/network results | P5 | Planned |
| TT-020 | Security | origin, schema fuzz, rate, replay, token/log secret hygiene | automated abuse suite + review | findings and redaction samples | P3/P5 | Partial pass — MK-004 origin/schema/size/rate/replay/redaction |
| TT-021 | Railway | generated domain, TLS/WSS, health, restart/drain, main deploy path | deployed smoke (later authorization) | deploy URL/commit/log/health evidence | P5 | Planned |
| TT-022 | Railway | idle and active WebSocket ≥30 min | soak | disconnect/reconnect timeline | P5 | Planned |
| TT-023 | Two-client preferred | Mac Mini + physical Windows laptop `192.168.1.87` | full match | both views, server logs, device/browser versions | P3/P5 | Passed — MK-004 primitive slice only; full combat match Planned |
| TT-024 | Two-client fallback | Mac Mini + Windows VM | full match | same package + fallback reason | P3/P5 | Planned |
| TT-025 | Not proof | two tabs on one machine | diagnostic only | explicitly labelled diagnostic | any | Planned |
| TT-026 | Future shape | serialize/validate room/snapshot/event with 4 and 6 participant fixtures | contract test only | schema/budget report; no game mode | P1 | Planned |

## Exit Rules

- A phase cannot be `Ready` when any required test is failed, missing, or only simulated where physical evidence is required.
- If the physical Windows client is unavailable and the VM fallback cannot provide equivalent evidence, status is `Blocked`.
- Documentation review never changes a test from `Planned` to `Passed`.
- Flaky tests are failures until cause and rerun evidence are recorded.
- Each future run records `EV-###`, build SHA, config/protocol version, environment, logs/traces and deviations.
