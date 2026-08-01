# Implementation Log

Этот журнал фиксирует только значимые изменения проекта.

Мелкие правки текста, стилей и локальные багфиксы не нужно логировать, если они не влияют на архитектуру, workflow, продуктовое поведение или важные соглашения.

## 2026-07-31 — Инициализирован project workflow

### Итог

Инициализирован workflow репозитория для ИИ-агент + GitHub SpecKit.

### Изменённые файлы

- `AGENTS.md`
- `README.md`
- `docs/...`
- `specs/README.md`
- файлы SpecKit, если они были инициализированы в этой задаче

### Проверки

TBD

### Дальнейшие шаги

- Определить видение продукта.
- Выбрать технологический стек через ADR.
- Создать спецификацию MVP.

## 2026-07-31 — Подготовлены Product Vision, GDD и living specification

### Итог

По ALE-336 подготовлен согласуемый продуктовый пакет для браузерной 3D arena fighting game: Product Vision, полный GDD, живая спецификация, Open Questions, traceability и документационные артефакты Full SpecKit `specify → clarify → plan → tasks`.

### Принятые границы

- Технический MVP: network-first browser 1×1, 4 бойца, 1 арена, open-room browser, Health/Guard/Energy, keyboard/mouse и gamepad.
- 2×2 и 3×3 остаются последующими фазами.
- Hard lock-on не является базовой механикой.
- Final tech stack, product code, deployment и `implement` не входят в MK-002.

### Изменённые файлы

- `docs/project-vision.md`
- `docs/game-design-document.md`
- `docs/README.md`
- `docs/context-map.md`
- `docs/implementation-log.md`
- `.specify/feature.json`
- `specs/001-product-vision-gdd/...`

### Проверки

- Spec quality checklist: 16/16.
- Requirement IDs: 80 уникальных `FR-*`.
- Task format: 48/48 задач.
- Traceability, links, placeholders, scope и `git diff --check`: см. финальный отчёт ALE-336.

### Не выполнялось

- Продуктовый код и scaffolding.
- Выбор окончательного стека и архитектуры.
- Railway deployment и CI/CD.
- `$speckit-implement`.
- Commit и push продуктового кода или реализации; публикация отдельной документационной review-ветки выполняется по последующему явному указанию Owner.

### Дальнейшие шаги

- Owner review и решения по P0 Open Questions.
- Отдельная фаза Technical Architecture + MVP Plan после принятия продуктового пакета.

## 2026-07-31 — Подготовлены Technical Architecture и MVP Plan

### Итог

По ALE-337 выполнен Full SpecKit `specify → clarify → plan → tasks`. Синхронизированы living spec/GDD/Open Questions/traceability, выбраны Babylon.js, authoritative server с prediction/reconciliation/interpolation и двухсервисная Railway topology без Redis/PostgreSQL для первого technical MVP.

### Принятые архитектурные границы

- Browser client: strict TypeScript, Babylon.js, WebGPU preferred / WebGL2 fallback; React/DOM вне scene loop.
- Network: WSS, server fixed 60 Hz, snapshots 20 Hz, local movement prediction, authoritative hits/resources/results.
- Railway: web service + single-replica always-on game server; lobby co-located; ephemeral guest/room/match state.
- MVP sequence: foundation → primitive physical two-client slice → combat vertical slice → four fighters/one arena → Railway evidence.
- 2×2/3×3, accounts, persistence, full rollback, deployment and product implementation remain outside MK-003.

### Документационные артефакты

- `docs/architecture.md`
- `docs/decisions/ADR-0002-browser-runtime-babylonjs.md`
- `docs/decisions/ADR-0003-authoritative-network-model.md`
- `docs/decisions/ADR-0004-railway-mvp-topology.md`
- `specs/002-technical-architecture/...`
- синхронизированные `docs/game-design-document.md`, `docs/project-vision.md` и `specs/001-product-vision-gdd/...`

### Проверки

- Spec quality checklist: 16/16.
- Technical requirements: 30 unique `TR-*`.
- Future task backlog: 62 unchecked tasks.
- Cross-artifact, links, IDs, scope and whitespace checks: see final ALE-337 report.

### Не выполнялось

- Product code, scaffold, dependency installation or technical spike.
- Railway configuration/deployment.
- `$speckit-implement`.
- Commit, push or merge.

### Дальнейшие шаги

- Owner review of ADR-0002…0004 and TOQ-001…003.
- Separate authorization before the future implementation tasks or Railway mutation.

## 2026-07-31 — Реализован primitive two-client network slice

### Итог

По ALE-338 / MK-004 создан отдельный `pnpm` workspace и реализован минимальный browser/server slice: guest entry, public two-seat room, primitive Babylon scene, camera-relative movement, authoritative Node server, prediction/reconciliation/interpolation, reconnect/resync, diagnostics, automated tests и physical Mac Mini + Windows laptop evidence.

### Значимые решения реализации

- Node.js 24 Active LTS, pnpm 11.9.0 и strict TypeScript 6.0.3 закреплены exact версиями.
- WebGPU загружается лениво и имеет WebGL2 fallback; React/DOM остаётся вне scene loop.
- Server simulation: 60 Hz; snapshots: 20 Hz; remote interpolation: 100 ms.
- Input admission: token bucket 60/s, capacity 90; очередь bounded и coalesces до latest legal command per tick.
- Reconnect claim является one-use, process-local, hash-indexed, вращается при resume и не попадает в evidence/logs.
- Development StrictMode отключён, поскольку двойной async mount создавал конфликтующие Babylon WebGPU devices на одном canvas.

### Проверки и evidence

- Vitest: 12 test files, 27 tests passed.
- Lint, strict typecheck, builds и scoped format check прошли.
- Physical evidence: Mac Mini Chrome/WebGPU + Windows 10 LTSC Edge/WebGL2, 121.226 s, 60 FPS на обоих клиентах, 59.83/19.94 Hz server rates, reconnect и cleanup passed.
- Correction p95: 0.10 m Mac / 0.00 m Windows; controlled 100 ms/2% shaping не выполнялся из-за отсутствия безопасного воспроизводимого пути.
- Полный отчёт: `specs/003-primitive-network-slice/test-report.md`.

### Не реализовано

- Combat, attacks/hits/damage/resources, fighter selection/models, final arena/assets, rounds/results/rematch.
- Accounts, persistence, team modes, Railway configuration и deployment.
- Publication cycle — до `Accepted / Frozen` от Review ChatGPT.

### Дальнейшие шаги

- Review ChatGPT проверяет diff и physical evidence.
- Только после acceptance: один scoped commit, push, PR/checks/review, merge и main sync.
