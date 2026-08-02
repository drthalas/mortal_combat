# MK-006C Test Report

## Status

`Accepted / Frozen — Ready to Commit` — Owner accepted the visual result with the test-environment rule below. Functional scope is frozen; only the required evidence/workflow documentation was updated before publication.

## Start state and scope

- Linear: ALE-344 / MK-006C, `In Codex` during implementation.
- Branch: `agent/mk-006c-camera-roster` in an isolated worktree.
- Base/local/origin `main`: `5f19023a42cdcd71dbcd4cd509af2cacf57cbf6b` at phase start.
- Existing dependencies and `pnpm-lock.yaml` are unchanged.
- No Railway, Railway Bucket, Cloudflare, deployment, production arena, special move, projectile, Energy, final VFX/audio, protected content, commit, push, PR, or merge is included.
- Review screenshots are stored only in ignored local output and referenced by safe logical names.

## Camera / Pointer Lock gate

The first control build was rejected because application-owned blur/visibility handling could call `exitPointerLock()` and one scene-unavailable movement fallback used fighter facing. The replacement removed both root causes: exact-canvas Pointer Lock is released normally only by native Escape, look consumes only `movementX/movementY`, Babylon built-in inputs and Pointer Capture are absent, and active W/S/A/D basis comes only from horizontal camera yaw.

Owner subsequently recorded **Accepted / Frozen for controls gate**. The only post-acceptance tuning lowers default sensitivity from `1.00` to `0.85`; the accessible `0.25–2.00` slider and `0.05` step remain.

Final instrumented Mac Mini Chrome and physical Windows Edge evidence reports:

- exact canvas lock, hidden cursor, relative deltas only, zero Pointer Lock errors and zero unexpected exits;
- continuous 10-second up, down, left, and right sweeps on both clients;
- start/continue clicks consumed without attack;
- native Escape behavior already accepted in the Owner manual gate;
- W/S/A/D and diagonals remain horizontal-yaw camera-relative with reconciliation enabled;
- ten-second backward holds travelled `6.3 m` on Mac and `6.0 m` on Windows with zero reversal and zero tail jitter.

The CDP harness cannot inject browser-level Escape. It used 11 explicit `document.exitPointerLock()` calls only to reach UI controls between automated phases and immediately reacquired lock through the real capture click. This deviation does not replace native browser acceptance and is recorded in evidence.

### Accepted test-environment caveat

Owner's final 2026-08-02 verdict is **Accepted with test-environment rule**. The physical Windows laptop confirmed correct Pointer Lock confinement and four-axis camera control, and the remaining functionality and visual result were accepted.

The Mac Mini interaction observed through Screen Sharing is not valid native Mac evidence for Pointer Lock or feel. The remotely observed cursor escape and lower smoothness are attributed to the Screen Sharing/remote-desktop environment; they are not closed as a native Mac defect and do not block MK-006C. The direct physical MacBook Chrome test is mandatory in the next interactive/gameplay/visual phase.

The permanent manual-test rule is recorded in `docs/development-workflow.md`: Mac Mini hosts services, builds, automation and LAN preview; Owner Mac verdict uses a physical MacBook Chrome directly; Owner Windows verdict uses a physical Windows laptop Edge/Chrome directly; Screen Sharing and VM do not substitute for physical judgment of mouse feel, camera, animations or visual latency.

## Locomotion and animation remediation

- Authoritative planar speed drives a bounded `0.72–1.25×` playback rate without restarting the current loop merely for a rate change.
- Translational semantics win over turn while velocity is material; semantic hysteresis prevents low-speed loop chatter.
- One-shot identity uses authoritative action/event/tick identity and does not restart on repeated snapshots.
- Root translation/yaw remains presentation-disabled; server snapshots own the fighter anchor.
- Existing forward/backward/strafe/turn/light/heavy/block/blocked-hit/guard-break/hit/KO/reset/victory/defeat maps remain available. The physical run observed generic hit through `hitRight`; `hitLeft` remains covered by automated mapping tests.
- Physical/instrumented telemetry recorded zero one-shot restart and zero root-motion observation. Owner accepted the qualitative animation/silhouette result with the environment caveat above; automation is not presented as the source of that judgment.

