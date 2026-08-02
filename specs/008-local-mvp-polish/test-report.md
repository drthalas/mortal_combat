# Test Report: MK-006D

**Status**: Accepted / Frozen — Ready to Commit

## Exact build

- Branch: `agent/mk-006d-local-mvp-polish`
- Base: `main` at `b1f0e6ad3c0ddb5adb761c093a1c79e45ed3e573`
- Feature HEAD/evidence SHA: TBD after implementation (no commit before acceptance)

## Automated gates

- Web strict TypeScript: pass after App-owned AudioEngine/readiness integration.
- Focused authoritative presentation/audio/arena/animation/replica settings tests: pass.
- Expanded web plus MK-006D contract run: `22` files / `108` tests pass before the final documentation sweep; lifecycle/settings additions subsequently pass `5` files / `28` tests.
- `pnpm asset:mvp:validate`: pass — Broken Meridian `1.0.0`, presentation `1.0.0`, `15` original audio cues / `343,540 B` decoded PCM, `0 B` new Git binaries.
- `pnpm asset:roster:local:sync` then read-only verify: pass — inherited entries `2/2` valid in separate primary/backup roots, exact checksum prefixes, `0` unexpected heavy files; roots remain ignored and undisclosed.
- Arena NullEngine inventory: `31` meshes/draw calls, `6` materials, `17,020` triangles, `490,736 B` estimated GPU, `0` boundary mismatch, `0` decorative collision.
- Final exact-working-tree gates passed after the audio remediation: Prettier, ESLint, strict
  TypeScript, `40` Vitest files / `178` tests, all production builds, focused audio/App contracts
  (`6` files / `20` tests), `pnpm audit --audit-level high`, production dependency license
  inventory, JSON/local links, evidence schema, asset/provenance/storage/scope checks, and
  `git diff --check`. The first sandboxed Vitest attempt could not bind `127.0.0.1` (`EPERM`); the
  required unsandboxed rerun passed all `178` tests.
- Production build retains the documented lazy fighter chunk warning (`1,321.57 kB`, gzip
  `309.22 kB`); exact runtime evidence records median `59.9/59.2 FPS`, load `62.3/283.5 ms`, and
  continuous sub-30 intervals `297/1,024 ms`, so the warning does not breach a frozen hard gate.

## Mac Mini host/automation

- Temporary exact working-tree host health passed on `0.0.0.0:3001`; localhost and `192.168.1.72:5173` returned `200` with build `mk006d-working-tree`, protocol `3`, config `mk006c-v2`.
- Clean Chrome/WebGPU host smoke covered guest entry, four-fighter actual-GLB select, confirmation, lobby, room creation, waiting arena, pointer-start overlay, settings, and runtime diagnostics. Fighter and arena both reported `READY`; fallback was not activated.
- Runtime sample: Kestrel primary, `1` load / `1` arena instance, `55.2 ms` fighter ready, Broken Meridian `31` meshes / `6` materials / `17,020` triangles, median `59.9 FPS`, minimum `55.2 FPS`, p95/p99 `17.7/17.8 ms`, longest continuous sub-30 `0 ms`.
- Audio correctly remained `LOCKED` before the explicit Pointer Lock/user gesture; unlock/playback must be repeated in the exact physical full-match run.
- Vite dev dependency pre-bundling performed a one-time HMR reload when lazy Babylon modules first appeared. Final Owner handoff therefore uses a production build/preview without HMR.
- This is host/automation evidence only. Mac Mini or Screen Sharing does not satisfy the direct Owner MacBook verdict.

## Automated exact-build two-client run

- Production server health: build `mk006d-review-b1f0e6a`, protocol `3`, config `mk006c-v2`;
  client production preview `http://192.168.1.72:5173/`.
- Mac Mini Chrome 150/WebGPU and a physical Windows 10 laptop Edge 150/WebGL2, using a new isolated
  automation-only Edge profile, completed the runner. The existing user profile and credentials were
  not accessed.
- Full lifecycle passed: waiting → countdown/FIGHT → fighting → two KO rounds → match result → mutual
  rematch → reconnect → return. Both clients observed the same `42` ordered authoritative events,
  `0` ordering violations, `0` payload conflicts, and `0` cross-client event mismatches.
- Both 10-second backward holds passed with reconciliation enabled: Mac `6.23 m`, Windows `6.00 m`,
  `0` reversals, `0 m` tail jitter, `0 m` sampled remote divergence. Exact-canvas Pointer Lock stayed
  active through every automation sweep with a hidden cursor and no lock error/unexpected exit.
