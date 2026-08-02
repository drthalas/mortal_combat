# Technical Architecture

**Status**: Accepted / Frozen under ALE-337; implementation extensions through the local MVP MK-006D slice under ALE-338/ALE-339/ALE-340/ALE-342/ALE-344/ALE-347
**Date**: 2026-07-31
**Detailed package**: [`specs/002-technical-architecture`](../specs/002-technical-architecture/)

## Decision Summary

- Browser runtime: Babylon.js with WebGPU preferred and WebGL2 fallback; React/DOM outside the scene for lobby/HUD/settings/errors.
- Language/runtime: strict TypeScript; Node.js Active LTS when implementation begins.
- Network: server-authoritative 60 Hz simulation over WSS, 20 Hz snapshots, bounded local movement prediction/reconciliation and remote interpolation.
- Railway: separate web-client and single-replica always-on game-server services; lobby co-located as a logical module.
- Persistence: none for technical MVP; Redis/PostgreSQL deferred.
- Repository: implemented `pnpm` workspace with `apps/web`, `apps/game-server`, `packages/game-core`, `packages/protocol`, `packages/game-config` and test zones.

MK-004 implements the primitive guest/room/movement/reconnect subset. MK-005 adds the first server-authoritative light/heavy/block combat loop, waiting-arena flow, best-of-three lifecycle, fighting UI shell and reconnect-safe combat events. MK-006A proves the technical asset pipeline; MK-006B replaces its runtime mannequin with one original roster-quality fighter and presentation-only feedback. MK-006C adds exact-canvas Pointer Lock, camera-relative controls, four original local-MVP definitions, pre-room character selection, bounded per-fighter basic profiles, and a local primary/backup asset policy while reusing the one accepted heavy source. MK-006D adds the procedural Broken Meridian local-MVP arena, environment, authoritative presentation mapping, deterministic original Web Audio package, UI/settings polish, transition remediation, and expanded evidence telemetry without changing protocol v3, config `mk006c-v2`, server combat, or dependencies. Energy/special systems, unique heavy sources for the other identities, persistence, public load targets, and Railway topology remain unimplemented.

## Runtime Boundaries

The browser owns input collection, camera, animation, audio, VFX and display. The server owns guest identity, rooms, legal inputs, movement bounds, hits, resources, round/match lifecycle and results. Shared game core is fixed-step and imports no Babylon.js, React, DOM, HTTP, WebSocket or Railway code. MK-005 implements Health and Guard authority; Energy remains a later product system.

See [runtime-boundaries.md](../specs/002-technical-architecture/contracts/runtime-boundaries.md).

## Data and API

- Stable opaque session, room, participant, team, match and event IDs.
- Versioned WebSocket protocol with explicit compatibility rejection; MK-006C uses protocol major version 3 because create/join, participant, room-summary and snapshot state now require fighter/palette selection.
- Client commands express intent only; snapshots and combat events are authoritative.
- Movement and combat use independent monotonically sequenced command streams. The browser bounds outstanding predicted movement commands to the accepted input burst, while the server retains its existing validation/rate limits.
- Combat events carry server-issued IDs, event sequences and ticks; reconnect resumes from a full snapshot plus an event watermark and never re-applies an observed effect.
- Initial JSON encoding stays observable; binary high-frequency encoding is allowed only after measured budget failure.
- Fighter labels/assets are replaceable configuration. Initial roster: Sub-Zero, Scorpion, Raiden and Kitana, under the project’s legal/provenance constraints.
- The implemented local-MVP roster namespace is `mk006c-roster-v1`: Aster Rime, Kestrel Vale, Orun Coil and Sena Gale. It is an original replaceable validation set and does not silently supersede the separate first-family Railway product roster decision.

See [data-model.md](../specs/002-technical-architecture/data-model.md) and [network-protocol.md](../specs/002-technical-architecture/contracts/network-protocol.md).

## Security and Privacy

TLS/WSS, exact Origin allowlist, schema/size/rate/sequence validation, server authority, short-lived match-bound one-use reconnect claims, no secrets in clients, redacted structured logs and abuse tests form the private-MVP baseline. Display names are presentation, not identity.

## Observability and Error Handling

Every connection/session/room/match has correlation-safe IDs. Logs include build/protocol/config, tick/event-loop health, connection state, disconnect reasons, network observations and validation classes, never secrets. Clients receive stable recoverable errors for stale/full rooms, incompatible builds, reconnect expiry, service restart, unsupported graphics and asset failure.

