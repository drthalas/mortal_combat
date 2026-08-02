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

## 2026-07-31 — Начат playable 1×1 combat slice

### Контекст

ALE-339 / MK-005 начат от merge-коммита MK-004 в отдельной ветке `agent/mk-005-playable-combat` через Full SpecKit `specify → clarify → plan → tasks → implement`.

### Обязательный первый gate

- Найти и устранить root cause резких поворотов, отсутствия плавного движения/поворота, неработающего backward movement и backward jitter из ручного теста Owner.
- Не скрывать дефект увеличением tolerance или отключением reconciliation.
- До combat сохранить единое deterministic locomotion-состояние для authority, prediction/replay и shortest-arc interpolation.

### Scope фазы

- Arena waiting flow с движением host до подключения соперника и синхронным `3 → 2 → 1 → FIGHT`.
- Original fighting-game UI shell на primitive сцене.
- Server-authoritative light/heavy/block, Health/Guard, KO/таймер, best-of-three, rematch/return.
- Mac Mini + physical Windows evidence и воспроизводимый 100 ms RTT / 2% application-frame impairment harness.

### Не входит

- Финальные модели/анимации roster, character-specific kits, special moves, Energy, combos, parry/breaker/throws/finishers.
- Финальная арена, accounts/database/team mode, Railway configuration, deployment, новый стек или несвязанный refactor.

### Реализованный результат

- Root cause camera/facing feedback устранён через стабильный camera-relative world basis на время активной комбинации клавиш и независимые move/facing intents.
- Authority и prediction используют общий full locomotion state: position, velocity, facing и angular velocity с data-driven acceleration/deceleration и shortest-turn.
- Второй физический root cause — buffered upstream burst Windows browser — устранён client backpressure на существующем лимите 30 pending inputs; server tolerance и reconciliation не ослаблялись.
- Host сразу входит в movable waiting arena; join запускает общий reset и `3 → 2 → 1 → FIGHT`.
- Реализованы server-authoritative light/heavy/block, Health/Guard, KO/timeout/tie replay, best-of-three, result, mutual rematch, lobby return и reconnect-safe event watermark.
- Fighting shell использует только original CSS/typography и primitive Babylon geometry.

### Physical и network evidence

- Mac Mini Chrome 150/WebGPU + physical Windows Edge 150/WebGL2: 60 FPS на обоих, server `59.982/19.994 Hz`, correction p95 `0.00 m`, rejected messages `0`.
- Два десятисекундных backward hold: `6.53 m` Mac и `6.00 m` Windows, без direction reversal и tail jitter.
- Полный матч: blocked light, 12 heavy hits, 2 KO rounds, 1 match result; 35 одинаковых unique events без order/payload/cross-client mismatch.
- Mutual rematch, reconnect `eventSequence 35 → 35`, lobby return и room cleanup прошли.
- Seeded application-frame impairment: `104.74 ms` observed RTT, configured `2%` eligible-frame loss; movement/block/hit/KO round/idempotence прошли. Это не raw OS packet shaping.

### Документация и gate

- Создан Full SpecKit/evidence пакет `specs/004-playable-combat`, ADR-0005 и safe machine record.
- Living spec, GDD, architecture, context map, MK-002/MK-003 traceability и Open Questions синхронизированы без изменения Owner-frozen full-product scope.
- Final repository gates и полный diff audit пройдены: formatting, lint, strict typecheck, 18 файлов / 61 тест, builds, audit/licenses, JSON/local links, scope/asset, secret/dependency/Railway/excluded-feature scans и `git diff --check`.
- Commit/push/PR/merge запрещены до отдельного Accepted / Frozen комментария Review ChatGPT по неизменённому diff.

## 2026-08-01 — Реализован original test-fighter art pipeline

### Итог

По ALE-340 / MK-006A выполнен Full SpecKit и доказан полный путь одного оригинального replaceable fighter: visual direction → source model → Blender cleanup → rig/skin → animations → embedded GLB → Babylon.js integration → Mac/WebGPU + Windows/WebGL2 evidence.

### Pipeline и asset

