# Product Traceability Matrix

**Feature**: `001-product-vision-gdd`

**As of**: 2026-08-02

**Direction**: Owner decision → product requirement → GDD section → proposal/open state. Future phases extend the same rows with implementation and evidence identifiers.

## Owner Source Ledger

| ID     | Linear source                                  | Created/updated              | Status used here                                   | Scope                                                                                                                                                                                          |
| ------ | ---------------------------------------------- | ---------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OD-001 | ALE-336 current Description                    | Updated 2026-07-31 15:58 UTC | Accepted / Frozen consolidated baseline            | Full product direction, MVP, combat, resources, rooms, IP, arena, budgets, validation, living spec                                                                                             |
| OD-002 | Comment `3c2d3b7b-8af0-40ba-9a0b-0ab89f121d66` | 2026-07-31 15:22 UTC         | Accepted / Frozen                                  | Directional hit model, no hard lock, geometry, multi-target attacks                                                                                                                            |
| OD-003 | Comment `2dfda07e-148d-4aae-93ee-69410b255770` | 2026-07-31 15:39 UTC         | Accepted / Frozen                                  | Browser/network MVP, 1×1/2×2 sequencing, combat, controls, arena, Railway                                                                                                                      |
| OD-004 | Comment `8790c991-3a0f-48f1-9dcb-2abe6de17915` | 2026-07-31 15:43 UTC         | Partially superseded                               | Camera/finishers retained; private-code lobby and health-only resource model superseded; original-public-content safety informs OQ-001                                                         |
| OD-005 | Comment `d1618987-02f7-4f50-843c-1a5ccf9e4086` | 2026-07-31 15:46 UTC         | Accepted / Frozen; supersedes conflicts in OD-004  | In-app room browser, Health/Guard/Energy, no baseline Stamina, private fan scope and legal caveat                                                                                              |
| OD-006 | Comment `47d55ac6-85d9-4c46-9dd1-916ee435f604` | 2026-07-31 15:50 UTC         | Accepted / Frozen                                  | Development/validation loop, test classes, evidence, verdicts                                                                                                                                  |
| OD-007 | Comment `f1748f1e-8cc9-4504-9a39-38329c1887c8` | 2026-07-31 15:52 UTC         | Accepted / Frozen                                  | Preferred/fallback two-client matrix and Blocked rule                                                                                                                                          |
| OD-008 | Comment `4b163771-0971-4f9e-af69-b46376eeebfc` | 2026-07-31 15:54 UTC         | Accepted / Frozen                                  | Living spec, change control, completion package                                                                                                                                                |
| OD-009 | Comment `b7585894-a463-4fdb-b852-2fc21c45954e` | 2026-07-31 17:02 UTC         | Accepted / Frozen; supersedes prior OQ-001 answers | First family Railway roster is Sub-Zero, Scorpion, Raiden, and Kitana; legal caveats and replaceability remain                                                                                 |
| OD-010 | ALE-337 current Description                    | Updated 2026-07-31 17:13 UTC | Accepted / Frozen technical/playtest baseline      | Guard 100, Energy 100, 90 s round, health-% timeout, short exact-tie sudden death, 5 s pause/30 s return, 60/30 FPS, 100 ms RTT/2% loss, technical architecture scope                          |
| OD-011 | ALE-344 Description + latest Owner comment     | Updated 2026-08-01 20:55 UTC | Accepted / Frozen MK-006C scope and control gate   | Exact-canvas Pointer Lock, camera-relative W/S/A/D, original four-definition local roster/select/mirror, local asset policy, physical Mac/Windows evidence; no deployment                      |
| OD-012 | ALE-347 Description + final Owner comments     | Updated 2026-08-02 14:32 UTC | Accepted / Frozen MK-006D local MVP                 | Broken Meridian local-MVP arena/environment, authoritative VFX, original audio with accepted silence fallback, UI/animation polish, four-fighter full match, direct physical MacBook/Windows; no deployment |

