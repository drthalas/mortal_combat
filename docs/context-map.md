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

## Реализованные зоны MK-004/MK-005

MK-004 создал минимальные runtime-зоны primitive two-client slice; MK-005 развивает те же границы без смены стека:

- Web/fighting UI/scene/input/replica: `apps/web/`
- Authoritative HTTP/WSS/session/lobby/match/combat: `apps/game-server/`
- Engine-independent locomotion/combat geometry: `packages/game-core/`
- Versioned wire schemas/codecs: `packages/protocol/`
- Runtime/network/arena/basic-combat tuning data без fighter content: `packages/game-config/`
- Observability/evidence types: `packages/observability/`
- Contract/integration/e2e/network/performance evidence: `tests/`

Реализован только минимальный light/heavy/block 1×1 loop. Fighter kits/models, special moves, Energy, combos, final arena/content, persistence и Railway deployment по-прежнему не реализованы. Наличие runtime-путей не означает deployed architecture.
