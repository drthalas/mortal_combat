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

### Активная спецификация local MVP polish

- `specs/008-local-mvp-polish/spec.md` — ALE-347 scope, authority, physical evidence и stop gates
- `specs/008-local-mvp-polish/plan.md` — procedural arena/VFX/audio/UI/animation/evidence implementation plan
- `specs/008-local-mvp-polish/tasks.md` — dependency-ordered implementation и post-acceptance publication gates
- `specs/008-local-mvp-polish/arena-design.md` — Broken Meridian bounds, layers, lighting, fallback и budgets
- `specs/008-local-mvp-polish/vfx-map.md` — authoritative event/phase → bounded VFX identities
- `specs/008-local-mvp-polish/audio-map.md` — original synthesis recipes, buses, unlock и silence fallback
- `specs/008-local-mvp-polish/presentation-polish.md` — UI/settings/readiness/transition policy
- `specs/008-local-mvp-polish/local-asset-storage.md` — inherited primary/backup policy и zero-binary extension
- `specs/008-local-mvp-polish/contracts/local-mvp-presentation.md` — runtime manifest/identity/settings/evidence contract
- `specs/008-local-mvp-polish/test-report.md` — automated, LAN, direct physical and Owner verdict record
- `specs/008-local-mvp-polish/traceability.md` — ALE-347 requirements → implementation/checks/evidence
- `specs/008-local-mvp-polish/known-limitations.md` — explicit deferred scope and physical-verdict boundary
- `apps/web/public/assets/arena/`, `apps/web/public/assets/presentation/`, `apps/web/public/assets/audio/` — text-only runtime manifests
- `assets/arena/`, `assets/audio/`, `assets/local/mk006d-local-assets.json` — provenance and local-storage metadata
- `docs/decisions/ADR-0009-local-mvp-presentation-pipeline.md` — authority/content/storage decision

## Реализованные зоны MK-004/MK-005/MK-006A/MK-006B/MK-006C/MK-006D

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
- Original deterministic audio runtime: `apps/web/src/audio/`
- Local-MVP procedural arena/presentation manifests and validators: `apps/web/public/assets/{arena,presentation,audio}/`, `tools/assets/validate-mvp-assets.mjs`

Реализованы минимальный light/heavy/block 1×1 loop, оригинальный replaceable test-fighter pipeline, один roster-quality fighter proof, MK-006C local roster/select slice и MK-006D local-MVP presentation layer. MK-006D добавляет procedural Broken Meridian, lighting/environment/fallback, authoritative effect/audio identities, original deterministic PCM synthesis, UI/settings polish, bounded animation transitions, frame/asset telemetry и zero-binary provenance/storage gates без изменения server authority.

Четыре unique production source models и final kits, canonical first-family Railway mapping, special moves, Energy, combos, расширенная OQ-011 arena geometry/verticality, remote asset transport/recovery, persistence и Railway/Cloudflare deployment по-прежнему не реализованы. Наличие runtime-путей не означает deployed architecture. Direct physical MacBook/Windows Owner verdict для MK-006D пройден; модели/silhouettes, locomotion/attack/hit animations, arena art и полноценная лёгкая музыка остаются явным carry-over.
