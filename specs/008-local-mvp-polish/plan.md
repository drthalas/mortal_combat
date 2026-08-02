# Implementation Plan: Production Arena and Local MVP Polish

**Branch**: `agent/mk-006d-local-mvp-polish` | **Date**: 2026-08-02 | **Spec**: [spec.md](./spec.md)

**Input**: Linear ALE-347 / MK-006D and the validated feature specification in this directory.

## Summary

Turn the accepted MK-006C four-fighter LAN slice into one cohesive local MVP without changing gameplay authority. Build the original Broken Meridian arena from strict text manifests and procedural Babylon.js geometry; centralize authoritative presentation identities so bounded VFX, deterministic original Web Audio, animation, and UI consume the same deduplicated facts; add a real readiness/preload and polished match flow; improve transition policy without root motion; and prove the complete best-of-three lifecycle on physical MacBook Chrome and physical Windows Edge/Chrome. Add no dependency, protocol change, protected content, deployment configuration, or new regular-Git binary.

## Technical Context

**Language/Version**: TypeScript 6.0.3 strict mode; Node.js 24–26; browser ESM

**Primary Dependencies**: Existing React 19.2.8, Babylon.js 9.19.0, Fastify 5.11.0, `ws` 8.21.1, Zod 4.4.3, Vite 8.2.0, Vitest 4.1.10; native Web Audio; no new package

**Storage**: Process-local room/match state; bounded browser preferences; tracked JSON/provenance; ignored checksummed Mac Mini primary/backup roots for heavy working evidence/assets; no database or cloud

**Testing**: Vitest unit/contract/server/integration/network suites; manifest/provenance/security validators; two-client evidence runner; Mac Mini automation; direct Owner playtest on physical MacBook Chrome and physical Windows Edge/Chrome

**Target Platform**: Mac Mini LAN host; Chrome/WebGPU on physical MacBook; Edge or Chrome/WebGL2 on physical Windows laptop; WebGL2 fallback on supported clients

**Project Type**: Existing pnpm browser client + authoritative Node game server + shared pure packages + local evidence/asset tooling

**Performance Goals**: 60 FPS target per physical client; no continuous sub-30 FPS interval over five seconds; match-ready p95 at most 15 seconds; bounded draw/material/particle/voice counts; preserve 60 Hz simulation and 20 Hz snapshots

**Constraints**: Existing protocol v3 and server authority unchanged; VFX/audio/presentation never decide gameplay; full four-fighter lifecycle; 0 new regular-Git binary bytes; remaining legacy binary headroom 916,405 B is a stop threshold, not an allowance; no protected assets, paid services, Railway, Cloudflare, deployment, or cloud migration

**Scale/Scope**: Two physical clients, one two-seat room, four existing fighters and two palettes, one original 16×10 m arena, one presentation map, one synthesized audio package, one best-of-three match/rematch/reconnect/return flow

## Constitution Check

_GATE: Passed before research and re-checked after design._

The repository constitution remains an unratified template. Effective gates are `AGENTS.md`, `docs/development-workflow.md`, ALE-347, the living GDD/architecture/ADRs, and frozen MK-005 through MK-006C artifacts.

| Gate                         | Result | Evidence                                                                                                                          |
| ---------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Canonical scope and unknowns | PASS   | ALE-347 fixes the arena, audio/VFX, presentation, evidence, storage, and stop boundaries; no Owner comments were present at start |
| Full SpecKit                 | PASS   | specify → clarify → plan → tasks precede implementation; checklist is complete                                                    |
| Minimal architecture change  | PASS   | Existing client presentation seams, server snapshots, protocol v3, and config authority are reused                                |
| Server authority             | PASS   | Effects consume read-only authoritative identities and cannot mutate simulation, resources, hits, rounds, or results              |
| Rights and binary safety     | PASS   | Original procedural arena and deterministic project-authored audio use text contracts; 0 new Git binaries                         |
| Physical evidence            | PASS   | Mac Mini is host/automation only; final verdict requires direct physical MacBook and Windows clients                              |
| Verification                 | PASS   | TDD, full regressions, asset/security/scope audits, performance evidence, and Owner verdict are explicit                          |
| Publication gate             | PASS   | Work stops at review; publication begins only after unchanged-diff Owner and Review ChatGPT acceptance                            |

**Post-design re-check**: PASS. The design adds client-only modules and small JSON/Markdown contracts. It does not require a new service, dependency, protocol revision, gameplay rule, heavy asset, or cloud system. No unresolved clarification remains.

## Project Structure

### Documentation (this feature)

