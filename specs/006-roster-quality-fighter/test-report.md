# MK-006B Test Report

## Status

`Ready for Review`

## Start state

- Linear: ALE-342 / MK-006B.
- Branch: `agent/mk-006b-roster-fighter`.
- Base: merged MK-006A `main` at `028f0b5920f222f34191addd984b96b8776eb032`.
- `origin/main` at start: `028f0b5920f222f34191addd984b96b8776eb032`.
- Working tree before feature creation: clean.
- Owner comments at start: none present; frozen Linear Description is canonical.
- Publication: prohibited until unchanged-diff Accepted / Frozen review.

## Planned evidence

- Blender background build and independent retained-source reopen validation.
- Node manifest/GLB/provenance/binary validator.
- Concept, turnaround, wireframe, deformation, animation, mirror-palette, and runtime-state visual review.
- Full format/lint/typecheck/test/build/dependency/secret/link/JSON/diff/scope regressions.
- Physical Windows laptop availability retry; Mac Chrome/WebGPU plus physical Windows Edge/WebGL2 or documented independent VM fallback.
- Exact GLB/manifest/report checksum binding, one-load/two-instance facts, all 17 semantics, effects/camera-off, fallback, reconnect/rematch/return, performance, and authoritative event/resource/result comparison.

## Findings and results

### Fighter / Blender result

- Original fighter: Kestrel Vale, open face, braided crest, asymmetric raised left collar, split
  mantle/hip panels, articulated glove silhouette, layered guards and wedge boots. Concept,
  turnaround, wireframe, deformation and animation sheets passed manual review with no protected
  likeness, extracted content or acceptance-blocking clipping/deformation finding.
- Checksum-pinned Blender 4.5.12 LTS (`84afd5f785f7`) completed the bounded factory-startup build.
  A final independent retained-source reopen passed with 17,768 source/GLB triangles, 9,034 source
  vertices, 10,654 GLB vertices, 4 materials/primitives, 39 bones / 38 deform, max 2 influences,
  zero topology/weight/root-drift finding and 18 exported actions (17 runtime + validation).
- Blender emitted non-fatal NumPy matrix overflow/divide and glTF sampler-duplication warnings during
  export. The independent reopen, finite accessor/GLB parser and source/export comparison all passed;
  warnings remain documented in `known-limitations.md` rather than hidden.

### Runtime and presentation result

- One exact `3,086,704 B` GLB load/fetch creates two independent skeleton/animation/material
  instances. Amber/cyan cloth/metal values and solid-chevron/double-bars markers remain separate while
  the shared source geometry and fallback capsule path are preserved.
- All 17 required semantics were observed independently on both clients: idle, forward, backward,
  strafe L/R, turn, light, heavy, block, blockedHit, guardBreak, hitLeft/right, knockout, reset,
  victory and defeat.
- Presentation recorded zero duplicate cue, 1,401 repeated snapshots suppressed, max animation-only
  hold 70 ms, max non-stacking camera displacement 0.08 m and exact 0.00 m while disabled. The
  metadata-only hooks `impact.blocked` and `impact.heavy` were observed; no audio asset or gameplay
  authority was added.
- Forced GLB failure kept the capsule visible/playable and reported the safe fallback message. The
  acceptance clients recorded zero console/page error.

### Physical cross-platform result

- The physical Windows laptop was unavailable on the first check, then became reachable on retry.
  It reported Windows 10 build `10.0.19044.7417`; an isolated new Edge 150 CDP profile was used.
  No existing browser profile, user credential, secret or VM fallback was used.
- Mac Mini Chrome 150/WebGPU connected at `127.0.0.1`; the physical laptop Edge/WebGL2 connected to
  the Mac LAN URL. LAN origin was supplied through the existing `ALLOWED_ORIGINS` runtime setting;
  no server/config source change was required.
- Both HUDs finished at 60 FPS. Asset ready time was 75.2 ms Mac / 924 ms Windows. Mac recorded no
  sub-30 interval; Windows recorded one 583.7 ms warm-up interval, below the 5,000 ms hard gate.