Issue: [ALE-336](https://linear.app/drthalas/issue/ALE-336/mk-002-product-vision-gdd-i-zhivaya-specifikaciya-3d-arena-fighter)

## Superseded Conflict Ledger

| Conflict                | Earlier statement                                                                                                                                      | Winning source    | Canonical result                                                                                                                                                                                                               |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C-001 Room discovery    | OD-004: private room code/shareable URL is primary                                                                                                     | OD-005 and OD-001 | `Создать игру` / `Найти игру` with in-app open-room list; codes/URLs are future options                                                                                                                                        |
| C-002 Resources         | OD-004: Health only                                                                                                                                    | OD-005 and OD-001 | Visible Health, Guard, Energy; no baseline Stamina                                                                                                                                                                             |
| C-003 Character content | OD-004: public deployment should use four original analogs; OD-005/OD-001: private fan references desired; 17:00 OQ-001 answer retained original names | OD-009            | First family Railway roster is Sub-Zero, Scorpion, Raiden, and Kitana; OQ-001 is resolved; no official/licensed claim, extracted assets remain prohibited without separate approval, and original replacement remains possible |

## Requirement Matrix

### Product and Platform

| Requirement | Owner source                   | GDD coverage                                                 | State / question                            |
| ----------- | ------------------------------ | ------------------------------------------------------------ | ------------------------------------------- |
| FR-001      | OD-001, OD-003                 | §2 High Concept; §4 Audience; §5 Scope                       | Accepted                                    |
| FR-002      | OD-001, OD-003                 | §5 Scope and Phase Model                                     | Accepted                                    |
| FR-003      | OD-001, OD-002, OD-003, OD-005 | §9 Camera, Movement, and Spatial Rules                       | Accepted                                    |
| FR-004      | OD-001, OD-003                 | §2 High Concept; §3.4 Browser accessibility; §18 Performance | Accepted                                    |
| FR-005      | OD-001, OD-003                 | §3.2 Readable aggression; §18 Performance                    | Accepted                                    |
| FR-006      | OD-001, OD-003, OD-010         | §3.2–§3.3 Design Pillars; §8 Match and Round Rules           | Accepted; residual exact-tie outcome OQ-003 |
| FR-007      | OD-001, OD-003                 | §4.3 Negative identity                                       | Accepted                                    |
| FR-008      | OD-001, OD-003                 | §5.1 Technical MVP content                                   | Accepted                                    |
| FR-009      | OD-001, OD-003, OD-006, OD-007 | §20.2–§20.3 Two-client validation                            | Accepted                                    |
| FR-010      | OD-001, OD-003                 | §5 Scope; §22 2×2; §23 3×3                                   | Accepted                                    |

### Guest Entry, Rooms, and Lobby

| Requirement | Owner source                           | GDD coverage                                   | State / question                                        |
| ----------- | -------------------------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| FR-011      | OD-001, OD-003, OD-005                 | §7.1 Guest entry                               | Accepted; exact name policy OQ-010                      |
| FR-012      | OD-001, OD-005                         | §7.2 Main screen                               | Accepted                                                |
| FR-013      | OD-001, OD-005; supersedes OD-004      | §7.3–§7.4 Create/open room browser             | Accepted                                                |
| FR-014      | OD-001, OD-005                         | §7.4 Room browser                              | Accepted                                                |
| FR-015      | OD-001, OD-005, OD-006                 | §7.4 Room browser; §20.4 validation categories | Accepted                                                |
| FR-016      | OD-001, OD-004, OD-005                 | §7.5 Lobby                                     | Accepted                                                |
| FR-017      | OD-001, OD-004, OD-005                 | §7.5 Lobby                                     | Accepted                                                |
| FR-018      | OD-001, OD-003, OD-006                 | §6 Core loop; §8.4 Match result                | Accepted                                                |
| FR-019      | OD-006, OD-007, OD-008, OD-001, OD-010 | §7.6 lifecycle; §19.2 reconnect                | Accepted 5 s pause/30 s return; terminal outcome OQ-004 |

### Match Rules and State

| Requirement | Owner source           | GDD coverage                                | State / question                                               |
| ----------- | ---------------------- | ------------------------------------------- | -------------------------------------------------------------- |
| FR-020      | OD-001, OD-003         | §8.1 1×1 baseline                           | Accepted                                                       |
| FR-021      | OD-001                 | §8.3 Inter-round; §12.2 Health              | Accepted                                                       |
| FR-022      | OD-001, OD-006         | §8 Match and Round Rules; §19.1 consistency | Accepted                                                       |
| FR-023      | OD-001, OD-006, OD-008 | §19.1 Network consistency                   | Accepted; architecture deferred                                |
| FR-024      | OD-001, OD-010         | §8.2 Round end                              | Accepted 90 s/health-%/one short sudden death; residual OQ-003 |

### Directional Combat and Controls

| Requirement | Owner source                   | GDD coverage                                   | State / question                                                       |
| ----------- | ------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------- |
| FR-025      | OD-001, OD-003                 | §13.1 Controls principles                      | Accepted; exact map OQ-006                                             |
| FR-026      | OD-001, OD-003                 | §13.1 Controls principles                      | Accepted; exact map OQ-006                                             |
| FR-027      | OD-001, OD-002, OD-003, OD-005 | §9.3 Movement; §10.5 Facing assistance         | Accepted                                                               |
| FR-028      | OD-001, OD-002, OD-003, OD-005 | §10.1 Fundamental rule; §10.5 assistance       | Accepted                                                               |
| FR-029      | OD-001, OD-002, OD-003         | §10.5 Facing assistance                        | Accepted envelope; exact bound OQ-006/OQ-007                           |
| FR-030      | OD-001, OD-002                 | §10.5 Facing assistance                        | Accepted envelope; exact angle OQ-007                                  |
| FR-031      | OD-001, OD-002                 | §10.2–§10.4 Action phases and hit resolution   | Accepted                                                               |
| FR-032      | OD-001, OD-002                 | §10.3 Attack geometries                        | Accepted                                                               |
| FR-033      | OD-001, OD-002                 | §10.4 Hit resolution                           | Accepted                                                               |
| FR-034      | OD-001, OD-003                 | §9.3 Movement; §11 defense/recovery            | Accepted                                                               |
| FR-035      | OD-001, OD-003, OD-009         | §10.6 Basic offense; §14 roster; §17 Finishers | Accepted vocabulary and roster; exact kits/timing remain OQ-007/OQ-008 |
| FR-036      | OD-001, OD-003                 | §11 Defense, Control, and Anti-Infinite Rules  | Accepted vocabulary; timing OQ-007                                     |
| FR-037      | OD-001, OD-003                 | §11.5–§11.6 Anti-infinite package              | Accepted                                                               |
| FR-038      | OD-001, OD-003                 | §11.6; §22 Future 2×2                          | Accepted                                                               |
| FR-039      | OD-001, OD-003                 | §9.4 Verticality; §10.4 hit resolution         | Accepted; exact tolerance deferred                                     |
| FR-040      | OD-001, OD-003                 | §9.4 Verticality                               | Accepted                                                               |
| FR-041      | OD-001, OD-003                 | §10.7 Ranged combat                            | Accepted                                                               |
| FR-042      | OD-001, OD-003                 | §10.7 Ranged combat; §14 roster                | Accepted                                                               |
| FR-043      | OD-001, OD-005                 | §9.1 Camera; §16.3 motion settings             | Accepted                                                               |

### Resources and HUD

| Requirement | Owner source                      | GDD coverage                | State / question                                       |
| ----------- | --------------------------------- | --------------------------- | ------------------------------------------------------ |
| FR-044      | OD-001, OD-005; supersedes OD-004 | §12.1 Resource set; §16 HUD | Accepted                                               |
| FR-045      | OD-001, OD-005                    | §12.2 Health                | Accepted                                               |
| FR-046      | OD-001, OD-005, OD-010            | §12.3 Guard                 | Accepted behavior and max 100; remaining values OQ-002 |
| FR-047      | OD-001, OD-005, OD-010            | §12.4 Energy                | Accepted behavior and max 100; costs OQ-002            |
| FR-048      | OD-001, OD-005, OD-010            | §12.4 Energy                | Accepted behavior and max 100; rates OQ-002            |
| FR-049      | OD-001, OD-005                    | §12.5 Stamina decision      | Accepted baseline                                      |
| FR-050      | OD-001, OD-005, OD-010            | §12.3–§12.4 tables          | Maxima Accepted; remaining values Proposed — OQ-002    |

### Fighters, Violence, and IP Boundary

| Requirement | Owner source                   | GDD coverage                                  | State / question                                        |
| ----------- | ------------------------------ | --------------------------------------------- | ------------------------------------------------------- |
| FR-051      | OD-001, OD-003                 | §14.1 Roster principles                       | Accepted                                                |
| FR-052      | OD-001, OD-005, OD-009         | §14.1–§14.2 Accepted roster; §21 IP risk      | Accepted first-version roster under explicit legal risk |
| FR-053      | OD-001, OD-004, OD-005, OD-009 | §21.2 Claim boundary                          | Accepted                                                |
| FR-054      | OD-001, OD-004, OD-005, OD-009 | §14.3 replacement path; §21.3 Replaceability  | Accepted                                                |
| FR-055      | OD-009                         | §14.2 Accepted roster; §14.3 replacement path | Accepted; OQ-001 resolved                               |
| FR-056      | OD-001, OD-003, OD-004, OD-005 | §17 Violence, Finishers, and Dismemberment    | Accepted envelope; eligibility OQ-008                   |

### Arena and Presentation

| Requirement | Owner source   | GDD coverage                                  | State / question                               |
| ----------- | -------------- | --------------------------------------------- | ---------------------------------------------- |
| FR-057      | OD-001, OD-003 | §15.1–§15.3 Arena concept/spatial budget      | Accepted content count; layout Proposed OQ-011 |
| FR-058      | OD-001, OD-003 | §15.4 Competitive rules                       | Accepted                                       |
| FR-059      | OD-001, OD-003 | §15.5 Casual extension                        | Future                                         |
| FR-060      | OD-001, OD-003 | §15.6 Team-mode readiness; §23 3×3 guardrails | Accepted constraint                            |

### Performance, Accessibility, and Delivery

| Requirement | Owner source           | GDD coverage                                        | State / question                                              |
| ----------- | ---------------------- | --------------------------------------------------- | ------------------------------------------------------------- |
| FR-061      | OD-001, OD-010         | §18.1 Product budgets                               | Accepted 60 target/30 floor; device proof pending             |
| FR-062      | OD-001, OD-003, OD-010 | §18.3–§18.4 Scalable quality/degradation            | Accepted principle and 60/30 threshold                        |
| FR-063      | OD-001, OD-010         | §18.1–§18.2 budgets/device proposal                 | Network envelope Accepted; exact device/browser matrix OQ-005 |
| FR-064      | OD-001, OD-005         | §16.1–§16.2 HUD/readability                         | Accepted                                                      |
| FR-065      | OD-001, OD-005         | §16.3 Camera/motion settings                        | Accepted                                                      |
| FR-066      | OD-001, OD-003, OD-006 | §5.1 delivery target; §20 validation; §24 readiness | Accepted future constraint                                    |
| FR-067      | OD-001                 | §5.2 MK-002 stop boundary                           | Accepted phase boundary                                       |

### Validation and Living Specification

| Requirement | Owner source                   | GDD coverage                                    | State / question |
| ----------- | ------------------------------ | ----------------------------------------------- | ---------------- |
| FR-068      | OD-001, OD-006, OD-008         | §20.1 Mandatory future loop                     | Accepted         |
| FR-069      | OD-001, OD-006, OD-007         | §20.2 Two-client matrix                         | Accepted         |
| FR-070      | OD-001, OD-007                 | §20.2 Not proof                                 | Accepted         |
| FR-071      | OD-001, OD-007                 | §20.2 Blocked condition; §24 readiness          | Accepted         |
| FR-072      | OD-001, OD-006, OD-007, OD-008 | §20.5 Evidence package                          | Accepted         |
| FR-073      | OD-001, OD-006                 | §21.1 Reference checklist; §21.2 claim boundary | Accepted         |
| FR-074      | OD-001, OD-008                 | §26 Living GDD Change Control                   | Accepted         |

### Future Team-Mode Boundaries

| Requirement | Owner source           | GDD coverage                              | State / question                                    |
| ----------- | ---------------------- | ----------------------------------------- | --------------------------------------------------- |
| FR-075      | OD-001, OD-003         | §22 Future 2×2 Rules                      | Accepted future rule                                |
| FR-076      | OD-001, OD-003         | §22 Future 2×2 Rules                      | Accepted future rule; spectator info OQ-012         |
| FR-077      | OD-001, OD-003         | §22 Future 2×2 Rules                      | Accepted default; projectile exceptions OQ-013      |
| FR-078      | OD-001, OD-003         | §11.6 Anti-infinite; §22 Future 2×2       | Accepted future rule                                |
| FR-079      | OD-001, OD-002, OD-003 | §23 Future 3×3 Guardrails                 | Accepted extensibility goal                         |
| FR-080      | OD-001, OD-003         | §15.6 arena readiness; §23 3×3 Guardrails | Accepted planning constraint; mode structure OQ-014 |

## Success-Criteria Mapping

| Criterion | Evidence expected                               | Current MK-002 status                                                        |
| --------- | ----------------------------------------------- | ---------------------------------------------------------------------------- |
| SC-001    | Spec and GDD end-to-end 1×1 journey             | Documented                                                                   |
| SC-002    | Future two-client deployed full-match report    | Deferred to implementation; criteria documented                              |
| SC-003    | All 80 FR rows in this matrix                   | Documented; machine count must validate                                      |
| SC-004    | Every Proposed GDD value linked to OQ           | Documented; review check required                                            |
| SC-005    | Future deterministic tests for seven geometries | Deferred to implementation; scenarios documented                             |
| SC-006    | Future FPS/load/network evidence                | 60/30 and 100 ms/2% baselines Accepted; exact device matrix/evidence pending |
| SC-007    | Future first-use HUD review                     | HUD hierarchy documented; implementation deferred                            |
| SC-008    | Future K/M and gamepad full-match scenarios     | Controls and evidence criteria documented                                    |
| SC-009    | Git/file scope inspection                       | Required in MK-002 final validation                                          |
| SC-010    | GDD §5/§22/§23 phase separation                 | Documented                                                                   |
| SC-011    | GDD §14/§21 legal and replacement boundary      | Documented                                                                   |
| SC-012    | Link/Markdown/ID/traceability/diff checks       | Required in MK-002 final validation                                          |

## Future Extension Columns

When implementation begins, extend the requirement matrix without changing its identifiers:

| Requirement | Implementation reference                 | Evidence ID | Acceptance result | Deviation     |
| ----------- | ---------------------------------------- | ----------- | ----------------- | ------------- |
| FR-xxx      | TBD in Technical Architecture + MVP Plan | EV-xxx      | Not evaluated     | None recorded |

Do not mark `Implemented` or `Verified` from documentation alone.

## MK-004 implementation extension

| Product requirement area               | Implementation reference                        | Evidence                                      | Result                    |
| -------------------------------------- | ----------------------------------------------- | --------------------------------------------- | ------------------------- |
| FR-001–010 network-first first slice   | `apps/web`, `apps/game-server`, shared packages | MK-004 room/movement tests and physical run   | Primitive subset Verified |
| FR-011–019 guest/lobby/reconnect       | session/room registries and browser transport   | reconnect/room integration + physical cleanup | Primitive subset Verified |
| FR-061–063 performance/device baseline | Babylon WebGPU/WebGL2 and diagnostics           | 60 FPS both clients; 59.83/19.94 Hz           | Primitive subset Verified |
| FR-068–072 validation/evidence         | `tests/evidence`, MK-004 report/traceability    | Mac Mini + physical Windows laptop            | Primitive subset Verified |

No combat, controls-completeness, content, Railway, full-match, or team-mode product requirement is marked implemented by MK-004.

## MK-005 implementation extension

| Product requirement area                       | Implementation reference                               | Evidence                                                                    | Result                            |
| ---------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------- | --------------------------------- |
| FR-011–015 room discovery/start gating         | room registry, match scheduler, browser waiting shell  | room/integration tests; physical create/wait/find/join                      | Playable subset Verified          |
| FR-018, FR-020–024 match lifecycle             | authoritative round/match state and rematch/leave flow | lifecycle/combat tests; physical two-round match/rematch/cleanup            | Playable subset Verified          |
| FR-025, FR-027–031 directional controls/combat | shared locomotion, input sampler, melee arc validation | unit/replica/network tests; physical direction/backward/combat run          | Light/heavy subset Verified       |
| FR-044–046 resources/HUD                       | server-owned Health/Guard plus fighting HUD            | block/Guard tests; physical blocked hit and resource agreement              | Health/Guard subset Verified      |
| FR-061–065 performance/readability             | fighting shell, Babylon paths, diagnostics             | 60 FPS both; 59.98/19.99 Hz; zero correction p95                            | Primitive physical slice Verified |
| FR-068–074 evidence/living docs                | MK-005 SpecKit/evidence package and machine record     | Mac Mini + physical Windows; seeded 104.74 ms/2% application-frame KO round | Phase evidence Verified           |

MK-005 does not mark complete the four-fighter/final-arena content, full seven-geometry vocabulary, gamepad, Energy/special/advanced-defense systems, deployed internet/Railway, or future team-mode requirements. Slice-level tuning does not resolve an Open Question without an Owner decision.

## MK-006C implementation extension

| Product requirement area                                | Implementation reference                                                                                | Evidence                                                                                                   | Result                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| FR-016–019 selection/start/reconnect/rematch            | protocol v3, room registry, character-select reducer/UI                                                 | server/contract/integration tests; physical select/reconnect/rematch/return                                | Original local roster subset Verified                      |
| FR-023, FR-025, FR-027–031 state/facing/controls/combat | relative-only Pointer Lock camera, shared camera-yaw movement, bounded server attack turn               | deterministic camera/input/core/replica tests; Owner control acceptance; physical axis/backward/combat run | Desktop control subset Verified                            |
| FR-043, FR-061–065 camera/readability/performance       | data-driven camera/shake, four instance-local presentations, fighting shell                             | Mac WebGPU + physical Windows WebGL2; 60 final FPS; max 478.3 ms sub-30                                    | Local physical slice Verified                              |
| FR-051, FR-053–054 fighter/IP/replaceability            | four original definitions over one project-owned source; strict provenance and protected-content guards | roster/provenance/module tests; four previews/two palettes/mirror/fallback                                 | Original local MVP Verified; first-family roster unchanged |
| FR-068–074 validation/evidence/living docs              | Full SpecKit 007, evidence schema/record, local asset verifier, GDD/architecture/ADR/log/traceability   | all repository gates plus 42 matching physical events and exact local checksums                            | Phase evidence Verified pending Owner visual review        |

MK-006C does not complete gamepad/remapping, full attack/defense vocabulary, Energy/specials, final unique character assets/kits/balance, production arena, public deployment, Railway/Cloudflare, or future team modes. Its original local identities are implementation evidence and do not silently supersede OD-009.

## MK-006D implementation extension

| Product requirement area                          | Implementation reference                                                                  | Evidence                                                                                   | Result                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| FR-008, FR-057–060 arena/readability              | strict Broken Meridian manifest; procedural non-colliding arena/environment/fallback      | arena definition/builder/contracts; bounds and budget validation; direct visual gate       | Verified; early arena-art baseline accepted                  |
| FR-025, FR-043–046 authority/feedback             | event/phase identity mapper; bounded VFX/audio fan-out; unchanged server-owned outcomes   | mapper/presentation/replica tests; cross-client event/resource/result evidence             | Verified                                                     |
| FR-061–065 presentation/performance/accessibility | polished HUD/readiness/result/settings; camera shake and audio buses; frame telemetry     | type/unit/contract/build gates; physical FPS/audio/mouse/animation Owner review             | Verified; visual/animation polish carry-over                 |
| FR-051, FR-053–054 content/provenance             | project-authored procedural arena and deterministic PCM recipes; provenance/checksums     | strict asset validator; 15 cues / 343,540 decoded bytes / 0 new Git binary bytes           | Verified                                                    |
| FR-068–074 evidence/living docs                   | MK-006D SpecKit, ADR-0009, schema/runner, local primary/backup policy and review protocol | Mac Mini host smoke, physical MacBook/Windows, and explicit Owner acceptance                | Verified                                                     |

MK-006D does not resolve OQ-011's larger footprint/verticality, OQ-015 remote asset transport, gamepad/remapping, Energy/special/advanced defense, four unique heavy fighter sources, public Railway/Cloudflare deployment, or future team modes. Models/silhouettes, locomotion/attack/hit animations, arena art, and a genuinely musical light original loop remain explicit non-blocking carry-over after Owner acceptance.
