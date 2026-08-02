# Implementation Plan: Camera Controls and Four-Fighter Roster MVP

**Branch**: `agent/mk-006c-camera-roster` | **Date**: 2026-08-01 | **Spec**: [spec.md](./spec.md)

**Input**: Linear ALE-344 / MK-006C, frozen Owner carry-over, and the validated specification in this directory.

## Summary

Replace the facing-follow camera with a Pointer-Lock third-person camera whose independent yaw/pitch drives continuous camera-relative movement and bounded attack-facing intent. Protect authority through protocol-v3 selection/profile contracts, shared deterministic locomotion, server-side startup-turn capping, and unchanged reconciliation. Only after automated camera/movement regressions and Owner control acceptance, extend the existing one-asset presentation seam into a four-entry original local roster, a pre-room character-select flow, instance-local palettes/procedural silhouette modules, bounded per-fighter basic profiles, and full two-client lifecycle evidence. Reuse the exact accepted Kestrel Vale GLB; add no new heavy Git binary, dependency, cloud storage, Railway configuration, or deployment.

## Technical Context

**Language/Version**: TypeScript 6.0.3 strict mode; Node.js 24–26; existing browser ESM workspace

**Primary Dependencies**: Existing React 19.2.8, Babylon.js 9.19.0, Fastify 5.11.0, `ws` 8.21.1, Zod 4.4.3, Vite 8.2.0, Vitest 4.1.10; no new package planned

**Storage**: Process-local sessions/rooms/matches; browser local preferences; environment-selected Mac Mini local asset workspace and second local backup; no database or cloud object store

**Testing**: Vitest unit/contract/server/integration/network suites; pure camera/pointer/input/state-machine tests; local asset validator; existing physical two-client evidence runner; Owner-visible manual control and visual review

**Target Platform**: Mac Mini Chrome/WebGPU host/instrumented path plus physical Windows Edge/WebGL2 for this accepted run; native interactive verdicts use direct physical MacBook Chrome and physical Windows Edge/Chrome under the permanent workflow rule

**Project Type**: Existing pnpm browser client + authoritative Node game server + shared pure packages + offline asset/evidence tooling

**Performance Goals**: Preserve 60 Hz authority, 20 Hz snapshots, 60 FPS target, no continuous sub-30 interval over five seconds, correction p95 ≤0.15 m, one source GLB fetch/load per scene cache, selected fighter ready before countdown

**Constraints**: Controls gate before roster; Pointer Lock desktop input; no hard lock; server-owned profile/turn/hit/result decisions; no tolerance inflation; one accepted heavy GLB reused; zero new heavy Git binary; regular-Git remaining hard headroom 916,405 B; no dependency/lockfile, Railway, Cloudflare, deployment, production arena, final special/Energy/combo/VFX/audio scope

**Scale/Scope**: Two clients, one two-seat room, four original roster definitions, two palettes each, one shared heavy source asset, four lightweight presentation modules, bounded basic profiles, one local asset workspace/backup contract

## Constitution Check

_GATE: Passed before research and re-checked after design._

The repository constitution remains an unratified template. Effective gates are `AGENTS.md`, `docs/development-workflow.md`, ALE-344/latest Owner comments, the GDD/architecture/ADRs, and frozen MK-005/MK-006A/MK-006B packages.

| Gate                              | Result | Evidence                                                                                                                                  |
| --------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Canonical scope and unknowns      | PASS   | ALE-344 is Frozen and resolves input, roster, authority, platform, storage, and stop boundaries; assumptions are explicit in `spec.md`    |
| Full SpecKit for high-risk work   | PASS   | specify → clarify → plan → tasks precede implementation; control and manual gates are explicit                                            |
| Controls before roster            | PASS   | Tasks stop after automated control regressions and require Owner playtest before roster files change                                      |
| Minimal related changes           | PASS   | Existing stack/boundaries are evolved; no service, dependency, production arena, deployment, or unrelated refactor                        |
| Server authority and valid misses | PASS   | Protocol sends intent; server validates selection/profile, caps startup turn, and retains hit/damage/result ownership                     |
| Rights and binary safety          | PASS   | Four original identities, one existing accepted GLB, procedural lightweight modules, full provenance, no new heavy Git binary             |
| Verification proportional to risk | PASS   | TDD, complete regressions, manual Owner gate, environment-classified Mac Mini plus physical Windows evidence, asset/security/scope audits |
| Publication gate                  | PASS   | Implementation stops at review; no commit/push/PR/merge until an unchanged-diff Accepted/Frozen review                                    |

**Post-design re-check**: PASS. Protocol v3 is an intentional incompatible boundary for mandatory selection/profile fields, not a service or authority change. A shared heavy source plus data-driven silhouette modules is the only approach that meets four-fighter local MVP and the zero-new-heavy-binary constraint simultaneously. No unresolved clarification or constitution violation remains.

## Project Structure

### Documentation (this feature)