- Выбран безопасный versioned-script workflow: официальный portable Blender 4.5.12 LTS с проверенным SHA-256, read-only временным mount, factory startup, без MCP/add-ons/network/credentials.
- Создан оригинальный `prototype-vanguard`: 5,196 tris, 3,298 GLB vertices, 4 PBR material regions, 3 embedded 512 maps, 20-bone rig / 19 deform bones и 13 runtime semantics + validation action.
- Все gameplay clips in-place. Geometry, weights, accessors, paths, budgets, manifests, provenance и checksums проходят Blender и independent Node validation.
- GLB `811,400 B`; source `2,583,105 B`; весь retained binary package `7,123,182 B`. LFS не нужен и не используется.
- Clean Blender exports семантически стабильны, но BIN serialization не всегда bitwise-identical. Физически проверенный GLB закреплён checksum; новый binary checksum требует повторного platform evidence.

### Runtime и evidence

- Один same-origin manifest/container load кэшируется на сцену; два participant получают independent skeleton/animation/material/playback instances.
- Presentation controller отображает locomotion, turn, light/heavy, block, blocked hit, hit, KO/reset только из существующего authoritative state/events. Capsule остаётся safe loading/error fallback.
- Mac Mini Chrome 150/WebGPU и разрешённый Windows VM Edge 150/WebGL2 fallback увидели все 13 semantics и два экземпляра при одном GLB fetch/load; final FPS 60, minimum 46/39, время ниже 30 FPS — 0 ms.
- Full match дал 35 одинаковых ordered events, 2 KO, match result, rematch/reconnect/lobby cleanup без mismatch; forced GLB failure сохранил playable capsule.
- Physical Windows laptop был недоступен по сохранённому host/address, поэтому использован явно разрешённый Owner VM fallback.

### Scope и gate

- Добавлены Full SpecKit, ADR-0006, provenance manifest, asset budgets/binary policy, source/export/renders, runtime presentation integration, tests и safe evidence.
- Server/protocol/config, authoritative combat, dependency/lockfile, Railway/deployment, final roster/arena/VFX/audio и следующий content phase не менялись.
- Статус: `Ready for Review`. Commit/push/PR/merge остаются запрещены до отдельного `Accepted / Frozen` по неизменённому diff.

## 2026-08-01 — Реализован first roster-quality fighter proof

### Итог

По ALE-342 / MK-006B выполнен Full SpecKit и создан один original roster-quality fighter,
`kestrel-vale`, вместо технического mannequin. Фаза доказывает улучшенный model/material/rig/animation
pipeline и presentation-only интеграцию, не начинает остальных бойцов или production arena.

### Fighter, pipeline и budgets

- Отдельный bounded Blender 4.5.12 LTS workflow создаёт original open-face силуэт, 3×1024² PBR
  atlases, source `.blend`, 5 review sheets, validation report, provenance, manifest и embedded GLB.
- Итог: 17,768 tris, 10,654 GLB vertices, 4 materials/primitives, 39 bones / 38 deform,
  максимум 2 influences, zero topology/weight/root-drift finding и 17 runtime actions + validation.
- GLB `3,086,704 B`, source `6,706,722 B`, MK-006B binary diff `20,055,115 B`, cumulative fighter
  binary `27,178,297 B`; regular Git проходит phase cap, Git LFS недоступен и не подменяется.
- 35 provenance entries покрывают source/export/textures/renders/evidence/dependencies/tool; official,
  extracted, paid, credentialed и unknown-license content отсутствует.

### Runtime и authority

- Один exact GLB load/fetch создаёт две independent animation/material instances с amber/cyan value
  separation и solid-chevron/double-bars non-color markers.
- Presentation отображает 17 semantics, directional hit, victory/defeat, compact hit/block cues,
  ≤70 ms animation-only hit hold и non-stacking camera shake ≤0.08 m с доступным persistent off.
- Существующие protocol v2, server combat/config, damage/Guard/result authority и reconciliation не
  менялись; repeated snapshots подавляются без duplicate presentation cue.

### Physical evidence

- Обязательный тест выполнен на Mac Mini Chrome 150/WebGPU и физическом Windows 10 laptop Edge
  150/WebGL2; VM fallback не использовался.
- Оба клиента увидели все 17 semantics, 1 load/fetch и 2 instances; HUD завершил тест на 60 FPS.
  Windows warm-up ниже 30 FPS длился 583.7 ms, ниже hard gate 5,000 ms.
- Два 10-секундных backward hold прошли без reversal/jitter; 42 authoritative events, Guard break,
  2 KO, victory/defeat, rematch, reconnect и cleanup совпали без event/resource/result mismatch.