- Ten-second backward holds moved 6.79 m Mac / 6.00 m Windows with zero reversal and tail jitter;
  reconciliation stayed enabled and correction p95 was 0.00 m on both clients.
- Blocked light produced Health -2 / Guard -10; blocked heavies reached authoritative Guard break.
  Two KO rounds, winner/loser terminal states, match result, mutual rematch, reconnect and lobby/room
  cleanup passed. Both clients observed the same 42 unique ordered events with zero order, payload,
  event, resource or result mismatch and zero rejected message.
- Safe machine record: `tests/evidence/mk006b-2026-08-01.json`; seven retained screenshots are under
  `assets/fighters/kestrel-vale/evidence/`.

### Evidence-harness findings resolved

1. The first physical run connected both clients but the runner sampled the 750 ms Guard-break state
   only after a 950 ms attack wait. The runner now waits on the actual Guard decrease and captures
   Guard break immediately; server timing/tolerance/reconciliation were not changed.
2. A failed run left the camera-shake preference in `localStorage`, while the harness blindly clicked
   the toggle. It now sets and verifies explicit `off` then `on` states, making the camera-off proof
   deterministic without changing the product preference.

### Budgets, provenance and storage

- Strict validator: 17 binary files / `20,055,115 B`, below the `20,971,520 B` phase cap; largest
  file `6,706,722 B`; cumulative MK-006A + MK-006B binary payload `27,178,297 B`.
- Three embedded 1024² textures decode to exactly 12 MiB; source/GLB/geometry/material/bone/influence
  caps pass. One 1,662,411 B review sheet exceeds the soft 1 MiB target but stays below the 2 MiB
  hard cap and preserves readable evidence.
- `git lfs` is unavailable. Regular Git is accepted for this phase only; no LFS pointer exists and
  storage/LOD policy must be revisited before another roster-quality binary package.
- Checksum-only refresh produced 35 provenance entries. All required retained source, textures,
  scripts, export, renders, screenshots, reports and tool prerequisite have explicit origin/license/
  redistribution and exact SHA-256 coverage. Official/extracted/paid/credentialed/unknown-license
  content count is zero.

### Automated checks

| Check                                                        | Result                                                      |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| Full Blender build + independent retained-source reopen      | Pass                                                        |
| Provenance-only refresh                                      | Pass, 35 entries                                            |
| Frozen MK-006A validator                                     | Pass, 12 binaries / 7,123,182 B                             |
| MK-006B validator with evidence                              | Pass, 17 states / 17 binaries / 20,055,115 B                |
| `pnpm format:check`                                          | Pass                                                        |
| `pnpm lint`                                                  | Pass                                                        |
| `pnpm typecheck`                                             | Pass                                                        |
| `pnpm test`                                                  | Pass, 23 files / 81 tests                                   |
| `pnpm build`                                                 | Pass; existing Babylon lazy chunk warning remains non-fatal |
| `pnpm audit --audit-level high`                              | Pass, no known vulnerability                                |
| Installed dependency license metadata audit                  | Pass, 222 packages / zero missing license metadata          |
| JSON and repository-local Markdown links                     | Pass in contract suite                                      |
| Secret-like value scan                                       | Pass, no value found                                        |
| Binary/LFS and protected/out-of-scope asset scan             | Pass in contract/asset validators                           |
| `git diff --check`                                           | Pass                                                        |
| Server/protocol/game-core/config/lockfile/Railway scope diff | Empty                                                       |

`pnpm licenses list --json` could not use pnpm's missing local package-index file despite the
installed lockfile being complete. No install or dependency mutation was performed; the read-only
installed-manifest audit covered 222 unique package versions and found zero missing license metadata.

### Final scope / review state

- Final re-read of ALE-342 found no Owner comment beyond the Accepted/Frozen Description.
- No game-server, protocol, game-core/config, dependency/lockfile, Railway/deployment, other fighter,
  production arena, special/Energy/combo/finisher, full VFX/audio or protected-content change exists.
- Branch remains `agent/mk-006b-roster-fighter`; no commit, push, PR or merge was performed.
- Review stop condition is met. Publication begins only after a separate Accepted / Frozen review of
  this unchanged diff.
