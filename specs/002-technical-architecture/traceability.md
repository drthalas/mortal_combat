# Technical Traceability

**Direction**: Owner source → product requirement → technical requirement → decision/design → task → evidence.

## Source Ledger

| Source                                 | Status                                     | Scope                                                                                      |
| -------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| ALE-336 Description and OD-001…OD-009  | Accepted product baseline                  | product, roster, validation                                                                |
| ALE-337 current Description (`OD-010`) | Accepted / Frozen technical-phase baseline | engine/network/Railway comparison, accepted playtest values, artifacts, roadmap            |
| ADR-0002                               | Accepted / Frozen; verified incrementally  | Babylon.js browser runtime                                                                 |
| ADR-0003                               | Accepted / Frozen; verified incrementally  | authoritative network model                                                                |
| ADR-0004                               | Accepted / Frozen; deployment deferred     | Railway topology and persistence deferral                                                  |
| ADR-0005                               | Proposed for MK-005 review                 | stable camera-relative sampling, shared full locomotion state, authoritative combat events |

## Technical Requirement Matrix

| TR         | Design artifact(s)                  | Future task(s)                                              | Evidence                  |
| ---------- | ----------------------------------- | ----------------------------------------------------------- | ------------------------- |
| TR-001–003 | engine matrix, research, ADR-0002   | T018–T023                                                   | EV-PERF-001…008           |
| TR-004–005 | network matrix, research, ADR-0003  | T024–T041                                                   | EV-NET-001…008            |
| TR-006     | runtime boundaries, ADR-0004        | T042–T049                                                   | EV-SRV-006, Railway smoke |
| TR-007–009 | runtime boundaries, plan            | T006–T012, T024                                             | dependency tests          |
| TR-010     | data model                          | T008, T012, T025, T029                                      | schema/model coverage     |
| TR-011     | network protocol                    | T013–T017, T031–T036                                        | TT-005/006                |
| TR-012     | data model                          | T010, T027, T037–T041                                       | TT-007/013                |
| TR-013     | data model, runtime boundaries      | T011–T012, T028                                             | TT-003/004                |
| TR-014     | GDD, data model                     | T009, T052–T054                                             | config/content audit      |
| TR-015–016 | performance budget                  | T020–T023, T030, T040–T041, T044, T048, T055                | EV-PERF/NET               |
| TR-017–020 | protocol, boundaries, risk register | T029–T041, T050–T051                                        | TT-008/009/013/020        |
| TR-021–023 | runtime boundaries, ADR-0004        | T042–T049                                                   | TT-021/022                |
| TR-024–025 | test matrix                         | T004–T005, T018–T021, T024–T030, T040–T044, T048, T055–T062 | EV-* package              |
| TR-026–027 | roadmap                             | T001–T062 ordering                                          | phase evidence            |
| TR-028     | plan structure                      | T006–T017                                                   | scaffold review           |
| TR-029     | this matrix, product traceability   | T003, T061                                                  | coverage audit            |
| TR-030     | spec scope, quickstart              | MK-003 review only                                          | diff/file-scope check     |

## Affected Product Requirements

| Product requirement | Architecture response                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| FR-001–010          | browser-first Babylon client; network vertical slice precedes content; future participant collections |
| FR-011–019          | guest/session, room browser, lobby, ready/rematch and reconnect state machines/protocol               |
| FR-020–024          | authoritative match/round state, fixed ticks, accepted timeout resolution                             |
| FR-025–043          | input intent contract, server-owned directional geometry, presentation-only camera/animation          |
| FR-044–050          | server-owned Health/Guard/Energy; maxima/config are validated data                                    |
| FR-051–056          | four stable fighter IDs with replaceable public labels/manifests; no official asset dependency        |
| FR-057–060          | one streamed arena manifest; geometry in shared core; collection shapes for future team counts        |
| FR-061–067          | performance budgets, WebGPU/WebGL2 posture, Railway delivery and phase boundary                       |
| FR-068–074          | evidence IDs, physical two-client matrix, Blocked rule, living traceability                           |
| FR-075–080          | bounded participant/team/target collections and six-participant contract fixtures only                |

## Evidence Rule

MK-003 itself produced no implementation. MK-004 verifies the primitive subset documented in `specs/003-primitive-network-slice/traceability.md`; MK-005 verifies the first playable controls/basic-combat/match subset documented in `specs/004-playable-combat/traceability.md`. Final content, complete action/geometry vocabulary, load, deployed internet/Railway, gamepad and team-mode rows remain planned. A deviation must cite the new Owner/ADR source and update all affected rows before implementation continues.

## MK-005 evidence advanced from the MK-003 matrix

| Prior evidence | MK-005 result                                                                                            |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| TT-001         | Extended to full locomotion state and primitive melee geometry                                           |
| TT-005/006     | Protocol v2 strict combat/lifecycle contracts and explicit incompatibility pass                          |
| TT-009         | Movement/combat sequence, size, phase, rate and bounded-queue rejection pass                             |
| TT-010/011     | Full-state replay/reconcile and shortest-arc remote interpolation pass; physical correction p95 `0.00 m` |
| TT-012         | Authoritative light/heavy/block, Health/Guard, KO/timeout/best-of-three/rematch pass                     |
| TT-013         | Combat resources/result/event watermark survive reconnect without duplicate effects                      |
| TT-015         | Expanded fighting shell sustains 60 FPS on Mac WebGPU and Windows WebGL2                                 |
| TT-023         | Physical independent-device playable match flow passes                                                   |
| EV-NET         | Seeded application-frame impairment completes a KO round at 104.74 ms observed RTT/configured 2% loss    |

This evidence does not validate Railway topology, raw packet shaping, final assets/content, high load, gamepad, full geometry vocabulary or future participant counts.