## Performance and Testing

Target 60 FPS, sustained 30 FPS floor, 60 Hz server tick, 20 Hz snapshots, support through 100 ms RTT/2% loss. The MK-005 physical run observed 60 FPS on Mac/Windows and 59.98/19.99 Hz server rates; a seeded application-frame harness completed a KO round at 104.74 ms observed RTT with configured 2% loss. Detailed budgets and failure rules are in [performance-budget.md](../specs/002-technical-architecture/performance-budget.md); planned automated/manual/two-client evidence is in [test-matrix.md](../specs/002-technical-architecture/test-matrix.md).

## Deployment

No deployment is performed in MK-003. A later authorized phase connects both Railway services to GitHub, waits for CI before `main` autodeploy, configures generated/custom domains, secrets and health checks, and validates active/idle WSS soak plus restart UX. Process restart ends active matches unless Owner changes the ephemeral-state decision.

## Decisions

- [ADR-0002 — Babylon.js runtime](./decisions/ADR-0002-browser-runtime-babylonjs.md)
- [ADR-0003 — Authoritative network](./decisions/ADR-0003-authoritative-network-model.md)
- [ADR-0004 — Railway topology](./decisions/ADR-0004-railway-mvp-topology.md)
- [ADR-0005 — Shared locomotion and authoritative combat](./decisions/ADR-0005-shared-locomotion-authoritative-combat.md)
- [ADR-0006 — Versioned Blender fighter pipeline](./decisions/ADR-0006-versioned-blender-fighter-pipeline.md)
- [ADR-0007 — First roster-fighter presentation pipeline](./decisions/ADR-0007-first-roster-fighter-presentation-pipeline.md)
- [ADR-0008 — Camera intent, local roster, and local asset workspace](./decisions/ADR-0008-camera-roster-local-assets.md)
- [ADR-0009 — Local MVP arena, authoritative presentation, and original audio](./decisions/ADR-0009-local-mvp-presentation-pipeline.md)

## MVP Sequence

Repository shell → deterministic shared core/protocol → primitive physical two-client movement → playable authoritative 1×1 combat → test-fighter pipeline → one roster-quality fighter proof → original four-definition local roster/select proof → unique roster assets and arena presentation → Railway validation → evidence package. Future 2×2/3×3 is shape-compatible but not implemented.

See [roadmap.md](../specs/002-technical-architecture/roadmap.md) and [risk-register.md](../specs/002-technical-architecture/risk-register.md).

## MK-004 implementation evidence

- Workspace paths and strict package boundaries now exist as planned.
- The browser uses lazy-loaded Babylon.js with Mac WebGPU and physical Windows WebGL2 evidence.
- The server owns bounded movement at an observed 59.83 Hz and publishes snapshots at 19.94 Hz.
- Input uses monotonically sequenced intent, a bounded queue, latest-command coalescing per tick, and a 60/s token bucket with capacity 90.
- The client predicts/replays acknowledged inputs, measures correction magnitude, time-syncs from ping/pong, and interpolates remote state at 100 ms.
- One-use reconnect claims remain process-local, rotate on resume, and expire after 30 seconds; a 5-second grace status is visible.

See [MK-004 test report](../specs/003-primitive-network-slice/test-report.md) and [traceability](../specs/003-primitive-network-slice/traceability.md). No deployment was performed.

## MK-005 implementation evidence

- Camera-relative input freezes one normalized world-space basis for the active key combination. This removes the camera/facing feedback loop found in MK-004 while preserving camera-relative semantics between input gestures.
- Authority and prediction share position, velocity, facing and angular velocity plus bounded linear/angular acceleration and deceleration. Reconciliation stays enabled and restores the full locomotion state before replay.
- Remote facing interpolation follows the signed shortest arc. The physical Mac/Windows run recorded ten-second backward holds with zero direction reversals and zero tail jitter; correction p95 was `0.00 m` on both clients.
- The host enters a movable waiting arena immediately. The second join resets both spawns and starts one authoritative `3 → 2 → 1 → FIGHT` transition.
- The server owns light/heavy phase timing, range/arc checks, block/Guard, KO, 90-second timer, sudden death, first-to-two score, rematch and event IDs. Clients present snapshots/events but never submit trusted hits or damage.
- Client-side movement backpressure prevents browser transport buffering from flushing illegal command bursts; the server tolerance and reconciliation thresholds were not increased or disabled. The final physical run recorded zero rejected messages.
- A physical Mac Mini Chrome/WebGPU plus Windows Edge/WebGL2 run completed block, two KO rounds, match result, mutual rematch, reconnect and lobby cleanup with 35 identical unique events and no ordering/payload mismatch.

