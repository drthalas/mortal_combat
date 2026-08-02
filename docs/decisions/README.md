# Architecture Decision Records

ADR используются для фиксации важных решений.

## Формат ADR

- Статус
- Контекст
- Решение
- Последствия
- Рассмотренные альтернативы

## Когда создавать ADR

- выбор технологического стека;
- выбор базы данных;
- архитектурный подход;
- подход к деплою;
- авторизация/аутентификация;
- подключение крупной библиотеки или фреймворка;
- изменение проектного workflow.

## Реестр

- `ADR-0001-ai-agent-speckit-workflow.md` — принят: workflow ИИ-агент + SpecKit.
- `ADR-0002-browser-runtime-babylonjs.md` — accepted/frozen: Babylon.js.
- `ADR-0003-authoritative-network-model.md` — accepted/frozen: authoritative server, prediction/reconciliation/interpolation.
- `ADR-0004-railway-mvp-topology.md` — accepted/frozen: web + single-replica game service, ephemeral state.
- `ADR-0005-shared-locomotion-authoritative-combat.md` — proposed for review: stable camera-relative sampling, shared full locomotion state and authoritative combat events.
- `ADR-0006-versioned-blender-fighter-pipeline.md` — proposed for review: bounded portable Blender scripts, manifest/cache integration and checksum-pinned cross-platform asset evidence.
- `ADR-0007-first-roster-fighter-presentation-pipeline.md` — proposed for review: original Kestrel Vale source, one-GLB mirror variants and presentation-only combat feedback.
- `ADR-0008-camera-roster-local-assets.md` — proposed for review: relative-only Pointer Lock camera intent, four-definition authoritative local roster and checksummed primary/backup asset workspace.