- Camera-off дал ровно 0.00 m displacement; max hit stop 70 ms, max shake 0.08 m, duplicate cues 0.

### Scope и gate

- Добавлены Full SpecKit, ADR-0007, Kestrel Vale source/export/evidence, строгие validators/tests и
  синхронизация GDD/architecture/context.
- Не добавлены dependencies/lockfiles, server/protocol/config changes, другие бойцы, special moves,
  production arena, full VFX/audio, Railway/deployment или публикация.
- Статус фазы: `Ready for Review`; commit/push/PR/merge запрещены до отдельного Accepted / Frozen.

## 2026-08-01 — MK-006C control baseline: Owner rejection remediation

### Gate

- Owner отклонил первый camera/control build из-за неверного W/S/A/D feel и vertical Pointer Lock escape.
- Roster, character select и locomotion/content expansion остаются не начаты до явного вердикта `control baseline принят`.

### Root cause и исправление

- Старый `blur` transition переводил Pointer Lock state в `free`, выставлял release effect, а App вызывал `document.exitPointerLock()`; `visibilitychange(hidden)` повторял тот же путь. Этот application-owned release удалён.
- Canvas теперь является единственным lock target. Старт/recapture выполняются через `Нажмите, чтобы начать` / `Нажмите, чтобы продолжить`; оба клика consumed и не атакуют. Native `Escape` остаётся нормальным release path.
- Camera yaw/pitch используют только `MouseEvent.movementX/movementY`. Absolute client/screen/page/offset/drag coordinates и Pointer Capture отсутствуют; Babylon default camera inputs явно очищаются.
- Development telemetry показывает exact lock element, change/error counts, last 20 relative deltas, yaw/pitch, exit reason, blur/visibility/leave signals и raw/basis/intended/predicted/authoritative movement vectors.
- Movement basis теперь берётся только из horizontal camera yaw; fallback из animated/local fighter facing удалён. Точная Babylon XZ-матрица 0°/90°/180°/270° и все нормализованные диагонали покрыты tests; prediction/reconciliation продолжают использовать общий `stepParticipant` без tolerance inflation.

### Текущий stop

- Детерминированный replacement gate проходит; полный repository rerun и environment-classified Mac Mini/physical Windows evidence фиксируются в `specs/007-camera-roster-mvp/test-report.md`.
- Codex in-app browser не выдаёт Pointer Lock и не может подтвердить confinement. Обязательны 10-секундные up/down/left/right sweeps в Mac Chrome и physical Windows Edge/Chrome.
- Commit/push/PR/merge, Railway/deployment и roster остаются запрещены на этом gate.

## 2026-08-01 — MK-006C local four-fighter roster slice

### Owner gate and controls

- Owner повторно принял replacement control baseline (`Accepted / Frozen for controls gate`) и разрешил продолжить фазу.
- Default sensitivity умеренно снижена `1.00 → 0.85`; slider `0.25–2.00`, step `0.05`, mapping, Pointer Lock lifecycle, prediction/reconciliation и authority границы не менялись.
- Final instrumented Mac Mini Chrome/WebGPU + physical Windows Edge/WebGL2 run повторил exact-canvas relative-only lock, 10-second up/down/left/right и backward tests без unexpected exit, reversal, tail jitter или correction p95; native manual classification уточнена Owner 2026-08-02.

### Locomotion and roster

- Animation controller теперь использует bounded authoritative-speed playback `0.72–1.25×`, translational priority/hysteresis и stable one-shot identity без runtime root motion.
- Добавлены original local-MVP definitions Aster Rime, Kestrel Vale, Orun Coil и Sena Gale поверх одного accepted Kestrel GLB: instance-local proportions, procedural modules, две value-aware palettes и deterministic mirror markers.
- Добавлен fighting-game character select с actual GLB preview, latest-request race guard, explicit confirmation, create/find/join, opponent lock, invalid/fallback handling и selection persistence через reconnect/rematch/return.
- Protocol v3 и config `mk006c-v2` / `mk006c-roster-v1` требуют и реплицируют fighter/palette IDs. Server выбирает bounded movement/light/heavy profile и остаётся единственным authority для simulation, hit, resources, KO/result.

### Storage and evidence

