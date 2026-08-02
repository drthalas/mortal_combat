# Traceability: ALE-344 / MK-006C

**Source**: ALE-344 Description plus Owner comments through the 2026-08-02 `Accepted with test-environment rule` verdict.

**Implementation identity**: branch `agent/mk-006c-camera-roster`, base `5f19023a42cdcd71dbcd4cd509af2cacf57cbf6b`, protocol `3`, config `mk006c-v2`, roster `mk006c-roster-v1`.

## Functional requirements

| Requirement   | Implementation                                                                                                                           | Verification / evidence                                                                       | Result                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------- |
| FR-001–FR-003 | exact-canvas Pointer Lock reducer/adapter, relative-only document mousemove, start/continue overlay, non-releasing environment telemetry | tests; instrumented Mac Mini + physical Windows four-axis run; Owner environment verdict      | Verified with accepted environment caveat |
| FR-004–FR-007 | bounded camera config/controller, sensitivity slider/default `0.85`, disableable shake, obstruction-distance resolver                    | config/camera/scene tests; physical settings/shake/fallback scenario                          | Verified                                  |
| FR-008–FR-010 | current horizontal-yaw W/S/A/D basis and independent desired facing                                                                      | exact 0°/90°/180°/270° cardinal/diagonal tests; physical backward/direction run               | Verified                                  |
| FR-011–FR-013 | protocol-v3 attack-facing intent, server startup cap, captured LMB/RMB/`E` mapper and cleanup                                            | core/protocol/server/input/replica tests; physical light/heavy/block/miss flow                | Verified                                  |
| FR-014–FR-017 | control UI/dev telemetry, unchanged prediction/reconciliation, mandatory regression and Owner gate                                       | full tests/build; Owner `Accepted / Frozen for controls gate`; correction p95 `0 m`           | Verified                                  |
| FR-018–FR-022 | authoritative-speed playback, semantic hysteresis/priority, stable one-shot identity, no runtime root motion                             | animation/replica regressions; physical/instrumented telemetry; Owner final visual acceptance | Verified                                  |
| FR-023–FR-029 | exact four original definitions, two palettes, bounded modules, shared source, explicit animation/fallback map                           | roster/provenance/module/asset contracts; all-four preview; Owner final visual acceptance     | Verified                                  |
| FR-030–FR-036 | four-card actual-GLB select, confirm-before-room, protocol/server lock, mirror markers, reconnect/rematch/return, safe fallback          | reducer/protocol/server/integration tests; physical distinct/mirror/reconnect/fallback rooms  | Verified                                  |
| FR-037–FR-042 | four bounded versioned profiles, server-owned movement/combat/resources/result, shared prediction facts                                  | config/core/server/replica/integration/network regressions; 42 matching physical events       | Verified                                  |
| FR-043–FR-048 | roster/provenance/local manifests, non-destructive primary/backup verifier, zero new heavy Git binary                                    | contract/symlink/path/checksum tests; persistent two-root verify; scope/binary/LFS audit      | Verified                                  |
| FR-049–FR-053 | full automated matrix, Mac Mini host/instrumented evidence, physical Windows evidence, and manual-test environment rule                  | final checks/schema; Owner-accepted Screen Sharing caveat; physical MacBook carry-over        | Verified with accepted environment caveat |
| FR-054        | Full SpecKit, GDD, living spec/traceability, architecture, ADR, context map and implementation log                                       | Markdown links/format/analyze and this inventory                                              | Verified                                  |
| FR-055        | stop at review; no publication/deployment/next phase                                                                                     | full diff/status/scope audit                                                                  | Verified                                  |

## Success criteria

