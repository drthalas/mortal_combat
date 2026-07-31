# Runtime Boundaries Contract

This document defines dependency direction and trust ownership. It is normative for future implementation; path names are proposed and do not exist yet.

## Components

| Component | Owns | May depend on | Must not own/import |
|-----------|------|---------------|---------------------|
| Web app shell | navigation, room browser, lobby, settings, errors, accessibility | protocol client, application state, semantic game events | hit decisions, room transitions, server secrets |
| Babylon game client | scene, camera, animation, asset lifecycle, local input mapping, visual replica | game-core value types, config, protocol client | authoritative damage/resources/results; server infrastructure |
| Client network replica | clock estimate, command queue, local prediction, reconciliation, remote interpolation | protocol, engine-independent movement subset | DOM/React/Babylon objects in wire state; authority |
| Game server HTTP edge | health, upgrade admission, origin/protocol checks, limits | session, lobby, match coordinator, observability | combat rules |
| Guest session module | ephemeral guest identity, reconnect claim, connection binding | crypto/time adapter, lobby | browser storage, fighter rules |
| Lobby/room module | room index, membership, slots, selection, ready/rematch transitions | session, protocol, match coordinator | rendering, combat geometry |
| Match coordinator | fixed tick, lifecycle, input queues, snapshots/events, reconnect pause | game-core, protocol, lobby, observability | assets, DOM, non-deterministic scene physics |
| Shared game core | fixed-step state, legal actions, movement bounds, hit geometry, resources, round outcomes | pure value/config interfaces | Babylon, React, DOM, HTTP, WebSocket, Railway, wall-clock calls |
| Protocol package | message discriminants, schemas/codecs, compatibility policy | primitive value types | business transitions or assets |
| Game config | fighter/arena/action/tuning records with validation | schema/value types | scene instances, network connections |
| Observability | stable event names, structured fields, redaction | logging/metrics adapters | tokens, raw inputs beyond diagnostic bounds |

## Dependency Direction

```mermaid
flowchart TD
    Shell["apps/web app shell"] --> ClientNet["client network replica"]
    Scene["apps/web Babylon scene"] --> ClientNet
    Scene --> Core["packages/game-core"]
    ClientNet --> Core
    ClientNet --> Protocol["packages/protocol"]
    Edge["game-server HTTP / WS edge"] --> Session["session"]
    Edge --> Lobby["lobby / rooms"]
    Lobby --> Match["match coordinator"]
    Match --> Core
    Match --> Protocol
    Shell --> Protocol
    Config["packages/game-config"] --> Core
    Match --> Config
    Scene --> Config
```

Arrows point from consumer to dependency. No reverse import from packages into applications is permitted.

## Trust Boundaries

1. **Internet to edge**: all data is untrusted. Check origin, protocol version, size, type, rate, sequence and session binding before domain handling.
2. **Edge to session/lobby/match**: only validated typed commands enter. The edge attaches server-known identity; clients cannot choose participant/session IDs.
3. **Configuration to simulation**: configuration is validated at startup/build time. A config hash is included in match bootstrap and evidence.
4. **Simulation to presentation**: semantic state/events cross the boundary. Rendering objects, animation state names and asset paths never determine authoritative outcomes.
5. **Logs/metrics**: structured allowlist only. Never log reconnect tokens, authorization material, raw display names without sanitization, or entire payloads by default.

## Railway Runtime Topology

```mermaid
flowchart LR
    GitHub["GitHub main"] -->|future auto deploy after CI| Web["web service"]
    GitHub -->|future auto deploy after CI| Game["game-server service"]
    Browser["Desktop browser"] -->|HTTPS| Web
    Browser -->|WSS| Game
    Game --> Health["/health/live + /health/ready"]
    Game -. "no MVP dependency" .-> Redis["Redis deferred"]
    Game -. "no MVP dependency" .-> PG["PostgreSQL deferred"]
```

### Service contract

| Service | Exposure | Lifecycle | State |
|---------|----------|-----------|-------|
| `web` | public HTTPS generated/custom domain | stateless build output served by a minimal web process | no user secrets; public runtime config only |
| `game-server` | public HTTPS/WSS domain | always-on single replica for MVP | ephemeral guest, room, match, reconnect state |
| Lobby | logical module inside `game-server` | same process and deploy | room index and membership |

### Environment contract

| Variable | Service | Secret | Purpose |
|----------|---------|--------|---------|
| `PUBLIC_GAME_SERVER_URL` | web build/runtime | No | public `wss://` endpoint |
| `PUBLIC_PROTOCOL_MAJOR` | web | No | compatibility gate |
| `ALLOWED_ORIGINS` | game-server | No | exact production/preview origin allowlist |
| `PROTOCOL_MAJOR` | game-server | No | accepted wire major |
| `BUILD_SHA` | both | No | diagnostics and compatibility evidence |
| `TICK_RATE_HZ` | game-server | No | default 60; validated allowlist |
| `SNAPSHOT_RATE_HZ` | game-server | No | default 20; validated ≤ tick rate |
| `RECONNECT_PAUSE_MS` | game-server | No | Accepted 5000 |
| `RECONNECT_WINDOW_MS` | game-server | No | Accepted 30000 |
| `RECONNECT_TOKEN_KEY` | game-server | **Yes** | HMAC/signing secret, Railway secret only |
| `LOG_LEVEL` | game-server | No | controlled verbosity |
| `PORT` | game-server | Platform | Railway-provided listener |

Reference variables should connect domains/URLs where Railway supports them. Secrets never use a `PUBLIC_` prefix, never enter client builds, and are rotated by invalidating outstanding ephemeral claims.

### Health and deploy behavior

- `/health/live`: event loop responds and process is not shutting down.
- `/health/ready`: startup configuration valid, protocol/config loaded, tick scheduler health within threshold, accepting upgrades.
- Deploy ordering: backward-compatible server first, then web; breaking protocol uses a new major and explicit incompatible-client UX.
- During shutdown: fail readiness, stop new rooms/upgrades, notify connected clients with `service.restart`, allow a bounded drain, then close.
- Because no persistence exists, a process replacement ends active matches. Clients receive recoverable service/rejoin UI; they cannot resume state on a new process. Owner acceptance is tracked as `TOQ-001`.
- Future `main` autodeploy connects each service to its path filters and waits for CI. Preview environments are optional and must not share production secrets.

## Extensibility Rules for 2×2/3×3

- `participants`, `teams`, `targets`, `hits`, HUD panels and spawn points are bounded collections; current mode validation sets capacity 2.
- IDs are opaque and never derived from array index, side, socket, fighter name, or display name.
- One WebSocket maps to one participant for the MVP, but match state can represent disconnected/reserved participants.
- Attack outcome contains zero-to-many per-target results.
- Snapshot budgets and room capacity are configuration/limit fields negotiated at bootstrap.
- No current state transition, scoring rule, camera rule, or team mode is implemented merely to satisfy these shape constraints.

## Prohibited Coupling Checks

Future CI should fail when:

- `packages/game-core` imports browser/server/engine packages;
- wire schemas contain Babylon vectors, scene nodes, React state, or asset instances;
- game-server accepts a client-reported hit/resource/result;
- UI modifies authoritative state without a command/acknowledgement;
- tuning constants appear outside validated config except protocol hard limits;
- public client artifacts contain a secret-named variable.