See [MK-005 test report](../specs/004-playable-combat/test-report.md), [network evidence](../specs/004-playable-combat/network-evidence.md), and [traceability](../specs/004-playable-combat/traceability.md). No dependency, final content, Railway configuration or deployment is added by MK-005.

## MK-006A implementation evidence

- An official checksum-pinned portable Blender 4.5.12 LTS workflow runs repository-owned scripts from factory startup with no MCP/add-on/network/secret surface and writes only declared prototype outputs.
- One original `prototype-vanguard` source proves mesh cleanup, four-region PBR materials, a 20-bone humanoid rig, clean weights, fourteen in-place actions, embedded GLB export, machine validation, provenance and review renders.
- The `811,400 B` GLB contains one logical skinned mesh / four primitives, three embedded 512 maps, one skin and all thirteen gameplay semantics plus one validation action. The full retained binary package is `7,123,182 B` and uses regular Git without LFS.
- The browser validates a same-origin manifest, deduplicates one scene-local asset load, creates independent fighter instances/playback/material variants, drives presentation from existing authoritative state/events, and keeps the capsule as loading/error fallback.
- Mac Mini Chrome 150/WebGPU and the explicitly allowed Windows VM Edge 150/WebGL2 fallback each rendered two instances at 60 final FPS, observed all thirteen semantic states, and completed the unchanged authoritative match/reconnect/cleanup flow with zero event mismatch.
- Clean Blender exports are semantically stable but not guaranteed byte-identical. The exact cross-platform-tested GLB is checksum-pinned, and a byte-different rebuild intentionally requires renewed evidence.

See [MK-006A test report](../specs/005-test-fighter-pipeline/test-report.md), [asset contract](../specs/005-test-fighter-pipeline/contracts/fighter-asset.md), and [traceability](../specs/005-test-fighter-pipeline/traceability.md). No server/protocol/config, dependency/lockfile, final roster/arena, Railway, or deployment change is added by MK-006A.

## MK-006B implementation evidence

- A separate bounded Blender workflow creates original `kestrel-vale` source, three 1024² PBR
  atlases, five review sheets, a 39-bone/38-deform-bone rig, 17 runtime actions plus one validation
  action, a strict manifest/report, and a self-contained GLB without changing frozen MK-006A output.
- The `3,086,704 B` GLB contains one skinned mesh, four primitives/materials, 17,768 triangles,
  10,654 exported vertices, three embedded images, and zero external buffer/image reference. All
  gameplay clips are in place; server snapshots/events continue to own transforms and outcomes.
- The browser loads the exact GLB once and creates two isolated animation/material/marker instances.
  Event-sequence deduplication drives compact hit sparks/block cues, ≤70 ms animation-only hold,
  ≤0.08 m non-stacking camera shake with a persistent off preference, and metadata-only audio hooks.
- Physical Mac Mini Chrome/WebGPU and Windows laptop Edge/WebGL2 each observed all 17 semantics,
  one load/fetch and two instances. Both HUDs settled at 60 FPS; Windows recorded only 583.7 ms below
  30 FPS during warm-up. Forty-two authoritative events, results, rematch and reconnect matched with
  zero cross-client/resource/result mismatch.
- The full MK-006B binary diff is `20,055,115 B` under its 20 MiB gate; 35 provenance records cover
  every retained content class and dependency. Regular Git remains accepted only for this phase.

See [MK-006B test report](../specs/006-roster-quality-fighter/test-report.md),
[asset contract](../specs/006-roster-quality-fighter/contracts/roster-fighter-contract.md), and
[traceability](../specs/006-roster-quality-fighter/traceability.md). No server/protocol/config,
dependency/lockfile, other fighter, production arena, Railway, or deployment change is added.

## MK-006C implementation evidence

