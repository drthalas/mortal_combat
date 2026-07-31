# Implementation Plan: Technical Architecture and MVP Plan

**Branch**: `agent/mk-003-technical-architecture` | **Date**: 2026-07-31 | **Spec**: [spec.md](./spec.md)

**Input**: ALE-337, the Accepted MK-002 product baseline, and the Owner roster decision of 2026-07-31 17:02 UTC.

**Phase boundary**: Documentation and architecture only. This plan does not authorize application scaffolding, dependency installation, deployment, `implement`, commit, push, or merge.

## Summary

Use a TypeScript browser/server monorepo with Babylon.js for the 3D client, DOM/React for shell and accessible UI, and a Node.js authoritative game service over WebSocket. The server runs a fixed 60 Hz combat simulation, emits 20 Hz snapshots and reliable events, predicts only bounded local movement, interpolates remote state, and reconciles to server truth. Lobby and room coordination remain logical modules in the same single-replica service for the MVP. Railway later hosts a web-client service and an always-on game-server service; rooms and guest sessions remain ephemeral, so Redis/PostgreSQL are deliberately deferred.

The implementation roadmap proves the network path with primitive geometry and two real clients before expanding roster, arena, VFX, finishers, or future team modes.

## Technical Context

**Language/Version**: TypeScript in strict mode; browser JavaScript and the Node.js Active LTS available when implementation begins, pinned by lockfile and toolchain file.

**Primary Dependencies**: Babylon.js; React for non-scene UI; Vite; Fastify for HTTP/health; `ws` for WebSocket transport; a schema validator selected during scaffold from a benchmarked shortlist. No dependency is installed in MK-003.

**Storage**: In-memory guest, room, reconnect, and match state for the MVP. No Redis/PostgreSQL until a multi-replica, account, history, or cross-restart recovery requirement is accepted.

**Testing**: Vitest unit/property/contract tests; Playwright browser end-to-end; deterministic simulation fixtures; two-client physical-device acceptance; later Railway smoke and synthetic network impairment.

**Target Platform**: Desktop browsers on Windows and macOS. Preferred renderer is WebGPU with supported WebGL2 fallback. Server target is a Railway Linux service.

**Project Type**: Browser 3D client plus authoritative real-time web service in a workspace monorepo.

**Performance Goals**: 60 FPS target, sustained 30 FPS floor; 60 Hz authoritative tick; 20 Hz snapshots; supported playtest envelope at up to 100 ms RTT and 2% packet loss.

**Constraints**: Browser-only client, WebSocket-compatible Railway deployment, guest sessions, network-first 1×1, no official extracted assets, four Accepted fighters, one arena, data-driven tuning, future 2×2/3×3 extensibility without current implementation.

**Scale/Scope**: Private/family technical MVP; one process and one replica initially; two participants per active match, with collection-based contracts capacity-tested on paper for six; no account/progression persistence.

## Constitution Check

The project constitution is still an unratified template. The effective gates are `AGENTS.md`, `docs/development-workflow.md`, the current Linear Description, and Accepted Owner comments.

| Gate | Pre-research result | Post-design result |
|------|---------------------|--------------------|
| Canonical requirements come from Linear and Owner comments | Pass | Pass; OD-010 is recorded in traceability |
| Unknowns are explicit, not invented | Pass | Pass; residual decisions are in `open-questions.md` and risks |
| Large work uses Full SpecKit | Pass | Pass; specify → clarify → plan → tasks artifacts exist |
| Architecture choices use ADRs | Pass | Pass; ADR-0002 through ADR-0004 |
| Minimal scope, no speculative implementation | Pass | Pass; proposal paths only, no source/manifests/deploy |
| Tests/evidence are planned before completion claims | Pass | Pass; test matrix and evidence IDs are defined |
| No commit/push/merge without permission | Pass | Pass; none performed |

No complexity exception is required.

## Architecture Overview

```mermaid
flowchart LR
    subgraph Browser["Desktop browser"]
        UI["DOM / React shell + HUD"]
        Game["Babylon.js presentation and input"]
        Replica["Predicted local + interpolated remote replica"]
    end
    subgraph Railway["Railway project"]
        Web["Web client service"]
        Server["Authoritative game service"]
        Lobby["Lobby / room module"]
        Sim["Shared-core simulation"]
    end
    Web --> Browser
    UI <--> Game
    Game <--> Replica
    Replica <-->|"WSS: versioned commands, snapshots, events"| Server
    Server --> Lobby
    Server --> Sim
    Lobby --> Sim
```

The browser never decides identity, legal actions, hits, resources, round results, or room transitions. Shared core is engine-independent and imported by server and client prediction/tests. Presentation may consume shared value types but shared core cannot import Babylon.js, React, DOM, HTTP, WebSocket, Railway, or asset objects.

## Project Structure

### Documentation for MK-003

```text
specs/002-technical-architecture/
├── spec.md
├── plan.md
├── research.md
├── engine-decision-matrix.md
├── network-decision-matrix.md
├── data-model.md
├── performance-budget.md
├── test-matrix.md
├── risk-register.md
├── open-questions.md
├── traceability.md
├── roadmap.md
├── quickstart.md
├── contracts/
│   ├── network-protocol.md
│   └── runtime-boundaries.md
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Proposed implementation structure

The following is a proposal for a separately authorized implementation phase; MK-003 does not create it.

```text
apps/
├── web/
│   ├── src/app/             # shell, lobby, room, settings, error UX
│   ├── src/game/            # Babylon scene, camera, animation, input, replica
│   ├── src/net/             # transport, clock sync, prediction/reconciliation
│   └── tests/
└── game-server/
    ├── src/http/            # liveness/readiness and operational endpoints
    ├── src/session/         # guest session and reconnect claims
    ├── src/lobby/           # room discovery and lifecycle
    ├── src/match/           # tick scheduling and authoritative orchestration
    └── tests/
packages/
├── game-core/               # engine-independent simulation and geometry
├── protocol/                # versioned wire schemas and codecs
├── game-config/             # validated fighter/arena/tuning data
└── observability/           # shared event names and redaction policy
tests/
├── contract/
├── integration/
├── e2e/
├── network/
└── performance/
docs/
└── decisions/
```

**Structure Decision**: A `pnpm` workspace monorepo is proposed because browser and server must consume the same protocol, deterministic value types, and tuning schemas without publishing external packages. Workspace scripts are sufficient initially; an additional build orchestrator is deferred until measured build complexity justifies it.

## Deliverables by SpecKit Phase

| Phase | Result |
|-------|--------|
| Specify | Technical requirements, user stories, success criteria, scope gates |
| Clarify | Zero blocking questions; research-owned choices and Owner-owned residual questions separated |
| Plan / Research | Engine, network, Railway decisions; architecture, contracts, models, budgets, risks, tests, roadmap, ADRs |
| Tasks | Dependency-ordered future implementation work with tests and evidence; nothing executed in MK-003 |

## Design Re-check

- The smallest technical proof is a two-client primitive-geometry room and match, not four finished characters.
- Team capacity exists in IDs, arrays, protocol limits, and budgets; no team-mode rules are implemented.
- Persistence is absent by decision, not oversight; deploy/restart loss is visible and documented.
- Browser/server compatibility is explicit in protocol negotiation and deployment ordering.
- Roster names do not appear in simulation branching; stable fighter IDs resolve through replaceable content/config records.
- No feasibility spike was necessary. Official engine/runtime/Railway documentation and established authoritative-network evidence resolve the architecture choice; remaining uncertainty is scheduled as implementation/deployment validation, not disguised as a completed spike.

## Complexity Tracking

No gate violation or architecture exception is present.