## Four-fighter roster and character select

The local MVP exposes exactly four original definitions:

| Fighter      | Role             | Distinguishing presentation                              | Palettes |
| ------------ | ---------------- | -------------------------------------------------------- | -------: |
| Aster Rime   | frost/control    | narrow/tall proportions, asymmetric rime facets          |        2 |
| Kestrel Vale | flame/aggression | accepted mantle/collar/crest identity                    |        2 |
| Orun Coil    | storm/range      | broad frame, conductor rods and segmented rings          |        2 |
| Sena Gale    | blade/mobility   | lean frame, paired compact edge modules and split panels |        2 |

All four reuse the exact accepted Kestrel Vale GLB/rig and add bounded, original, non-colliding instance-local presentation modules. No new heavy binary is tracked. The fighting-game select supplies four cards, biographies, two palette swatches each, an actual reusable GLB preview, explicit confirmation, create/find/join, opponent lock display, fallback diagnostics, and selection persistence through reconnect/rematch. A latest-request gate prevents an older asynchronous preview from replacing the current selection.

Identical fighter and identical palette mirror matches are legal. Requested palettes are retained while deterministic amber/cyan seat markers provide hue-independent separation. The physical matrix covered all four previews and both variants, Aster/Orun full match, Kestrel/Sena secondary room, and Kestrel primary/primary mirror.

## Server-authoritative gameplay differentiation

Protocol/config identities are `3`, `mk006c-v2`, and `mk006c-roster-v1`. Create/join commands require validated fighter/palette IDs; room summaries, participants, snapshots, reconnect, and rematch carry the server-locked selection.

The four profiles remain inside schema bounds and differ through speed/acceleration/turn plus existing light/heavy timing, range, arc, damage, and Guard pressure. Health and Guard remain 100. The server alone accepts a profile, simulates movement, caps attack-start turn at `12°`, resolves geometry/damage/Guard/KO/result, and resets resources. Client prediction/replay selects the same versioned movement facts; clients never submit a trusted hit, stat, target, or winner.

The physical Aster/Orun match recorded one blocked light (`-2 Health / -11 Guard`), four blocked Aster heavies (`-5 / -26` each) and Guard break, eleven unblocked Aster heavies (`-17 Health`), two KO rounds, first-to-two result, mutual rematch, reconnect, and room cleanup. Both clients observed 42 identical ordered combat events with zero payload/order/resource/result mismatch and zero rejected message.

## Two-client evidence and environment classification

- Mac Mini host/instrumented client: macOS 26.5.2, Chrome 150, WebGPU, local route. Screen Sharing interaction is diagnostic evidence only and is not a native physical Mac verdict.
- Second client: physical Windows laptop, Windows 10 build 10.0.19044.7417, isolated Edge 150 CDP profile, WebGL2, LAN route. No VM fallback or existing browser profile/credential store was used.
- Both clients completed selection, waiting, countdown, fighting, round result, match result, rematch, reconnect, return, mirror, and safe movable capsule fallback.
- Machine record: `tests/evidence/mk006c-2026-08-01.json`.
- Ten safe external screenshot references cover character select, waiting, blocked hit, result, remaining pair, and mirror on the applicable clients. Captures themselves remain ignored and add zero Git binary bytes.
- All ten local captures were rechecked non-empty. Their SHA-256 prefixes in evidence order are `4c4e48c95e72`, `102081e4e88a`, `d138b9b7a8de`, `3ba93eca1f55`, `d6523ac626d8`, `a70132c93861`, `ab6728c87b3b`, `392bfc63f11b`, `a0e71eb9e913`, and `6a4a91720982`.

## Performance and network

| Metric                             |     Mac |   Windows / server |
| ---------------------------------- | ------: | -----------------: |
| Final HUD FPS                      |      60 |                 60 |
| Minimum observed FPS               |      37 |  18 during warm-up |
| Longest continuous sub-30 interval |    0 ms |           478.3 ms |
| Asset ready                        | 80.1 ms |           333.7 ms |
| RTT                                |    0 ms |               3 ms |
| Correction p95                     |     0 m |                0 m |
| Server tick / snapshot             |       — | 59.936 / 19.979 Hz |
| Maximum tick                       |       — |           4.777 ms |

