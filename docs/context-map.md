# Карта контекста

Этот файл помогает ИИ-агент находить нужный контекст без загрузки всего репозитория.

## Постоянные инструкции

- `AGENTS.md`

## SpecKit / skills/инструкции агента

- `.agents/skills`
- `.specify`

## Продуктовый и архитектурный контекст

- `docs/project-vision.md`
- `docs/game-design-document.md`
- `docs/architecture.md`
- `docs/decisions/`

## Workflow разработки

- `docs/development-workflow.md`
- `docs/implementation-log.md`

## Спецификации фич

- `specs/`

### Активная продуктовая спецификация

- `specs/001-product-vision-gdd/spec.md` — живые продуктовые требования
- `specs/001-product-vision-gdd/open-questions.md` — очередь решений Owner
- `specs/001-product-vision-gdd/traceability.md` — решения Owner → требования → GDD
- `specs/001-product-vision-gdd/plan.md` — план развития документации, не реализации игры
- `specs/001-product-vision-gdd/tasks.md` — задачи документирования и верификации
- `specs/001-product-vision-gdd/quickstart.md` — проверки документационного пакета

### Активная техническая спецификация

- `specs/002-technical-architecture/spec.md` — требования MK-003 и scope
- `specs/002-technical-architecture/plan.md` — Technical Architecture
- `specs/002-technical-architecture/research.md` — первичные источники и выборы
- `specs/002-technical-architecture/contracts/` — runtime boundaries и wire protocol
- `specs/002-technical-architecture/data-model.md` — данные и state machines
- `specs/002-technical-architecture/performance-budget.md` — измеримые бюджеты
- `specs/002-technical-architecture/test-matrix.md` — проверки и evidence
- `specs/002-technical-architecture/roadmap.md` — фазовый MVP-план
- `specs/002-technical-architecture/tasks.md` — future implementation backlog
- `specs/002-technical-architecture/traceability.md` — `Owner → FR → TR → ADR → task → EV`

### Активная спецификация primitive network slice

- `specs/003-primitive-network-slice/spec.md` — scope и acceptance MK-004
- `specs/003-primitive-network-slice/plan.md` — реализованный runtime/network plan
- `specs/003-primitive-network-slice/tasks.md` — implementation и publication gates
- `specs/003-primitive-network-slice/traceability.md` — требования → код → evidence
- `specs/003-primitive-network-slice/test-report.md` — automated и physical two-client evidence
- `tests/evidence/` — безопасная machine-readable evidence schema/record/harness

### Активная спецификация playable combat slice

- `specs/004-playable-combat/spec.md` — controls, waiting flow, combat и acceptance MK-005
- `specs/004-playable-combat/plan.md` — реализованный technical plan
- `specs/004-playable-combat/tasks.md` — implementation, review и publication gates
- `specs/004-playable-combat/controls-tuning.md` — root cause и подтверждённые tuning values
- `specs/004-playable-combat/network-evidence.md` — physical и controlled-impairment evidence
- `specs/004-playable-combat/test-report.md` — automated/physical итог фазы
- `specs/004-playable-combat/traceability.md` — требования → код → evidence
- `specs/004-playable-combat/known-limitations.md` — явные ограничения вертикального slice

### Активная спецификация original test-fighter art pipeline

- `specs/005-test-fighter-pipeline/spec.md` — scope и acceptance MK-006A
- `specs/005-test-fighter-pipeline/visual-direction.md` — оригинальное visual direction без protected asset
- `specs/005-test-fighter-pipeline/research.md` — сравнение source/workflow и безопасный выбор
- `specs/005-test-fighter-pipeline/asset-pipeline.md` — versioned Blender → GLB workflow
- `specs/005-test-fighter-pipeline/budgets.md` — frozen caps и final actuals
- `specs/005-test-fighter-pipeline/provenance.md` — права, происхождение и redistribution policy
- `specs/005-test-fighter-pipeline/contracts/fighter-asset.md` — manifest/GLB/cache/animation/fallback contract
- `specs/005-test-fighter-pipeline/tasks.md` — implementation и post-acceptance publication gates
- `specs/005-test-fighter-pipeline/test-report.md` — Blender/runtime/cross-platform итог
- `specs/005-test-fighter-pipeline/traceability.md` — требования → код/asset → evidence
- `specs/005-test-fighter-pipeline/known-limitations.md` — measured limitations
- `assets/fighters/prototype-vanguard/` — original source, textures, renders, provenance и evidence
- `apps/web/public/assets/fighters/prototype-vanguard/` — runtime manifest и GLB
- `tools/blender/`, `tools/assets/` — bounded build и independent validation
- `tests/evidence/mk006a-2026-08-01.json` — safe Mac/WebGPU + Windows/WebGL2 evidence

### Активная спецификация first roster-quality fighter

