# MK-004 Test Report

**Status**: Ready for Review
**Date**: 2026-07-31
**Branch**: `agent/mk-004-primitive-network-slice`
**Build label**: `working-tree-mk004`
**Protocol / config**: `1` / `mk004-v1`

## Outcome

The primitive two-client network slice is implemented and reviewable. A physical Mac Mini and physical Windows laptop completed guest entry, create/find/join, two-way movement, 121.226 seconds of simultaneous movement, reconnect/resync, return to lobby, and room cleanup. No VM fallback, combat, fighter content, final arena, database, Railway configuration, or deployment was used.

## Independent environments

| Client | Environment                                         | Browser path                                                          | Graphics | Address             |
| ------ | --------------------------------------------------- | --------------------------------------------------------------------- | -------- | ------------------- |
| A      | Mac Mini, macOS host                                | Google Chrome 150, headed                                             | WebGPU   | `127.0.0.1:5173`    |
| B      | Physical Windows laptop, Windows 10 Enterprise LTSC | Microsoft Edge 150, headless CDP through the existing SSH access path | WebGL2   | `192.168.1.72:5173` |

The Windows laptop at `192.168.1.87` was reachable before the run with 0% packet loss and approximately 3.3 ms ICMP RTT. Two tabs or two local profiles were not used.

## Required scenario

| Step                            | Result | Evidence                                                                                      |
| ------------------------------- | ------ | --------------------------------------------------------------------------------------------- |
| Distinct guest names            | PASS   | `Mac-Mini`, `Windows-Laptop`                                                                  |
| Create public room              | PASS   | Mac entered waiting state                                                                     |
| Find and join room              | PASS   | Windows room list and join action                                                             |
| Same primitive scene            | PASS   | two avatars and reciprocal local/opponent labels                                              |
| Mac movement visible on Windows | PASS   | Mac x changed from `-2.00` to `3.50` in the independent Windows view                          |
| Windows movement visible on Mac | PASS   | Windows transform changed in the independent Mac view                                         |
| Two-minute simultaneous input   | PASS   | `121226 ms`                                                                                   |
| Reconnect and resync            | PASS   | same authoritative participant resumed; one-use claim rotation/replay is separately automated |
| Return to lobby / cleanup       | PASS   | both lobby headings visible; room count `0` after refresh                                     |

Visual captures were inspected at `output/playwright/mk004-mac-active.png` and `output/playwright/mk004-windows-active.png`; the ignored output directory is not part of the review diff. Machine-readable safe evidence is in `tests/evidence/mk004-2026-07-31.json`.

## Performance and network observations

| Observation                      | Mac      | Windows / server                                                    | Result                                   |
| -------------------------------- | -------- | ------------------------------------------------------------------- | ---------------------------------------- |
| FPS                              | 60       | 60                                                                  | PASS; no sustained interval below 30 FPS |
| Frame time from FPS              | 16.67 ms | 16.67 ms                                                            | PASS                                     |
| Final displayed RTT              | 0–1 ms   | 2 ms                                                                | LAN baseline                             |
| Graphics                         | WebGPU   | WebGL2 fallback                                                     | PASS                                     |
| Correction p95                   | 0.10 m   | 0.00 m                                                              | PASS against 0.15 m p95 budget           |
| Authoritative tick               | —        | 59.83 Hz active-interval delta                                      | PASS                                     |
| Snapshot rate                    | —        | 19.94 Hz active-interval delta                                      | PASS                                     |
| Max observed tick work           | —        | 1.59 ms                                                             | PASS                                     |
| Approximate traffic              | —        | 3.27 MB inbound / 4.17 MB outbound in the recorded process interval | Recorded                                 |
| Startup to active evidence point | —        | 9.873 s                                                             | PASS against 15 s target                 |

The correction count is intentionally shown with magnitude: the Mac recorded frequent one-step reconciliation while moving, but p95 remained `0.10 m`, within `EV-NET-007`; Windows p95 was `0.00 m`. No browser console errors were recorded in the accepted visual run.

### Rate-limit observation

The long headless Windows run delivered a bounded command burst and the server rejected 449 inputs while preserving authoritative bounds and uninterrupted visible movement. The limiter was changed from a boundary-sensitive sliding window to a token bucket with sustained refill 60/s and capacity 90 (burst 30). A subsequent instrumented run on the same final logic recorded:

- amber: 1549 accepted, 0 rejected;
- cyan: 1510 accepted, 0 rejected;
- `rejectedMessagesDuringRun = 0`;
- available tokens remained approximately 89/88.

The burst remains documented as an environment/harness observation rather than hidden. It did not create illegal movement, persistent drift, a failed reconnect, or a browser error.

## Automated checks

| Check                                            | Result                                                                      |
| ------------------------------------------------ | --------------------------------------------------------------------------- |
| Prettier scoped format check                     | PASS                                                                        |
| ESLint                                           | PASS                                                                        |
| strict TypeScript                                | PASS                                                                        |
| Vitest                                           | PASS — 13 files, 30 tests                                                   |
| Package builds                                   | PASS                                                                        |
| Browser production build                         | PASS; Babylon scene is lazy-loaded; large lazy scene chunk warning recorded |
| Guest/session/room tests                         | PASS                                                                        |
| movement/prediction/interpolation tests          | PASS                                                                        |
| protocol/schema/size/version tests               | PASS                                                                        |
| authoritative socket replication/rejection tests | PASS                                                                        |
| reconnect rotation/replay/expiry/cleanup tests   | PASS                                                                        |
| JSON and local documentation links               | PASS — covered by the documentation contract test                           |
| Secret-pattern and implementation scope scans    | PASS — no secret matches; only the intentional Railway boundary-test token  |
| Dependency vulnerability audit                   | PASS — no known vulnerabilities at `high` threshold                         |
| License manifest scan                            | PASS — no prohibited direct/transitive package license identified           |
| `git diff --check`, tracked and untracked files  | PASS — no whitespace errors                                                 |

The pnpm license-list/index command could not read its local store index, so the license audit used the installed direct/transitive package manifests as a deterministic fallback. The same store-index limitation also affects `pnpm list`; install, build, tests, and `pnpm audit` remain successful. The first sandboxed Vitest invocation could not bind loopback (`EPERM`); the required local-port rerun passed all 30 tests.

## Deviations and unexecuted optional evidence

- The physical Windows laptop used Edge headless CDP because the existing SSH path did not expose an interactive desktop browser. It remained an independent physical Windows OS/browser/network client.
- Controlled 100 ms RTT / 2% loss shaping was not executed because no safe reproducible shaping path was available on the physical laptop. ALE-338 makes the shaping attempt conditional; no unsafe network setting was changed.
- Babylon remains a lazy scene chunk of approximately 1.14 MB uncompressed / 274 KB gzip. Initial lobby JavaScript is approximately 278 KB / 85 KB gzip; this does not violate the recorded FPS/startup gates and is retained as a future optimization observation.

## Scope audit

Included: primitive guest/lobby/room flow, two capsules, primitive bounded arena, camera-relative movement, authoritative 60 Hz simulation, 20 Hz snapshots, prediction/reconciliation/interpolation, reconnect foundation, diagnostics, tests, and evidence.

Absent: attacks, hits, damage, resources, fighter selection/ready flow, character models, final arena/assets, rounds/results/rematch, accounts, persistence, team modes, Railway configuration, deployment, or application functionality outside MK-004.

## Review gate

Status is **Ready for Review**. Commit, push, PR, merge, and main sync remain gated until Review ChatGPT records `Accepted / Frozen` for this diff.