| Criterion | Evidence                                                                                                             | Result                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| SC-001    | deterministic lifecycle, Mac instrumented and physical Windows four-axis evidence; Mac native verdict classification | PASS — Owner-accepted environment caveat; direct MacBook required next interactive phase |
| SC-002    | finite/bounded long-frame, high-delta, wrap, sensitivity and decay tests                                             | PASS                                                                                     |
| SC-003    | exact cardinal/diagonal matrix; Mac/Windows backward holds with zero reversal/jitter                                 | PASS                                                                                     |
| SC-004    | input mapper/lifecycle tests and physical light/heavy/block; zero stuck/duplicate gameplay command                   | PASS                                                                                     |
| SC-005    | server attack-start cap `12°`, valid-miss regressions, no target field/lookup                                        | PASS                                                                                     |
| SC-006    | reconciliation enabled; correction p95 `0 m`; zero backward reversal/tail jitter                                     | PASS                                                                                     |
| SC-007    | telemetry/tests show no root displacement or one-shot restart; Owner final aesthetic judgment                        | PASS — Accepted with test-environment rule                                               |
| SC-008    | exactly 4 fighters × 2 palettes, strict validation, invalid rejection without room mutation                          | PASS                                                                                     |
| SC-009    | original provenance/protected-content guards, distinct module/value/marker captures, Owner visual verdict            | PASS — Accepted with test-environment rule                                               |
| SC-010    | distinct and identical-palette pairings cover full match, result, rematch, reconnect, return with matching state     | PASS                                                                                     |
| SC-011    | profile schemas/bounds/server selection and client-trusted-value rejection regressions                               | PASS                                                                                     |
| SC-012    | one shared source load per scene cache; independent instances/state/disposal                                         | PASS                                                                                     |
| SC-013    | Mac Mini host/WebGPU and physical Windows WebGL2 end at 60 FPS; max sub-30 `478.3 ms`; environment classified        | PASS — Mac Screen Sharing is diagnostic, not native verdict                              |
| SC-014    | primary/backup `2/2`, exact checksum/provenance, zero unexpected heavy, zero new tracked heavy bytes                 | PASS                                                                                     |
| SC-015    | repository, asset, docs, security, scope, build and SpecKit gates                                                    | PASS — zero critical SpecKit issue; exact matrix in `test-report.md`                     |

## Changed-file inventory

Every path in the final working-tree diff is mapped below. Generated browser captures and `.playwright-cli` state are ignored and are not review files.

### Workflow and configuration

| File                                        | Requirement mapping                                                                 |
| ------------------------------------------- | ----------------------------------------------------------------------------------- |
| `.gitignore`                                | FR-047/FR-055 — local asset/browser evidence exclusion                              |
| `.specify/feature.json`                     | FR-054 — active Full SpecKit package                                                |
| `package.json`                              | FR-049 — format and roster/local validation commands; no dependency mutation        |
| `packages/game-config/src/index.ts`         | FR-004–FR-006, FR-037–FR-038 — camera/default sensitivity and four bounded profiles |
| `packages/game-config/tests/config.test.ts` | FR-004, FR-037–FR-038, SC-002/SC-011                                                |

### Browser implementation

| File                                                | Requirement mapping                                                                               |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `apps/web/src/app/App.tsx`                          | FR-001–FR-017, FR-030–FR-036, FR-050 — control/select/arena lifecycle integration                 |
| `apps/web/src/app/CharacterSelectView.tsx`          | FR-030–FR-036 — fighting-game cards, palettes, preview and confirmation                           |
| `apps/web/src/styles.css`                           | FR-014, FR-026/FR-028/FR-030 — lock/select/HUD/marker presentation                                |
| `apps/web/src/input/camera-controller.ts`           | FR-003–FR-007, SC-002 — pure yaw/pitch/obstruction controller                                     |
| `apps/web/src/input/combat-input.ts`                | FR-012–FR-013, SC-004 — captured combat mapping                                                   |
| `apps/web/src/input/movement-input.ts`              | FR-008–FR-010/FR-015, SC-003/SC-006 — horizontal-yaw sampler                                      |
| `apps/web/src/input/pointer-lock.ts`                | FR-001–FR-003/FR-013, SC-001/SC-004 — lifecycle and capture-click gate                            |
| `apps/web/src/input/pointer-lock-telemetry.ts`      | FR-014 — development-only lock/axis/exit telemetry                                                |
| `apps/web/src/game/character-preview-scene.ts`      | FR-030/FR-036, SC-012 — reusable preview/fallback scene                                           |
| `apps/web/src/game/character-select.ts`             | FR-030–FR-036 — pure select reducer and latest-request gate                                       |
| `apps/web/src/game/fighter-animation-controller.ts` | FR-018–FR-022, SC-007 — velocity playback and stable semantics                                    |
| `apps/web/src/game/fighter-asset-loader.ts`         | FR-027–FR-029/FR-036, SC-012 — instance-local palette mapping                                     |
| `apps/web/src/game/fighter-silhouette.ts`           | FR-023–FR-029, SC-009 — bounded original modules/markers                                          |
| `apps/web/src/game/primitive-scene.ts`              | FR-004–FR-011/FR-018–FR-022/FR-026–FR-029 — camera, roster instances and presentation integration |
| `apps/web/src/game/roster-definition.ts`            | FR-023–FR-029/FR-036–FR-038 — strict runtime roster resolver                                      |
| `apps/web/src/net/network-client.ts`                | FR-032–FR-035/FR-040 — selection-bearing intent transport                                         |
| `apps/web/src/net/replica/client-replica.ts`        | FR-010/FR-015/FR-032–FR-042 — selected profile prediction/replay/state                            |

