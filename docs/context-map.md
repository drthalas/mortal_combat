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

## Реализованные зоны primitive slice

В MK-004 созданы только минимальные runtime-зоны primitive two-client slice:

- Web/UI/scene/input/replica: `apps/web/`
- Authoritative HTTP/WSS/session/lobby/match: `apps/game-server/`
- Engine-independent simulation: `packages/game-core/`
- Wire schemas/codecs: `packages/protocol/`
- Runtime/network/arena tuning data без fighter content: `packages/game-config/`
- Observability/evidence types: `packages/observability/`
- Contract/integration/e2e/network/performance evidence: `tests/`

Combat, fighter/arena content, persistence и Railway deployment по-прежнему не реализованы. Наличие этих путей не означает deployed architecture.