- The browser owns an independent smoothed yaw/pitch camera. The exact arena canvas owns native Pointer Lock; look consumes only `movementX/movementY`, clears Babylon built-in inputs, never substitutes Pointer Capture, and does not release on blur/visibility/leave/button/boundary signals. Native Escape and real browser loss clear held gameplay input and expose the resume overlay.
- Every W/S/A/D sample derives normalized world movement from horizontal camera yaw only. Camera intent is separate from translation and feeds only a server-validated attack-start turn capped at `12°`; no target identifier, hard lock or guaranteed hit was added. Prediction, server simulation and reconciliation retain the shared deterministic transition and unchanged correction evidence gate.
- Config identity `mk006c-v2` contains the exact bounded `mk006c-roster-v1` profiles. Protocol v3 requires stable fighter/palette IDs in create/join and reproduces the locked selection through room summaries, participants, snapshots, reconnect and rematch. The server remains the sole authority for profile acceptance, movement, attack geometry, resources, KO and result.
- The browser loads one accepted Kestrel Vale source once per scene cache and creates four original definitions using instance-local proportions, palettes, procedural non-colliding silhouette modules, mirror markers, animation/effect state and disposal. A reusable actual-GLB preview is guarded against stale asynchronous requests; invalid runtime content resolves to a playable capsule fallback.
- A versioned local manifest declares the exact source/runtime bytes, checksums, provenance IDs and future object keys. A non-destructive tool verifies or atomically repairs two distinct environment-selected local roots, rejects unsafe/root/home/repository/identical/symlink paths, reports no absolute paths, and introduces no runtime cloud dependency.
- Mac Chrome/WebGPU plus the physical Windows laptop Edge/WebGL2 covered every identity/palette, distinct and identical-palette mirrors, full Aster/Orun match, rematch, reconnect, return and fallback. Both ended at 60 FPS, correction p95 was `0 m`, all 42 authoritative combat events matched, and the longest sub-30 interval was 478.3 ms on Windows warm-up.

See [MK-006C test report](../specs/007-camera-roster-mvp/test-report.md), [protocol contract](../specs/007-camera-roster-mvp/contracts/camera-roster-protocol.md), [local asset policy](../specs/007-camera-roster-mvp/local-asset-storage.md), and [traceability](../specs/007-camera-roster-mvp/traceability.md). No dependency/lockfile, new heavy binary, protected content, production arena, special/Energy system, Railway/Cloudflare configuration, deployment, or publication is added.

## MK-006D implementation evidence

- A strict arena manifest binds Broken Meridian to the existing authoritative `8 m × 5 m` half-bounds. The browser constructs an original procedural floor, exact visible boundary, calibration landmarks, distant non-colliding ruins, storm horizon, hemispheric/directional lighting, fog, and a coherent minimal fallback. No decoration changes collision, movement, spawn, attack geometry, or camera authority.
- A strict presentation manifest maps existing authoritative combat event sequences and phase/tick identities to bounded light/heavy/block/Guard-break/countdown/FIGHT/KO/result/victory/defeat/reset effects. One ledger suppresses repeated snapshots and reconnect replay; active effects, hit hold, and camera shake remain capped and observable.
- A strict original-audio manifest contains fifteen numeric synthesis recipes. Canonical Int16 PCM checksums validate `343,540 B` of decoded mono audio while committing `0 B` of encoded audio. One gesture-unlocked engine owns UI and match playback, master/music/SFX buses, mute, voice caps, persistence, lifecycle telemetry, and silence fallback. After Owner rejected the noise bed, audio `1.1.0` makes arena ambience explicit zero-gain/non-looping silence. Match/lobby/disconnect paths stop and disconnect every source; visibility pauses; App unmount, `pagehide`, and `beforeunload` also close the AudioContext. No oscillator, media element, audio interval, or hidden scheduled loop exists.
- The scene reports arena inventory, audio state, presentation identities, and bounded frame-time samples. Animation crossfades use eased transitions, and KO remains readable before terminal victory/defeat selection; runtime root motion and server timing are unchanged.
- MK-006D adds no dependency/lockfile, protocol/config/server-authority change, heavy binary, Railway/Cloudflare configuration, or deployment. Mac Mini automation is not final physical evidence; direct MacBook Chrome, physical Windows Edge/Chrome, and Owner verdict remain the review gate.

See [MK-006D plan](../specs/008-local-mvp-polish/plan.md), [presentation contract](../specs/008-local-mvp-polish/contracts/local-mvp-presentation.md), [test report](../specs/008-local-mvp-polish/test-report.md), and [traceability](../specs/008-local-mvp-polish/traceability.md).