### Browser tests

| File                                                  | Requirement mapping                               |
| ----------------------------------------------------- | ------------------------------------------------- |
| `apps/web/tests/camera-controller.test.ts`            | FR-004–FR-007, SC-002                             |
| `apps/web/tests/character-select.test.ts`             | FR-030–FR-036, SC-008/SC-010                      |
| `apps/web/tests/combat-input.test.ts`                 | FR-012–FR-013, SC-004                             |
| `apps/web/tests/fighter-animation-controller.test.ts` | FR-018–FR-022, SC-007                             |
| `apps/web/tests/fighter-silhouette.test.ts`           | FR-026–FR-029, SC-009/SC-012                      |
| `apps/web/tests/movement-input.test.ts`               | FR-008–FR-010/FR-015, SC-003/SC-006               |
| `apps/web/tests/network-client.test.ts`               | FR-032/FR-040                                     |
| `apps/web/tests/pointer-lock.test.ts`                 | FR-001–FR-003/FR-013–FR-014, SC-001/SC-004        |
| `apps/web/tests/replica.test.ts`                      | FR-011/FR-015/FR-032–FR-042, SC-005/SC-006/SC-011 |
| `apps/web/tests/roster-definition.test.ts`            | FR-023–FR-029/FR-036–FR-038, SC-008/SC-009/SC-011 |

### Protocol, shared core, and authority

| File                                            | Requirement mapping                                                         |
| ----------------------------------------------- | --------------------------------------------------------------------------- |
| `packages/protocol/src/index.ts`                | FR-011/FR-032/FR-040, SC-005/SC-008 — protocol v3 intent/selection contract |
| `packages/protocol/tests/protocol.test.ts`      | FR-011/FR-032/FR-036/FR-040                                                 |
| `packages/game-core/src/index.ts`               | FR-011, SC-005 — bounded attack-facing target math                          |
| `packages/game-core/tests/combat.test.ts`       | FR-011/FR-039, SC-005                                                       |
| `apps/game-server/src/server.ts`                | FR-032–FR-036/FR-039–FR-042 — validated selection transport/slice config    |
| `apps/game-server/src/lobby/room-registry.ts`   | FR-032–FR-039 — atomic selection/profile/resource state                     |
| `apps/game-server/src/match/match-scheduler.ts` | FR-037–FR-042 — selected movement profile at 60 Hz                          |
| `apps/game-server/src/match/combat-system.ts`   | FR-011/FR-037–FR-042 — selected attacks and server outcomes                 |
| `apps/game-server/tests/room.test.ts`           | FR-031–FR-036, SC-008/SC-010                                                |
| `apps/game-server/tests/match.test.ts`          | FR-034/FR-037–FR-042, SC-010/SC-011                                         |
| `apps/game-server/tests/combat.test.ts`         | FR-011/FR-037–FR-042, SC-005/SC-011                                         |

### Assets and local storage

| File                                                 | Requirement mapping                                                                            |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `apps/web/public/assets/roster/mk006c-roster.json`   | FR-023–FR-029/FR-037/FR-043, SC-008/SC-009/SC-012                                              |
| `assets/roster/mk006c-provenance.json`               | FR-023/FR-024/FR-043/FR-048, SC-009/SC-014                                                     |
| `assets/roster/mk006c-local-assets.json`             | FR-043–FR-048, SC-014                                                                          |
| `assets/fighters/prototype-vanguard/provenance.json` | FR-048/FR-049 — checksum-only refresh for the shared physical evidence runner dependency       |
| `assets/fighters/kestrel-vale/provenance.json`       | FR-048/FR-049 — checksum-only refresh for changed loader/animation/scene/evidence dependencies |
| `tools/assets/verify-local-roster-assets.mjs`        | FR-044–FR-046, SC-014 — safe verify/sync/backup                                                |
| `tests/contract/roster-assets.test.ts`               | FR-043–FR-048, SC-009/SC-012/SC-014                                                            |

### Integration, network, evidence, and scope tests