- Presentation emitted `33` authoritative identities per client, `0` duplicate emissions, hit hold
  ≤`70 ms`, shake ≤`0.08 m`, camera-shake-off displacement `0 m`, and ≤`3` concurrent effects.
- Original audio reached `ready`, played every exercised role (`109` Mac / `98` Windows), produced
  `0` failed cues, and safely suppressed repeated playback. Forced fighter GLB failure retained a
  visible/movable capsule fallback with a safe message.
- Performance: Mac median `59.9 FPS`, p95/p99 `23.5/23.5 ms`, longest sub-30 interval `297 ms`, load
  `62.3 ms`; Windows median `59.2 FPS`, p95/p99 `115.1/115.1 ms`, longest sub-30 interval `1,024 ms`,
  load `283.5 ms`. Both continuous sub-30 intervals stay below the `5,000 ms` hard gate. Single-frame
  headless-capture minima (`3.4`/`1.0 FPS`) are recorded, not hidden.
- Roster automation covered all four previews, both palette families, Aster/Orun full match,
  Kestrel/Sena alternate pairing, same-palette Kestrel mirror, rematch/reconnect/return, and fallback.
- Strict safe evidence record: `tests/evidence/mk006d-2026-08-02.json`; the final Owner physical
  verdict upgrades the phase result to `pass`.

## Physical MacBook Chrome

Owner completed the direct physical MacBook Chrome LAN playtest and accepted the final local MVP.
Mac Mini Screen Sharing, VM, and host automation remain non-substitutes for this physical verdict.

## Physical Windows Edge/Chrome

The physical Windows hardware/WebGL2 automation route passed, followed by direct Owner play in
Edge/Chrome. Owner confirmed that audio stops on lobby and tab/window close and does not duplicate
after re-entry.

## Full scenario and roster matrix

Automated coverage is complete for all four fighters, both palette families, mirror, select/load,
countdown/FIGHT, movement, light/heavy/block/Guard break/hit/KO, VFX/audio/settings, best-of-three,
rematch, reconnect, return, fallback, performance, and cross-client agreement. Physical Owner review
was followed by Owner qualitative review on physical MacBook Chrome and Windows Edge/Chrome.

## Owner qualitative verdict

Owner accepted movement, camera, arena loading, attacks, block, and match flow. Audio was rejected:
the old `arena.ambient` recipe used an audible `noiseMix: 0.18` infinite loop, remained owned by the
App-level AudioEngine after scene/lobby exit, and had no explicit `pagehide`/`beforeunload` teardown.
That combination explains the hiss and made Windows/browser-process teardown timing expose the leak.

Focused remediation on the current working tree:

- `mk006d-audio-1.1.0` removes the noise (`noiseMix: 0`) and uses an explicit zero-gain, non-looping
  silence fallback; no ambient source is created or represented as music.
- AudioEngine owns source + per-source gain + ended listener records and synchronously stops/removes/
  disconnects all of them before closing its AudioContext.
- Return to lobby, scene disposal, disconnect/closed status, App unmount, `pagehide`, and
  `beforeunload` stop audio. Visibility loss pauses; only a later real user gesture may resume.
- Telemetry records start/pause/resume/stop/dispose, active sources, active ambient sources, and
  duplicate ambient starts. Re-entry/reconnect/rematch cannot create overlapping loops.
- Focused Web typecheck and `20/20` audio/App/settings/contract tests pass; final full gates pass at
  `40` files / `178` tests. Physical MacBook + Windows shutdown/re-entry tests passed.

Owner confirmed that the hiss is gone, the silence fallback is acceptable, combat SFX remain,
lobby/tab/window close stops audio on both devices, and reconnect/rematch does not double it.

The stable handoff preview was rebuilt as `mk006d-audio-fix-20260802`. Mac Mini live/ready probes
passed, the LAN client returned HTTP `200`, and the physical Windows laptop independently reached
both the client and the server build over LAN. The services remain running for the direct Owner
audio verdict, which passed. The final phase verdict is `Accepted / Frozen — Ready to Commit`.

Carry-over remains explicit and non-blocking: fighter models/silhouettes, locomotion/attack/hit
animations, and arena art need further visual polish, and a genuinely musical light original loop
will later replace the accepted silence fallback.