- `specs/006-roster-quality-fighter/spec.md` — scope и acceptance MK-006B
- `specs/006-roster-quality-fighter/fighter-concept.md` — original Kestrel Vale identity/silhouette
- `specs/006-roster-quality-fighter/modeling-and-materials.md` — measured model/material/rig/LOD facts
- `specs/006-roster-quality-fighter/animation-map.md` — frozen 17-state presentation map
- `specs/006-roster-quality-fighter/budgets.md` — final runtime/binary/LFS/LOD accounting
- `specs/006-roster-quality-fighter/provenance.md` — rights chain and 35-entry coverage result
- `specs/006-roster-quality-fighter/contracts/roster-fighter-contract.md` — manifest/runtime/authority contract
- `specs/006-roster-quality-fighter/tasks.md` — implementation and review stop gates
- `specs/006-roster-quality-fighter/test-report.md` — Blender/runtime/physical-platform result
- `specs/006-roster-quality-fighter/traceability.md` — ALE-342 requirements → diff → checks/evidence
- `specs/006-roster-quality-fighter/known-limitations.md` — measured limitations/deferred scope
- `assets/fighters/kestrel-vale/` — original source, textures, review renders, provenance and evidence
- `apps/web/public/assets/fighters/kestrel-vale/` — exact runtime GLB and manifest
- `tests/evidence/mk006b-2026-08-01.json` — safe physical Mac/WebGPU + Windows/WebGL2 evidence

### Активная спецификация camera/control и local roster MVP

- `specs/007-camera-roster-mvp/spec.md` — ALE-344 requirements и Owner control-gate clarifications
- `specs/007-camera-roster-mvp/camera-controls.md` — Pointer Lock/WASD root cause, remediation и physical acceptance matrix
- `specs/007-camera-roster-mvp/input-map.md` — Minecraft-style start/continue UX и desktop mappings
- `specs/007-camera-roster-mvp/plan.md` — controls-first technical plan и принятые authority/storage границы
- `specs/007-camera-roster-mvp/tasks.md` — выполненная implementation matrix, Owner acceptance и publication operations
- `specs/007-camera-roster-mvp/roster-design.md` — четыре original local identities и bounded profile baseline
- `specs/007-camera-roster-mvp/character-select.md` — confirm/create/find/join/mirror/reconnect/rematch lifecycle
- `specs/007-camera-roster-mvp/local-asset-storage.md` — checksummed primary/backup policy без cloud transport
- `specs/007-camera-roster-mvp/test-report.md` — final environment-classified Mac/WebGPU + physical Windows/WebGL2 evidence, acceptance и checks
- `tests/evidence/mk006c-2026-08-01.json` — safe structured two-client record; manual-environment caveat lives in the report
- `specs/007-camera-roster-mvp/traceability.md` — ALE-344 FR/SC/files → implementation/evidence status
- `specs/007-camera-roster-mvp/known-limitations.md` — shared-source, Screen Sharing/CDP, warm-up и deferred-scope limitations

## Реализованные зоны MK-004/MK-005/MK-006A/MK-006B/MK-006C

MK-004 создал минимальные runtime-зоны primitive two-client slice; MK-005 развивает те же границы без смены стека:

- Web/fighting UI/scene/input/replica: `apps/web/`
- Authoritative HTTP/WSS/session/lobby/match/combat: `apps/game-server/`
- Engine-independent locomotion/combat geometry: `packages/game-core/`
- Versioned wire schemas/codecs: `packages/protocol/`
- Runtime/network/arena/basic-combat tuning data без fighter content: `packages/game-config/`
- Observability/evidence types: `packages/observability/`
- Contract/integration/e2e/network/performance evidence: `tests/`
- Original technical-art source/provenance/renders: `assets/fighters/prototype-vanguard/`
- First roster-quality source/provenance/renders/evidence: `assets/fighters/kestrel-vale/`
- Presentation-only fighter manifest/cache/animation/fallback: `apps/web/src/game/`

Реализованы минимальный light/heavy/block 1×1 loop, оригинальный replaceable test-fighter pipeline, один roster-quality fighter proof и MK-006C local roster/select slice. MK-006C включает принятый exact-canvas Pointer Lock, relative-only mouse look, camera-relative W/S/A/D, captured combat mapping, bounded server attack-facing intent, velocity-driven animation remediation, четыре original definitions (Aster Rime, Kestrel Vale, Orun Coil, Sena Gale), две palettes, mirror markers, pre-room selection, bounded authoritative profiles и local primary/backup asset verifier.

Четыре unique production source models, canonical first-family Railway content mapping/kits, special moves, Energy, combos, production arena/content, full VFX/audio, remote asset transport, persistence и Railway deployment по-прежнему не реализованы. Наличие runtime-путей не означает deployed architecture.