```text
specs/008-local-mvp-polish/
├── spec.md
├── plan.md
├── tasks.md
├── research.md
├── data-model.md
├── quickstart.md
├── arena-design.md
├── vfx-map.md
├── audio-map.md
├── presentation-polish.md
├── budgets.md
├── local-asset-storage.md
├── test-report.md
├── traceability.md
├── known-limitations.md
├── contracts/local-mvp-presentation.md
└── checklists/requirements.md
```

### Source Code (repository root)

```text
apps/web/src/
├── app/App.tsx
├── game/
│   ├── primitive-scene.ts
│   ├── arena-definition.ts
│   ├── arena-builder.ts
│   ├── presentation-definition.ts
│   ├── presentation-event-map.ts
│   ├── fighter-presentation.ts
│   └── fighter-animation-controller.ts
└── audio/
    ├── audio-definition.ts
    ├── audio-synthesis.ts
    └── audio-engine.ts

apps/web/public/assets/
├── arena/broken-meridian/manifest.json
├── audio/mk006d-audio.json
└── presentation/mk006d-presentation.json

assets/
├── arena/broken-meridian/provenance.json
├── audio/mk006d-provenance.json
└── local/mk006d-local-assets.json

packages/observability/src/evidence.ts
tools/assets/validate-mvp-assets.mjs
tests/{contract,evidence,integration}/
docs/{architecture.md,context-map.md,game-design-document.md,implementation-log.md,decisions/}
```

**Structure Decision**: Keep mutable gameplay in the accepted server/core packages and make the new arena/audio/VFX/UI work a client presentation layer. Arena, audio, and cue definitions are strict text manifests validated both at build/test time and runtime. The existing scene owns Babylon resources; App owns audio unlock/settings and authoritative phase delivery; pure modules remain unit-testable.

## Delivery Phases

### Phase 0 — Frozen contracts and red tests

1. Freeze Broken Meridian bounds, collision-free decoration, presentation event identities, audio recipes/settings, animation priorities, budgets, and evidence schema.
2. Add failing tests for manifests/provenance, arena boundary agreement/fallback, exact-once cue mapping, audio synthesis/unlock/settings/fallback, transitions, readiness, telemetry, and evidence.

### Phase 1 — Arena and environment

1. Add strict arena definition validation against authoritative half-width/depth.
2. Replace inline prototype floor/rails with a disposable procedural arena builder: readable combat floor, visible boundary, skyline landmarks, non-colliding background depth, bounded lighting, atmosphere, and coherent fallback.
3. Expose readiness, identity, bounds, mesh/material/draw/GPU estimates, and fallback telemetry.

### Phase 2 — Unified authoritative presentation

1. Define one pure mapping from authoritative event/phase identities to VFX, audio, animation, and UI cues.
2. Preserve one deduplication ledger across repeated snapshots, reconnect, and rematch; distinguish block, Guard break, hit weight, KO, countdown, FIGHT, and result.
3. Extend procedural effects with roster accents and strict lifetime/screen/shake/hit-stop bounds.

### Phase 3 — Original safe audio

1. Validate the text audio manifest/provenance and synthesize canonical mono PCM in memory from fixed project-authored recipes.
2. Add one browser AudioEngine with user-gesture unlock, bounded music/SFX voice pools, safe silence fallback, and local master/music/SFX/mute settings.
3. Drive combat/result audio from the unified authoritative map and rate-limited footsteps from authoritative locomotion facts; keep UI actions client-local.

### Phase 4 — UI and animation polish

1. Add a real load/readiness/fallback state while networking continues.
2. Refine selection, intro, HUD, connection/reconnect, round/match result, rematch, and return hierarchy; move prototype telemetry behind development/details surfaces without breaking selectors.
3. Add explicit transition priority/interruption/eased blend policy, keep stable locomotion loops, preserve KO readability before terminal outcome, and prohibit root displacement.

### Phase 5 — Evidence and local MVP review

1. Extend evidence types/schema/runner for exact build, arena, presentation, audio, settings, performance, asset, and physical route facts.
2. Run the full automated suite and Mac Mini LAN smoke.
3. Run the complete direct physical MacBook Chrome + Windows Edge/Chrome scenario, all four fighters/palettes/mirror/full match/rematch/reconnect/return/fallback, and record Owner qualitative verdict.
4. Update living GDD, architecture, context map, implementation log, ADR, traceability, known limitations, and ALE-347; stop at `Ready for Review`, `Needs Fix`, or `Blocked`.

## Complexity Tracking

No constitution violation is accepted. Procedural content is an intentional binary-budget solution, not a replacement engine or asset pipeline. A unified presentation identity fan-out is smaller and safer than independent VFX/audio/UI watchers because it proves exact-once behavior under repeated snapshots and reconnect.