- Versioned manifests фиксируют provenance, budgets, exact source/runtime bytes/checksums и future object keys. Новый heavy Git binary/LFS pointer отсутствует.
- Non-destructive verifier/sync создал и подтвердил две distinct Mac Mini primary/backup копии; unsafe/root/home/repository/identical/symlink paths отклоняются, absolute roots не логируются.
- Physical run покрыл four previews/two palettes, Aster/Orun full first-to-two match, Kestrel/Sena secondary room, identical Kestrel primary mirror, block/Guard break/42 matching events/rematch/reconnect/return/fallback. Оба HUD завершили на 60 FPS; Windows warm-up sub-30 interval `478.3 ms` ниже `5 s` gate.
- Evidence: `tests/evidence/mk006c-2026-08-01.json`; screenshots остаются ignored external evidence.

### Scope and stop

- Не добавлены dependencies/lockfile, protected/extracted content, new heavy binary, special/projectile/Energy/final kits, production arena, full VFX/audio, Railway/Bucket/Cloudflare/deployment или publication action.
- Фаза остановлена в `Ready for Review`. Owner qualitative visual/animation review и T084–T089 publication cycle остаются внешними gates; commit/push/PR/merge не выполнялись.

## 2026-08-02 — MK-006C Owner acceptance and manual-test environment rule

- Owner визуально принял и заморозил MK-006C со статусом `Accepted with test-environment rule`; функциональный scope не изменён.
- Physical Windows laptop Edge/Chrome подтвердил native Pointer Lock confinement и four-axis camera behavior. Остальная функциональность, roster presentation и animation result приняты Owner.
- Mac Mini interaction через Screen Sharing переклассифицирован как diagnostic/instrumented evidence: наблюдаемые cursor escape и сниженная плавность связаны с remote desktop environment, не закрываются как native Mac defect и не блокируют фазу.
- Постоянное правило: Mac Mini — host/build/automation/headless/LAN preview; Owner Mac verdict — прямой physical MacBook Chrome; Owner Windows verdict — прямой physical Windows laptop Edge/Chrome. Screen Sharing/VM/remote desktop не заменяют physical verdict для mouse feel, Pointer Lock, camera, animations и visual latency.
- Direct physical MacBook Chrome test обязателен в следующей interactive фазе. Railway, Cloudflare, deployment и следующая фаза остаются вне ALE-344.
- Owner разрешил publication cycle; точные PR/commit/merge/main-sync результаты фиксируются в итоговом комментарии ALE-344.

## 2026-08-02 — MK-006D local MVP polish implementation

### Scope and planning

- ALE-347 прочитана из Linear до начала изменений; Owner comments отсутствовали. Задача переведена в `In Progress`.
- Работа начата от синхронизированного `main` `b1f0e6ad3c0ddb5adb761c093a1c79e45ed3e573` в отдельной ветке `agent/mk-006d-local-mvp-polish`.
- Выполнен Full SpecKit `specify → clarify → plan → tasks`; пакет `specs/008-local-mvp-polish/` фиксирует arena, VFX, audio, presentation, animation, budgets, local storage, physical evidence и publication stop.

### Runtime and content

- Добавлена original procedural arena **Broken Meridian** поверх точных server half-bounds `8 × 5 m`: basalt/meridian floor, visible edge/corner language, spawn rings, non-colliding observatory ruins, storm horizon, hemispheric/directional lighting, fog, manifest validation, budgets и coherent minimal fallback.
- Existing authoritative combat event sequences, match phase/ticks и result/participant facts отображаются через один versioned presentation map и identity ledger. Light/heavy/block/Guard-break/countdown/FIGHT/KO/result/victory/defeat/reset VFX bounded по lifetime/concurrency/hit hold/shake и не меняют gameplay.
- Пятнадцать original numeric synthesis recipes создают checksum-pinned mono PCM в browser; общий App-owned Web Audio engine обслуживает UI/match, master/music/SFX/mute, voice caps, gesture unlock, telemetry и silence fallback. Audio binaries и новые dependencies отсутствуют.
- Fighting shell получил truthful arena readiness, collapsed diagnostics, audio settings, result/readability polish и inline text favicon. Animation transitions используют easing и удерживают KO перед terminal victory/defeat без root motion или timing change.
- Replica сохраняет authoritative event stream для presentation, а evidence collector записывает arena/audio/frame/presentation identities. Protocol v3, config `mk006c-v2`, server simulation/combat, damage/Guard, reconciliation и roster profiles не менялись.

