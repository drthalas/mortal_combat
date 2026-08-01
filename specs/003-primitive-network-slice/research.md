# Implementation Research: Primitive Two-Client Network Slice

**Date**: 2026-07-31

## Decisions

### Runtime and package baseline

**Decision**: Target Node.js 24 Active LTS, use the bundled Node.js 24.14.0 runtime for validation, pnpm 11.9.0, and strict TypeScript 6.0.3.

**Rationale**: Node.js lists v24 as the current LTS line in July 2026. TypeScript 7.0.2 is available but the current `typescript-eslint` 8.65.0 peer range is `<6.1.0`; 6.0.3 is therefore the newest compatible stable line for the accepted lint stack. Exact resolution is captured in `pnpm-lock.yaml`.

**Alternatives considered**:

- Local system Node.js 22: still supported but not the selected Active LTS baseline.
- TypeScript 7.0.2: rejected for this phase because current lint peer compatibility does not cover it.
- Additional build orchestrator: deferred until workspace build measurements justify it.

Primary evidence: [Node.js releases](https://nodejs.org/en/about/previous-releases) and npm registry metadata queried on 2026-07-31.

### Exact direct dependency set

| Package                                     | Version                | License    | Purpose                                    |
| ------------------------------------------- | ---------------------- | ---------- | ------------------------------------------ |
| `@babylonjs/core`, `@babylonjs/loaders`     | 9.19.0                 | Apache-2.0 | Primitive WebGPU/WebGL2 scene              |
| `react`, `react-dom`                        | 19.2.8                 | MIT        | Lobby, status, errors, basic HUD           |
| `vite`                                      | 8.2.0                  | MIT        | Browser development/build                  |
| `@vitejs/plugin-react`                      | 6.0.5                  | MIT        | React transform for Vite                   |
| `fastify`                                   | 5.11.0                 | MIT        | HTTP health/diagnostics shell              |
| `ws`                                        | 8.21.1                 | MIT        | Real-time transport and test clients       |
| `zod`                                       | 4.4.3                  | MIT        | Runtime protocol/config validation         |
| `vitest`                                    | 4.1.10                 | MIT        | Unit, contract, integration, network tests |
| `typescript`                                | 6.0.3                  | Apache-2.0 | Strict source/type checking                |
| `eslint`, `@eslint/js`, `typescript-eslint` | 10.8.0, 10.0.1, 8.65.0 | MIT        | Static analysis                            |
| `prettier`                                  | 3.9.6                  | MIT        | Deterministic formatting                   |
| `tsx`                                       | 4.23.1                 | MIT        | TypeScript server development execution    |
| `concurrently`                              | 10.0.4                 | MIT        | One-command local client/server startup    |

No runtime dependency uses GPL/AGPL or introduces a database, authentication provider, analytics service, or deployment SDK.

### Babylon initialization

**Decision**: Try `WebGPUEngine` only when the browser reports support, otherwise construct the standard Babylon engine with WebGL2; return an explicit unsupported error if neither initializes.

**Rationale**: This directly implements ADR-0002 while keeping scene objects out of shared logic. The primitive scene needs only a ground mesh, boundary markers, two boxes/capsules, basic light, and camera.

**Alternatives considered**:

- Babylon physics: rejected; primitive authority uses pure kinematics and clamped arena bounds.
- Final art/animation pipeline: out of scope.

### Server integration model

**Decision**: Fastify owns HTTP lifecycle and a `ws` no-server instance handles `/ws` upgrades on the same listener. In-memory registries and one scheduler remain in one event loop.

**Rationale**: It matches ADR-0003/0004, avoids extra services, and makes the LAN test one endpoint. HTTP exposes liveness/readiness and redacted diagnostics; all mutable game state remains in server modules.

**Alternatives considered**:

- Socket.IO: unnecessary protocol and fallback layers for a versioned native browser WebSocket contract.
- Separate lobby process: unjustified for two-participant process-local state.
- Redis/PostgreSQL: no accepted durable or multi-replica requirement.

### Replication algorithm

**Decision**: Fixed-step pure movement, bounded per-participant input queues, 20 Hz full snapshots, local input replay from the last acknowledged sequence, and timestamped remote interpolation at a 100 ms default buffer.

**Rationale**: This is the smallest non-fictional implementation of ADR-0003. Full WebSocket delivery is ordered/reliable, but sequence validation still protects replay, stale state, and reconnect boundaries.

**Alternatives considered**:

- Client-authoritative transforms: rejected by accepted server authority.
- Snapshot-only local rendering: rejected because it does not implement prediction/reconciliation.
- Rollback or hit rewind: combat is absent and the added complexity has no measured trigger.

### Two-client evidence path

**Decision**: Bind the server and Vite host to the LAN when testing, try the Windows laptop at `192.168.1.87` first, and only use the existing VM if the laptop is unreachable or cannot run the supported browser.

**Rationale**: This is the exact ALE-338 acceptance hierarchy. Automated two-socket tests are supporting evidence but never substitute for two independent browsers.

**Alternatives considered**:

- Two tabs/profiles on macOS: explicitly not acceptance evidence.
- Production Railway deployment: outside MK-004 unless indispensable; LAN/VM makes it unnecessary.

## Resolved Questions

| Question                                               | Resolution                                                                                                  |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Does MK-004 include fighter selection/ready?           | No. The second join automatically starts the primitive slice; future product flow remains unchanged.        |
| Does MK-004 include movement only or combat resources? | Movement/facing only. No attacks, damage, Health, Guard, Energy, rounds, results, or rematch.               |
| Is a database needed for reconnect?                    | No. A short-lived process-local one-use claim is sufficient and restart loss is explicit.                   |
| Is a binary codec required?                            | No. Begin with bounded inspectable messages and use measurements as the only codec-change trigger.          |
| Is Playwright mandatory?                               | No. Stable unit/integration clients plus real independent browsers provide stronger scope-aligned evidence. |

## Remaining Environment Facts

- Physical Windows reachability and browser version are measured during execution, not assumed.
- Reproducible 100 ms RTT/2% loss shaping is attempted only if it can be applied without compromising either environment.
- Actual FPS, frame time, tick stability, snapshot rate, traffic, and correction observations remain evidence fields, not claims in this research file.
