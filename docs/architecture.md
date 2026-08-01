# Technical Architecture

**Status**: Accepted / Frozen under ALE-337; primitive subset implemented under ALE-338
**Date**: 2026-07-31
**Detailed package**: [`specs/002-technical-architecture`](../specs/002-technical-architecture/)

## Decision Summary

- Browser runtime: Babylon.js with WebGPU preferred and WebGL2 fallback; React/DOM outside the scene for lobby/HUD/settings/errors.
- Language/runtime: strict TypeScript; Node.js Active LTS when implementation begins.
- Network: server-authoritative 60 Hz simulation over WSS, 20 Hz snapshots, bounded local movement prediction/reconciliation and remote interpolation.
- Railway: separate web-client and single-replica always-on game-server services; lobby co-located as a logical module.
- Persistence: none for technical MVP; Redis/PostgreSQL deferred.
- Repository: proposed `pnpm` workspace with `apps/web`, `apps/game-server`, `packages/game-core`, `packages/protocol`, `packages/game-config` and test zones.

MK-004 implements only the primitive guest/room/movement/reconnect subset of these decisions. Combat authority, content, persistence, load targets, and Railway topology remain unimplemented.

## Runtime Boundaries

The browser owns input collection, camera, animation, audio, VFX and display. The server owns guest identity, rooms, legal inputs, movement bounds, hits, Health/Guard/Energy, round/match lifecycle and results. Shared game core is fixed-step and imports no Babylon.js, React, DOM, HTTP, WebSocket or Railway code.

See [runtime-boundaries.md](../specs/002-technical-architecture/contracts/runtime-boundaries.md).

## Data and API

- Stable opaque session, room, participant, team, match and event IDs.
- Versioned WebSocket protocol with explicit compatibility rejection.
- Client commands express intent only; snapshots and combat events are authoritative.
- Initial JSON encoding stays observable; binary high-frequency encoding is allowed only after measured budget failure.
- Fighter labels/assets are replaceable configuration. Initial roster: Sub-Zero, Scorpion, Raiden and Kitana, under the project’s legal/provenance constraints.

See [data-model.md](../specs/002-technical-architecture/data-model.md) and [network-protocol.md](../specs/002-technical-architecture/contracts/network-protocol.md).

## Security and Privacy

TLS/WSS, exact Origin allowlist, schema/size/rate/sequence validation, server authority, short-lived match-bound one-use reconnect claims, no secrets in clients, redacted structured logs and abuse tests form the private-MVP baseline. Display names are presentation, not identity.

## Observability and Error Handling

Every connection/session/room/match has correlation-safe IDs. Logs include build/protocol/config, tick/event-loop health, connection state, disconnect reasons, network observations and validation classes, never secrets. Clients receive stable recoverable errors for stale/full rooms, incompatible builds, reconnect expiry, service restart, unsupported graphics and asset failure.

## Performance and Testing

Target 60 FPS, sustained 30 FPS floor, 60 Hz server tick, 20 Hz snapshots, support through 100 ms RTT/2% loss. Detailed budgets and failure rules are in [performance-budget.md](../specs/002-technical-architecture/performance-budget.md); planned automated/manual/two-client evidence is in [test-matrix.md](../specs/002-technical-architecture/test-matrix.md).

## Deployment

No deployment is performed in MK-003. A later authorized phase connects both Railway services to GitHub, waits for CI before `main` autodeploy, configures generated/custom domains, secrets and health checks, and validates active/idle WSS soak plus restart UX. Process restart ends active matches unless Owner changes the ephemeral-state decision.

## Decisions

- [ADR-0002 — Babylon.js runtime](./decisions/ADR-0002-browser-runtime-babylonjs.md)
- [ADR-0003 — Authoritative network](./decisions/ADR-0003-authoritative-network-model.md)
- [ADR-0004 — Railway topology](./decisions/ADR-0004-railway-mvp-topology.md)

## MVP Sequence

Repository shell → deterministic shared core/protocol → primitive physical two-client movement → playable authoritative 1×1 combat → four-fighter/arena presentation → Railway validation → evidence package. Future 2×2/3×3 is shape-compatible but not implemented.

See [roadmap.md](../specs/002-technical-architecture/roadmap.md) and [risk-register.md](../specs/002-technical-architecture/risk-register.md).

## MK-004 implementation evidence

- Workspace paths and strict package boundaries now exist as planned.
- The browser uses lazy-loaded Babylon.js with Mac WebGPU and physical Windows WebGL2 evidence.
- The server owns bounded movement at an observed 59.83 Hz and publishes snapshots at 19.94 Hz.
- Input uses monotonically sequenced intent, a bounded queue, latest-command coalescing per tick, and a 60/s token bucket with capacity 90.
- The client predicts/replays acknowledged inputs, measures correction magnitude, time-syncs from ping/pong, and interpolates remote state at 100 ms.
- One-use reconnect claims remain process-local, rotate on resume, and expire after 30 seconds; a 5-second grace status is visible.

See [MK-004 test report](../specs/003-primitive-network-slice/test-report.md) and [traceability](../specs/003-primitive-network-slice/traceability.md). No deployment was performed.