### Assets, checks, and evidence state

- Strict validator подтверждает `15` audio cues, `343,540 B` decoded PCM и `0 B` новых Git binaries. Provenance отклоняет protected/official/paid/credentialed/unknown content.
- Унаследованный MK-006C local sync/verify подтвердил primary и отдельный backup `2/2`, exact checksums и `0` unexpected heavy files; roots остаются ignored и не раскрываются.
- Focused typecheck и расширенный web/contract набор прошли: `22` test files / `108` tests. Mac Mini Chrome host smoke прошёл entry → four-fighter select → lobby → waiting Broken Meridian; fallback не активирован. Dev-only Vite pre-bundling reload исключается из финального production preview.
- На этом промежуточном implementation checkpoint direct physical MacBook Chrome и explicit Owner
  verdict ещё не были записаны; финальные remediation/acceptance записи ниже supersede этот gate.

### Current stop

- Stable production server/client запущены на Mac Mini; localhost и LAN preview используют exact
  working-tree build `mk006d-review-b1f0e6a`.
- Финальный automated run на Mac Mini Chrome/WebGPU и физическом Windows laptop Edge/WebGL2 прошёл:
  полный best-of-three, 42 совпавших authoritative events, all-four preview/pair/mirror, rematch,
  reconnect, return, fallback, audio/VFX и performance hard gate.
- Strict evidence `tests/evidence/mk006d-2026-08-02.json` на этом checkpoint ожидал direct physical
  MacBook Chrome и прямой качественный Owner verdict; финальная запись ниже переводит его в `pass`.
- До прохождения внешнего gate commit/push/PR/merge, Railway, Cloudflare и deployment не выполнялись.

## 2026-08-02 — MK-006D Owner audio remediation

- Owner принял mechanics (movement/camera/arena/basic combat/match flow), но отклонил audio из-за
  hiss и продолжающегося Windows playback после закрытия видимого окна/вкладки.
- Root cause: `arena.ambient` был бесконечным noise-mixed source (`noiseMix: 0.18`), жил в App-owned
  engine после scene/lobby exit, а явных `pagehide`/`beforeunload` teardown paths не было.
- Audio `1.1.0` удаляет noise и выбирает разрешённый Owner safe fallback: zero-gain, non-looping
  silence без ambient source и без заявления, что шум является музыкой/атмосферой.
- Engine теперь владеет source/gain/ended-listener records, снимает listeners, stop/disconnect всех
  источников, disconnect bus gains и закрывает AudioContext. Покрыты lobby, disconnect, scene/App
  teardown, visibility pause, `pagehide`, `beforeunload`, reconnect/rematch/re-entry dedupe.
- Lifecycle telemetry/tests покрывают start/pause/resume/stop/dispose, active/ambient source count и
  duplicate loop attempts. Focused Web typecheck и `20/20` tests прошли; полный suite — `40` files /
  `178` tests, format/lint/typecheck/build/asset validation и `git diff --check` — также прошёл.
- Stable production preview `mk006d-audio-fix-20260802` перезапущен на Mac Mini; live/ready и LAN
  HTTP прошли локально и с физического Windows laptop. Сервисы оставлены запущенными для Owner
  audio retest.
- Models/animations/arena не менялись; их дальнейший visual polish сохранён carry-over. На момент
  remediation commit/push/PR/merge и deployment не выполнялись; последующий Owner verdict записан
  ниже.

## 2026-08-02 — MK-006D Accepted / Frozen

- Owner завершил direct physical MacBook Chrome + Windows Edge/Chrome audio retest: hiss исчез,
  silence fallback принят, combat SFX сохранены, lobby/tab/window teardown останавливает звук, а
  reconnect/rematch/re-entry не создаёт duplicate loop.
- Финальный verdict: `Accepted / Frozen — Ready to Commit`; publication cycle разрешён без изменения
  принятого функционального scope.
- Явный carry-over: fighter models/silhouettes требуют дальнейшей visual refinement;
  locomotion/attack/hit animations требуют polish; Broken Meridian arena art остаётся ранним
  baseline; полноценный лёгкий original music loop будет добавлен позже вместо принятой тишины.
- Railway, cloud storage migration, Cloudflare и deployment остаются вне ALE-347.