| File                                        | Requirement mapping                                                                      |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `tests/integration/two-client-room.test.ts` | FR-031–FR-036/FR-042, SC-008/SC-010                                                      |
| `tests/integration/combat-match.test.ts`    | FR-037–FR-042, SC-005/SC-010/SC-011                                                      |
| `tests/integration/reconnect.test.ts`       | FR-034/FR-042, SC-010                                                                    |
| `tests/network/replication.test.ts`         | FR-032/FR-040/FR-042, SC-010/SC-011                                                      |
| `tests/network/impaired-combat.test.ts`     | FR-039–FR-042, SC-006/SC-010                                                             |
| `packages/observability/src/evidence.ts`    | FR-050–FR-053 — typed control/roster/storage evidence                                    |
| `tests/evidence/evidence.schema.json`       | FR-049–FR-053, SC-013–SC-015 — strict MK-006C record contract                            |
| `tests/evidence/mk006c-2026-08-01.json`     | FR-050–FR-053, SC-001/SC-003–SC-014 — safe environment-classified two-client evidence    |
| `tests/evidence/run-two-client.cjs`         | FR-049–FR-053 — instrumented Mac Mini / physical Windows scenario harness                |
| `tests/contract/documentation.test.ts`      | FR-049/FR-052/FR-054, SC-015 — JSON/links/evidence safety                                |
| `tests/contract/package-boundaries.test.ts` | FR-047/FR-049/FR-055, SC-014/SC-015 — dependency/binary/deployment/protected/scope guard |

### Full SpecKit and living documentation

| File                                                              | Requirement mapping                                              |
| ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| `specs/007-camera-roster-mvp/spec.md`                             | FR-054 — specify/clarify and frozen requirements                 |
| `specs/007-camera-roster-mvp/plan.md`                             | FR-054 — implementation plan                                     |
| `specs/007-camera-roster-mvp/tasks.md`                            | FR-054 — dependency-ordered tasks and external gates             |
| `specs/007-camera-roster-mvp/research.md`                         | FR-054 — control/roster/storage decisions                        |
| `specs/007-camera-roster-mvp/data-model.md`                       | FR-032–FR-048/FR-054 — entities and validation                   |
| `specs/007-camera-roster-mvp/contracts/camera-roster-protocol.md` | FR-011/FR-032/FR-040/FR-054 — wire/authority contract            |
| `specs/007-camera-roster-mvp/checklists/requirements.md`          | FR-054/FR-055 — requirements quality gate                        |
| `specs/007-camera-roster-mvp/camera-controls.md`                  | FR-001–FR-017/FR-054                                             |
| `specs/007-camera-roster-mvp/input-map.md`                        | FR-008–FR-014/FR-054                                             |
| `specs/007-camera-roster-mvp/locomotion-tuning.md`                | FR-018–FR-022/FR-037–FR-038/FR-054                               |
| `specs/007-camera-roster-mvp/roster-design.md`                    | FR-023–FR-029/FR-037–FR-041/FR-054                               |
| `specs/007-camera-roster-mvp/character-select.md`                 | FR-030–FR-036/FR-054                                             |
| `specs/007-camera-roster-mvp/local-asset-storage.md`              | FR-043–FR-048/FR-054                                             |
| `specs/007-camera-roster-mvp/quickstart.md`                       | FR-049–FR-055                                                    |
| `specs/007-camera-roster-mvp/test-report.md`                      | FR-049–FR-055, SC-001–SC-015                                     |
| `specs/007-camera-roster-mvp/known-limitations.md`                | FR-050/FR-052/FR-055                                             |
| `specs/007-camera-roster-mvp/traceability.md`                     | FR-054 — this complete mapping                                   |
| `docs/game-design-document.md`                                    | FR-054 — implemented control/roster product behavior             |
| `specs/001-product-vision-gdd/spec.md`                            | FR-054 — living product-spec extension                           |
| `specs/001-product-vision-gdd/traceability.md`                    | FR-054 — living requirement/evidence extension                   |
| `specs/001-product-vision-gdd/open-questions.md`                  | FR-044–FR-048/FR-054 — next unique-asset transport decision      |
| `docs/architecture.md`                                            | FR-054 — actual protocol/config/client/server/storage boundaries |
| `docs/decisions/ADR-0008-camera-roster-local-assets.md`           | FR-054 — durable camera/roster/storage decision                  |
| `docs/decisions/README.md`                                        | FR-054 — ADR registry                                            |
| `docs/context-map.md`                                             | FR-054 — navigation                                              |
| `docs/development-workflow.md`                                    | FR-051/FR-054 — permanent physical manual-test environment rule  |
| `docs/implementation-log.md`                                      | FR-054 — milestone/evidence/scope record                         |

## External gates

- Owner qualitative visual/animation review (T075) is accepted with the documented Screen Sharing environment caveat.
- Owner explicitly accepted/froze the functional diff and authorized T084–T089; only required evidence/workflow documentation changed before publication.
- Publication results are recorded operationally in ALE-344. Deployment and next-phase work remain outside this issue.