```text
specs/007-camera-roster-mvp/
├── spec.md
├── plan.md
├── tasks.md
├── research.md
├── data-model.md
├── quickstart.md
├── camera-controls.md
├── input-map.md
├── locomotion-tuning.md
├── roster-design.md
├── character-select.md
├── local-asset-storage.md
├── test-report.md
├── traceability.md
├── known-limitations.md
├── contracts/
│   └── camera-roster-protocol.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
apps/web/src/
├── app/App.tsx
├── app/CharacterSelectView.tsx
├── input/
│   ├── camera-controller.ts
│   ├── combat-input.ts
│   ├── pointer-lock-telemetry.ts
│   ├── pointer-lock.ts
│   └── movement-input.ts
├── game/
│   ├── primitive-scene.ts
│   ├── fighter-definition.ts
│   ├── fighter-asset-loader.ts
│   ├── fighter-animation-controller.ts
│   ├── fighter-presentation.ts
│   ├── roster-definition.ts
│   ├── fighter-silhouette.ts
│   └── character-preview-scene.ts
└── net/
    ├── network-client.ts
    └── replica/client-replica.ts

apps/game-server/src/
├── server.ts
├── lobby/room-registry.ts
└── match/
    ├── match-scheduler.ts
    └── combat-system.ts

packages/
├── game-config/src/index.ts
├── game-core/src/index.ts
├── protocol/src/index.ts
└── observability/src/evidence.ts

apps/web/public/assets/roster/
└── mk006c-roster.json

assets/roster/
├── mk006c-local-assets.json
└── mk006c-provenance.json

tools/assets/
└── verify-local-roster-assets.mjs

tests/
├── contract/
├── integration/
└── evidence/
```

**Structure Decision**: Extend the accepted seams. Pure camera/input/selection math stays browser-testable; deterministic movement/attack-facing geometry stays in `game-core`; bounded profile facts stay in `game-config`; protocol v3 carries selection and validated profile identity; mutable authority stays server-side; heavy art remains one existing asset plus local-only workspace copies; visual differences are lightweight client presentation only.

## Delivery Phases

### Phase 0 — Research and frozen contracts

1. Freeze Pointer Lock lifecycle, capture-click suppression, camera math/tuning envelope, input mapping, attack-start turn rule, selection lifecycle, four identities, profile bounds, binary/local-storage policy, and protocol-v3 compatibility.
2. Add pure failing tests for Pointer Lock, yaw/pitch smoothing/bounds, obstruction distance, camera-relative WASD, mappings, attack-facing cap, and prediction/reconciliation parity.

### Phase 1 — Blocking control baseline

1. Implement the pure camera controller and Pointer Lock state adapter.
2. Replace the frozen-facing movement basis with continuously camera-relative input and independent camera-facing intent.
3. Integrate yaw/pitch orbit camera, shoulder/height/distance settings, obstruction probe foundation, sensitivity UI, and current camera-shake setting.
4. Remap locked inputs to LMB light, RMB hold block, `E` heavy, and native Escape release; clear held state on blur/real loss without application-triggered lock exit, and expose development lock/vector telemetry.
5. Add protocol/core support for authoritative bounded attack-start facing and pass all camera/movement/input regressions with reconciliation enabled.
6. Start an isolated control-gate build and stop for Owner manual acceptance. No roster implementation begins before that response.

### Phase 2 — Locomotion remediation

1. Drive bounded playback from authoritative planar velocity without restarting loops for rate-only changes.
2. Give clear translational semantics priority over turn, add low-speed hysteresis, and deduplicate one-shot action/event/tick identity.
3. Preserve in-place clips and server-owned root anchors; pass animation/replica regressions before adding roster definitions.

### Phase 3 — Roster and selection contracts

1. Bump the incompatible wire contract to v3 and add strict fighter/palette IDs to create/join/participant/room/snapshot state.
2. Add bounded four-profile configuration and use it for authority and local prediction.
3. Add the four-entry roster manifest, provenance/storage manifests, pure selection state machine, mirror rule, invalid/fallback behavior, and red tests.

### Phase 4 — Four original fighters and character select

1. Reuse one cached accepted Kestrel GLB and create four independent instances with data-driven proportions, original procedural silhouette modules, palette/value pairs, and slot markers.
2. Add the fighting-game card grid, actual local 3D preview, palette selection, confirmation, create/find/join flow, and opponent lock-in display.
3. Load/resolve both selected fighters before countdown, preserve selections through reconnect/rematch, and return to select after deliberate lobby return.

### Phase 5 — Gameplay differentiation

1. Apply each server-owned movement/turn/basic-attack profile and client prediction-compatible movement facts.
2. Reject unsafe profile/config mismatch and keep all prior hit/resource/result behavior deterministic.

### Phase 6 — Local storage, evidence, and review

1. Populate and verify the environment-selected local primary/backup workspace from declared checksums without committing duplicates.
2. Run all automated checks, complete Mac/WebGPU + physical Windows/WebGL2 selection/mirror/full-match/rematch/reconnect/fallback evidence, and record performance/visual findings.
3. Update only actual living GDD/architecture/context/ADR/log/traceability behavior, inspect the complete diff and binaries, run read-only SpecKit consistency analysis, update ALE-344, and stop at review without publication.

## Complexity Tracking

No constitution violation is accepted. Protocol v3 is required because old clients cannot safely interpret selected fighter/profile state. Four client presentation definitions share one existing heavy source to respect the exhausted Git budget; their differences are bounded procedural modules and config, not a new renderer, asset service, or gameplay subsystem.
