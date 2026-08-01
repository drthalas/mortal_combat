# Implementation Plan: Primitive Two-Client Network Slice

**Branch**: `agent/mk-004-primitive-network-slice` | **Date**: 2026-07-31 | **Spec**: [spec.md](./spec.md)

**Input**: ALE-338 and the accepted product/technical baselines in `specs/001-product-vision-gdd/` and `specs/002-technical-architecture/`

## Summary

Create the smallest reproducible browser/server workspace that proves guest room discovery and server-authoritative movement for two independent clients. The server advances movement at 60 Hz and emits 20 Hz snapshots; the browser predicts and reconciles local movement, interpolates the remote participant, renders two primitive avatars, exposes recoverable lifecycle states, and records cross-environment evidence. Combat, final content, persistence, production deployment, and team modes are excluded.

## Technical Context

**Language/Version**: Node.js 24 Active LTS; TypeScript 6.0.3 in strict mode

**Primary Dependencies**: pnpm 11.9.0 workspace; Babylon.js 9.19.0; React/React DOM 19.2.8; Vite 8.2.0; Fastify 5.11.0; `ws` 8.21.1; Zod 4.4.3

**Storage**: In-process maps only; reconnect claim retained in browser session storage; no database or shared cache

**Testing**: Vitest 4.1.10 for unit, contract, integration, and network tests; manual independent-client browser test for acceptance

**Target Platform**: Desktop browsers on macOS and Windows; Node.js 24 server reachable locally/LAN; WebGPU preferred and WebGL2 fallback

**Project Type**: TypeScript monorepo with browser application, real-time server, and pure shared packages

**Performance Goals**: 60 client FPS target with sustained 30 FPS floor; 60 Hz authoritative tick; 20 Hz snapshots; approximately 100 ms interpolation buffer; support observations through 100 ms RTT and 2% loss when reproducible shaping is available

**Constraints**: Server authority; sequenced intent only; no Babylon/React/DOM/HTTP/WebSocket imports in `game-core`; no combat/content/database/deployment expansion; two independent clients are mandatory evidence

**Scale/Scope**: One process, one-replica semantics, public 1×1 room list, two participants per active slice, private technical validation rather than production capacity

## Constitution Check

The repository constitution is still an unratified template, so enforce the current governing sources: `AGENTS.md`, accepted ADRs, and ALE-338.

| Gate                                           | Result | Evidence                                                                               |
| ---------------------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| Canonical requirements are not invented        | PASS   | ALE-338 plus MK-002/MK-003 living artifacts                                            |
| Scope remains primitive room/movement slice    | PASS   | `spec.md` scope boundaries and task phase gates                                        |
| Shared core is renderer/transport independent  | PASS   | Package boundary tests precede runtime integration                                     |
| Tests accompany contracts and lifecycle        | PASS   | Unit/contract/integration/network tasks are mandatory                                  |
| Documentation follows actual implementation    | PASS   | Final tasks update architecture, traceability, risks, evidence, and implementation log |
| Publication waits for Accepted / Frozen review | PASS   | Tasks stop at Ready for Review until Review ChatGPT acceptance                         |

No justified gate violation exists.

## Architecture

### Runtime flow

```text
React lobby / status UI
        │ guest and room commands
        ▼
Browser transport ───── versioned WebSocket ───── Fastify + ws gateway
        │                                             │
        │ snapshots / acknowledgements                ├─ Session registry
        ▼                                             ├─ Public room registry
Prediction + reconciliation                           └─ 60 Hz room scheduler
        │                                                       │
        ├─ local predicted transform                             ▼
        └─ remote 100 ms interpolation             pure game-core movement step
                        │                                       │
                        └──────── read-only transforms ─────────┘
                                            │
                                            ▼
                                  Babylon primitive scene
```

### Timing and replication

- Browser samples and sends one normalized movement/facing intent per client simulation step, with monotonically increasing sequence numbers.
- The server queues a bounded number of inputs, coalesces a burst to the latest legal command, consumes one movement command per participant per 60 Hz tick, and holds neutral intent when no command is available.
- Per-participant input admission uses a token bucket with 60 tokens/s refill and capacity 90 (bounded burst 30); browser sampling is capped to 60 commands/s.
- Every third server tick emits a full primitive world snapshot with server tick/time and the last processed sequence per participant.
- The local browser resets to its authoritative transform and replays unacknowledged fixed-step inputs.
- The remote browser samples two snapshots around estimated server time minus the configured interpolation buffer; extrapolation is not required for this slice.

### Session and reconnect

- Initial `hello` establishes an opaque session and returns a confidential one-use reconnect claim.
- The active claim is kept only in session storage and never logged.
- A disconnected session remains resumable for at most 30 seconds in the same process.
- A successful resume consumes and rotates the claim, rebinds the participant, and sends current room plus snapshot state.
- Server restart intentionally loses sessions, rooms, and reconnect claims.

## Project Structure

### Documentation

```text
specs/003-primitive-network-slice/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── tasks.md
├── traceability.md
├── test-report.md
├── checklists/requirements.md
└── contracts/network-slice.md
```

### Source Code

```text
apps/
├── web/
│   ├── src/app/
│   ├── src/game/
│   ├── src/net/
│   └── tests/
└── game-server/
    ├── src/http/
    ├── src/lobby/
    ├── src/match/
    ├── src/session/
    ├── src/ws/
    └── tests/
packages/
├── game-core/src/
├── protocol/src/
├── game-config/src/
└── observability/src/
tests/
├── contract/
├── integration/
├── network/
├── performance/
└── evidence/
```

**Structure Decision**: Use the accepted pnpm workspace without an additional build orchestrator. Shared packages expose source-compatible ESM builds and never depend upward on applications. The server owns room/session/simulation orchestration; the web app owns presentation only.

## Validation Strategy

1. Red tests for pure movement, bounds, message schemas/codecs, package boundaries, room races, sequence/rate rejection, acknowledgements, and reconnect claim rotation.
2. Implement shared config/core/protocol before runtime services.
3. Run lint, typecheck, build, and tests after foundation, server flow, browser flow, and final integration.
4. Start server on a LAN-reachable interface and web client with an explicit server URL.
5. Execute a local smoke with automated independent WebSocket clients.
6. Attempt the physical Windows laptop first; if unavailable, use the existing VM and record the fallback reason.
7. Record measured FPS/frame time, RTT, server tick/snapshot rates, approximate message traffic, visible correction/jitter, startup, reconnect, and return-to-lobby results.
8. Stop as `Blocked` if neither independent-client environment can complete the scenario.

## Design Re-check

- Automatic start after the second join is a phase-specific shortcut and does not redefine the future fighter selection/ready flow.
- Movement contains no attack, damage, resource, round, score, roster, or final-arena state.
- Participant arrays and opaque IDs do not hard-code public names or future team rules; current room capacity remains exactly two.
- Runtime configuration is data-driven and testable.
- No database, Railway service, or official game asset is introduced.

## Complexity Tracking

No architecture exception is required.
