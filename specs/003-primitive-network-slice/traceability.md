# MK-004 Traceability

**Direction**: ALE-338 → feature requirement / success criterion → implementation → automated or physical evidence.

| Requirement / criterion           | Implementation                                                           | Evidence                                                           | Result                                   |
| --------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------ | ---------------------------------------- |
| FR-001…FR-010, SC-001             | `apps/web/src/app/`, browser transport, session and room registries      | room/session tests; physical create/find/join                      | Verified                                 |
| FR-011…FR-013, SC-002/004/005/006 | game-core step, match scheduler, client replica, Babylon scene           | movement/replica/network tests; 121.226 s run; 59.83/19.94 Hz      | Verified                                 |
| FR-014…FR-017, SC-003             | strict Zod protocol, size/version/sequence/token-bucket/queue validation | protocol, scheduler, socket rejection tests                        | Verified for primitive movement boundary |
| FR-018…FR-020, SC-007             | connection/latency HUD, WebGPU preference, WebGL2 fallback               | physical Mac/Windows screenshots and FPS                           | Verified                                 |
| FR-021…FR-027, SC-009             | one-use reconnect claim, rotation, resync, expiry, cleanup               | session and reconnect integration tests; physical reconnect/return | Verified                                 |
| FR-028, SC-008/010/011            | diagnostics, evidence types/schema/harness/report                        | machine evidence, this report, final quality gates                 | Verified except conditional shaping      |
| SC-012                            | diff/scope audit                                                         | final ALE-338 report; secret/scope/JSON/link/whitespace scans      | Verified                                 |

## Accepted architecture evidence advanced by MK-004

| Prior evidence | MK-004 result                                                            |
| -------------- | ------------------------------------------------------------------------ |
| TT-001         | Passed for primitive fixed-step movement/facing/bounds                   |
| TT-005         | Passed for implemented MK-004 message subset                             |
| TT-006         | Passed for explicit protocol mismatch rejection                          |
| TT-009         | Passed for malformed, stale, duplicate, over-rate, bounded queue input   |
| TT-010         | Passed for acknowledge/replay/reconcile; p95 correction 0.10 m           |
| TT-011         | Passed for two-frame 100 ms interpolation baseline                       |
| TT-013         | Passed for reconnect rotation, replay rejection, expiry, resync, cleanup |
| TT-015         | Passed for Mac WebGPU and Windows WebGL2 fallback                        |
| TT-020         | Partially passed for origin/schema/size/rate/replay/redaction scope      |
| TT-023         | Passed for the primitive slice on physical Mac Mini + Windows laptop     |

At the MK-004 publication boundary, combat, full-match, controlled impairment, load, gamepad, content/assets, Railway, and future participant-shape evidence remained unimplemented. MK-005 subsequently advances only controls, basic combat/full-match and application-frame impairment evidence; see `specs/004-playable-combat/traceability.md`. Load, gamepad, final content/assets, Railway and future participant-shape evidence remain unimplemented.
