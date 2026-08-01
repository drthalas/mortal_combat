# MK-005 Traceability

**Direction**: ALE-339 / Owner finding → specification → implementation task → automated/physical evidence.

| Requirement group            | Implementation                                                                             | Evidence                                                                                   | Status                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| FR-001…FR-009, SC-001…SC-004 | `game-core` full locomotion, `movement-input`, replica/backpressure/shortest interpolation | movement/input/replica/network tests; physical direction and two ten-second backward holds | Verified                                               |
| FR-010…FR-014, SC-005        | room registry, waiting scheduler, authoritative phase timing, waiting/fight overlays       | room/integration tests; physical create/wait/find/join/countdown/FIGHT                     | Verified; standalone host-entry stopwatch not recorded |
| FR-015…FR-025, SC-006/007    | `combat-system`, config, protocol v2, scheduler event window                               | core/server/two-socket combat suites; physical block, 12 heavy hits, 2 KO rounds           | Verified                                               |
| FR-026…FR-032, SC-008        | authoritative round/match/rematch/leave state machine                                      | KO/timeout/tie/replay/best-of-three tests; physical match/rematch/cleanup                  | Verified                                               |
| FR-033…FR-036, SC-009        | bounded sequence streams, full snapshots, reconnect event watermark                        | protocol/rate/reconnect/impairment tests; physical `35 → 35` reconnect                     | Verified                                               |
| FR-037…FR-040, SC-010        | original React/CSS/Babylon fighting shell and primitive cues                               | build/structural/visual/scope checks; Mac waiting/result and Windows result inspection     | Verified for primitive shell                           |
| FR-041…FR-043, SC-011/012    | safe evidence collector/schema and seeded impairment proxy                                 | physical Mac Mini + Windows JSON; 104.74 ms/configured 2% KO-round run                     | Verified with documented abstraction                   |
| SC-013                       | repository quality gates                                                                   | final recorded check matrix in `test-report.md`                                            | Verified                                               |

## Evidence identifiers

- `EV-MK005-PHYSICAL-001`: [`tests/evidence/mk005-2026-07-31.json`](../../tests/evidence/mk005-2026-07-31.json)
- `EV-MK005-CONTROLS-001`: [`controls-tuning.md`](controls-tuning.md)
- `EV-MK005-NET-001`: [`network-evidence.md`](network-evidence.md)
- `EV-MK005-AUTO-001`: [`test-report.md`](test-report.md)
- `ADR-MK005-001`: [`ADR-0005`](../../docs/decisions/ADR-0005-shared-locomotion-authoritative-combat.md)

No row claims final fighter/arena content, Energy/specials, combos, parry/breaker/throws/finishers, gamepad, database/team mode, Railway or deployment.
