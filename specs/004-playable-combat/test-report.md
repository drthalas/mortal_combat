# MK-005 Test Report

**Status**: Ready for Review
**Date**: 2026-07-31
**Branch**: `agent/mk-005-playable-combat`
**Build / protocol / config**: `working-tree-mk005` / `2` / `mk005-v1`

## Outcome

The first playable 1×1 combat vertical slice is implemented within ALE-339 scope. Controls remediation, waiting arena, fighting shell, authoritative basic combat, full first-to-two match, rematch, return, reconnect and controlled impairment passed. Publication remains gated until Review ChatGPT accepts the unchanged diff.

## Controls remediation

- Root cause 1: movement implicitly replaced desired facing; a chase camera then changed the next camera-relative basis, creating a backward 180° feedback loop and forward/diagonal rotating reference frame.
- Root cause 2: the physical Windows browser buffered upstream frames and later flushed an otherwise legal average-rate stream as bursts.
- Fix: one normalized camera-relative world basis per active key combination; independent movement/facing intent; shared position/velocity/facing/angular-velocity state; bounded acceleration/deceleration; shortest-arc interpolation; full-state replay; client outstanding-input cap equal to the existing 30-command burst.
- Reconciliation thresholds and server tolerance were unchanged; reconciliation remained enabled.
- Physical Mac direction displacements: forward `2.50 m`, backward/strafe `2.60 m`, diagonal `2.602 m`, reversal/release `1.711 m`.
- Ten-second backward holds: Mac `6.53 m`, Windows `6.00 m`; zero direction reversals and zero tail jitter on each. Correction p95: `0.00 m` each.

## Arena waiting flow

The host entered the primitive arena immediately after room creation, moved alone under `Ожидание соперника`, and remained visible/joinable in `Найти игру`. The physical Windows client joined; both clients observed the same spawn reset, countdown, `FIGHT`, active timer and closed join state. Returning to lobby removed the room (`0` room cards).

## Fighting UI shell

The original shell covers guest entry, create/find, room cards, waiting, two-sided Health/Guard/name/round HUD, timer, connection state, control card, countdown/FIGHT, round/match result, rematch and lobby return. Mac waiting/result and Windows result views were visually inspected. Only CSS/project typography and primitive Babylon meshes/cues are used; no protected or final content is present.

## Combat and match lifecycle

- Data-driven light: `100/67/250 ms`, `417 ms` cooldown, `2.00 m`, `90°`, damage `8`, blocked `2 Health / 10 Guard`.
- Data-driven heavy: `300/100/500 ms`, `900 ms` cooldown, `2.35 m`, `75°`, damage `18`, blocked `5 Health / 24 Guard`.
- Block: frontal `120°`; minimal guard-break duration `750 ms`.
- Authority validates phase, participant/action state, sequence/rate, cooldown, range and arc, then owns Health/Guard, events, KO and results.
- Physical block applied `Health -2 / Guard -10` exactly once. Six heavy commands per round completed two KO rounds and produced one match result.
- Both clients observed the same 35 unique events: 3 round starts, 13 attack starts, 1 block, 12 hits, 2 KOs, 2 round results, 1 match result and 1 rematch; order violations, payload conflicts and cross-client mismatches were all zero.
- First-to-two, 90-second timeout, Health-percentage winner, one 15-second sudden death, tie/double-KO replay, resource/spawn resets, mutual rematch and leave cleanup have deterministic coverage.

## Automated checks

- Pre-change baseline: PASS — 13 files / 30 tests and all package/application builds.
- The first sandboxed integration run could not bind `127.0.0.1` (`EPERM`); the required local-port rerun passed, confirming an environment restriction rather than a repository defect.
- Focused movement, input, replica, room, combat, reconnect and impairment loops passed during implementation, including four consecutive finalized reconnect/impairment executions.
- Final repository matrix: PASS — Prettier; ESLint; strict TypeScript across 6 workspace projects; all 18 Vitest files / 61 tests; all builds; `pnpm audit --audit-level high`; production-license inventory; JSON/schema and local-link checks; binary-asset/scope contracts; `git diff --check`; secret, dependency/lockfile, Railway, excluded-feature, and unrelated-drift audits.
- Vite reports one non-failing primitive-scene chunk-size warning (`1,139.02 kB`, `274.54 kB` gzip); it is recorded as a limitation rather than hidden or bypassed.

## Two-client evidence

| Fact           | Result                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------- |
| Pair           | Mac Mini macOS Chrome 150/WebGPU + physical Windows 10 Enterprise LTSC Edge 150/WebGL2             |
| Rendering      | 60 FPS / 16.67 ms on each client                                                                   |
| LAN RTT        | Mac `0 ms`; Windows `1 ms` HUD samples                                                             |
| Server         | `59.982 Hz` tick; `19.994 Hz` snapshots; `3.778 ms` max observed tick                              |
| Traffic        | `692,404 B` inbound; `6,547,074 B` outbound; 0 rejected messages                                   |
| Controls       | all direction variants non-zero; both ten-second backward holds stable                             |
| Lifecycle      | waiting, countdown, FIGHT, fighting, round result, match result, rematch, reconnect, lobby cleanup |
| Events         | 35 unique matching events; 0 order violations; 0 cross-client mismatch                             |
| Reconnect      | current resources/state resumed; event sequence `35 → 35`; no duplicate effect                     |
| Browser errors | none                                                                                               |

Windows Edge ran headlessly in a newly isolated test profile because the existing safe remote path exposed no interactive desktop browser session. It remained an independent physical Windows client. Safe machine record: [`tests/evidence/mk005-2026-07-31.json`](../../tests/evidence/mk005-2026-07-31.json).

## Latency/loss evidence

- Seed `339`; configured `50 ms` each direction and `2%` loss of eligible application frames.
- Observed RTT: `104.74 ms`.
- Client→server: `105` eligible, `2` dropped, `50.99 ms` mean forwarded delay.
- Server→client: `108` eligible, `2` dropped, `51.56 ms` mean forwarded delay.
- Stable backward movement, stop/deceleration, one blocked light (`Health 98 / Guard 90`), one light-attack KO/round result, unique monotonic events and no duplicate authoritative effect passed.
- This is WebSocket application-frame impairment over reliable ordered TCP, not raw OS packet loss/reordering/congestion/jitter.

## Scope audit and limitations

- No dependency or lockfile change, binary/final asset, protected franchise content, final fighter/arena production, special/Energy/combo/advanced-defense system, database/team mode, Railway configuration or deployment is intended in the diff.
- Primitive capsules/arena and basic visual cues are deliberate stand-ins.
- Physical Windows input was automation-driven, so interactive Windows control feel remains a limitation despite real device/runtime/network evidence.
- Process-local state, single replica, no body collision, no server rewind/rollback and application-frame-only shaping remain explicit limitations.
- The complete diff and repository-gate audit passed. Publication remains intentionally pending until Review ChatGPT records acceptance of this unchanged diff.
