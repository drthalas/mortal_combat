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

## Будущие зоны приложения

До отдельной фазы Technical Architecture + MVP Plan эти разделы остаются TBD:

- UI-файлы: TBD
- Routing/navigation-файлы: TBD
- Data/API-файлы: TBD
- Styling-файлы: TBD
- Test-файлы: TBD
- Build/config-файлы: TBD

## Монорепозиторий

Если репозиторий станет монорепозиторием, явно указать зоны вроде `frontend`, `backend`, `admin`, `mobile` и правила поиска контекста для каждой зоны.

Обновлять этот файл, когда фактическая структура проекта становится понятнее.