The Windows warm-up dip remained far below the five-second failure ceiling. The preview and arena are separate scene caches, so browser timing shows two physical resource entries; each scene cache loaded the shared source once and the arena created two independent instances.

## Local asset storage

- Policy/manifest: `mk006c-local-v1`, two declared entries.
- Source: `6,706,722 B`, SHA-256 prefix `4436052178a5`.
- Runtime: `3,086,704 B`, SHA-256 prefix `a0d9c34b6b30`.
- Two distinct Mac Mini roots were populated and verified; primary and backup both pass exact bytes/checksums.
- Unexpected heavy files: 0. New tracked heavy bytes: 0. New LFS pointers: 0.
- The verifier rejects missing/unsafe/root/home/repository/identical roots and intermediate symlink escape, uses atomic checksum-before-rename repair, never deletes unknown files, and emits only logical paths/checksum prefixes.
- Future object keys are reserved, but no cloud account, credential, URL, transport, bucket, or deployment configuration exists.

## Automated checks

Final toolchain: bundled Node `24.14.0`, pnpm `11.9.0`.

| Gate                                                            | Final result                                                                                                                                          |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prettier                                                        | PASS — all configured source/test/asset/SpecKit paths; changed living docs also checked explicitly                                                    |
| ESLint                                                          | PASS                                                                                                                                                  |
| Strict TypeScript                                               | PASS — 6/6 workspace projects                                                                                                                         |
| Full Vitest                                                     | PASS — 30 files / 146 tests under Node 24; first sandbox-only run diagnosed expected `listen EPERM`, identical suite then passed with loopback access |
| Production build                                                | PASS — 6/6 buildable projects; non-fatal Vite warning for `fighter-silhouette` chunk `1,321.22 kB` / `309.14 kB` gzip                                 |
| Frozen MK-006A validator                                        | PASS — 14 animations, 12 binaries / `7,123,182 B`                                                                                                     |
| MK-006B validator + evidence                                    | PASS — 17 required states, 17 binaries / `20,055,115 B`, cumulative fighter bytes `27,178,297`                                                        |
| MK-006C roster validator                                        | PASS — 4 files / 13 focused tests                                                                                                                     |
| Persistent local primary/backup verify                          | PASS — 2/2 entries at both roots; zero unexpected heavy file                                                                                          |
| Evidence JSON Schema 2020-12                                    | PASS with Ajv 8.20.0                                                                                                                                  |
| JSON, local Markdown links, evidence and scope contracts        | PASS — targeted 2 files / 6 tests and included in full suite                                                                                          |
| Dependency advisory audit                                       | PASS — no known vulnerability at `high` threshold                                                                                                     |
| Installed license metadata                                      | PASS fallback — 222 external package versions / zero missing metadata                                                                                 |
| Secret/private-path scan                                        | PASS — 88 changed/untracked text files, zero secret-value hit; zero private absolute root in manifests/evidence/docs                                  |
| Binary/LFS/dependency/lockfile/deployment/protected/scope audit | PASS — zero new binary/LFS pointer/dependency/lockfile/Railway/Cloudflare/unrelated path                                                              |
| Screenshot integrity                                            | PASS — 10 non-empty ignored captures with recorded SHA-256 prefixes                                                                                   |
| `git diff --check`                                              | PASS                                                                                                                                                  |
| Read-only `speckit-analyze`                                     | PASS — 70 requirements (55 FR + 15 SC), 89 tasks, 100% buildable coverage, zero critical issue; plan/task/file-precision findings corrected           |

`pnpm licenses list --json` itself remains unavailable because the local pnpm store lacks one package-index metadata file. No install or lockfile mutation was performed; the read-only installed-manifest fallback inspected the same 222 external package versions and found zero missing license metadata.

## Acceptance and publication gate

Implementation and Owner visual review are complete. T075 is accepted with the explicit Screen Sharing limitation, the functional diff remains frozen, and the Owner has authorized T084–T089. Publication is an operational follow-up recorded in ALE-344; Railway, Cloudflare, deployment, and next-phase implementation remain prohibited in this issue.
