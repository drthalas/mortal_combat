# Technical Research

**Status**: Complete for architecture selection
**Date**: 2026-07-31
**Rule**: Current official documentation is evidence; implementation must pin and re-verify concrete versions.

## Decision Summary

| Area | Decision | Why now | Reversal trigger |
|------|----------|---------|------------------|
| Browser engine | Babylon.js | Browser-first TypeScript, maintained WebGPU/WebGL paths, skeletal animation, gamepad and glTF pipeline with less custom engine work than Three.js | Supported-floor profiling fails after bounded optimization, or a required feature is unavailable on both render paths |
| UI shell | React DOM outside the render loop | Accessible lobby/settings/error UI and predictable state composition; scene remains Babylon-owned | UI framework cost exceeds bundle/interaction budget or creates render-loop coupling |
| Server runtime | Node.js Active LTS + TypeScript | Shared types/core, productive WebSocket/HTTP stack, Railway fit | 60 Hz tick or room-density budget fails on target Railway resources after profiling |
| Network | Authoritative server with local movement prediction, reconciliation, remote interpolation | Strong authority, browser feasibility, manageable deterministic burden, good 1×1 vertical-slice path | Measured combat feel cannot meet the Accepted envelope without bounded server rewind or rollback |
| Transport | Secure WebSocket; versioned control and simulation messages | Browser-native full-duplex transport supported by Railway | Railway validation contradicts connection requirements or WebTransport becomes an accepted supported-floor requirement |
| Persistence | None for first technical MVP | Guest/room/match state is ephemeral; one replica avoids distributed coordination | Owner requires cross-deploy match recovery, accounts/history, or multiple replicas |
| Railway services | Web client + always-on game server; lobby co-located | Separates static delivery from real-time lifecycle without premature microservices | Lobby scale/release cadence or multi-region requirement independently justifies a service split |
| Repository | `pnpm` workspaces, no build orchestrator initially | Shared packages and atomic protocol changes with low tooling overhead | Build graph or CI measurements justify caching/orchestration |

## Engine Evidence

- Babylon.js provides parallel maintained WebGPU and WebGL implementations; WebGPU has been available since Babylon.js 5.0. [Babylon.js WebGPU support](https://doc.babylonjs.com/setup/support/webGPU/)
- Babylon.js is TypeScript-based, Apache-2.0 licensed, distributed as modular npm packages, and documents ES module tree shaking. [Babylon.js repository](https://github.com/BabylonJS/Babylon.js/)
- The engine has first-party APIs/documentation for [gamepads](https://doc.babylonjs.com/features/featuresDeepDive/input/gamepads), [skeletons](https://doc.babylonjs.com/typedoc/classes/BABYLON.Skeleton), [physics integration](https://doc.babylonjs.com/typedoc/classes/BABYLON.PhysicsEngine), and a [glTF content pipeline](https://doc.babylonjs.com/preparingArtForBabylon/dccToGltf/).
- Three.js offers a WebGPU renderer with WebGL2 fallback, but its manual still labels that renderer experimental and notes material/post-processing differences. [Three.js WebGPU renderer](https://threejs.org/manual/en/webgpurenderer)
- PlayCanvas supports WebGL2 and a WebGPU path that its current documentation labels beta; it also offers a null device for headless use. [PlayCanvas graphics](https://developer.playcanvas.com/user-manual/graphics/)
- Godot 4 web export targets WebAssembly and the Compatibility renderer/WebGL2, not WebGPU; C# projects cannot export to web, multi-threaded export needs cross-origin isolation, and browser networking is limited to browser-supported protocols. [Godot web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)
- Unity Web builds cannot directly use TCP/UDP sockets, have browser threading limitations, and document platform-specific physics differences/non-determinism. [Unity web technical limitations](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-technical-overview.html), [Unity web networking](https://docs.unity3d.com/6000.0/Documentation/Manual/webgl-networking.html)

The comparable scoring and sensitivity test are in [engine-decision-matrix.md](./engine-decision-matrix.md).

## Networking Evidence

- Valve documents a dedicated authoritative client/server model with input commands, periodic snapshots, local prediction, reconciliation, and remote interpolation; it also documents the responsiveness/bandwidth trade-off and a 100 ms interpolation example. [Source Multiplayer Networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking)
- GGPO documents rollback as prediction plus speculative deterministic execution and rollback, which gives strong fighting-game responsiveness but requires a reproducible simulation and bounded resimulation cost. [GGPO](https://github.com/pond3r/ggpo)
- Unity documents its Netcode for Entities as server-authoritative with a client-prediction framework, supporting the selected model as an established real-time pattern rather than a custom invention. [Unity netcode packages](https://docs.unity.com/en-us/multiplayer/netcode/netcode)

Rollback remains a future option, but the 3D engine-agnostic combat simulation, browser CPU budget, server authority, reconnect policy, and network-first schedule make it a higher-risk MVP starting point. The full comparison is in [network-decision-matrix.md](./network-decision-matrix.md).

## Railway Evidence

- A Railway service is the deployment target for source code and may be connected to a GitHub repository. [Railway services](https://docs.railway.com/services)
- GitHub autodeploys can deploy new commits from a connected branch; “Wait for CI” can gate deployment. [GitHub autodeploys](https://docs.railway.com/deployments/github-autodeploys)
- Railway public networking supports HTTP/1.1 WebSockets; published limits and proxy behavior must be revalidated during deployment. [Public-networking specifications](https://docs.railway.com/networking/public-networking/specs-and-limits)
- Railway documents generated/custom domains and automatic SSL. [Public networking](https://docs.railway.com/networking/public-networking), [custom domains](https://docs.railway.com/networking/domains/working-with-domains)
- Service variables and reference variables support service-to-service configuration without copying values into source. [Variables reference](https://docs.railway.com/variables/reference)
- Railway supports PR preview environments, but they are optional here because they can create extra long-running service cost and do not replace physical two-client validation. [PR preview environments](https://docs.railway.com/guides/preview-deployments-with-pr-environments)
- Healthchecks gate a deployment by polling an application endpoint. [Healthchecks](https://docs.railway.com/deployments/healthchecks)
- Railway's Socket.IO guide states a single in-memory instance is valid and Redis is needed when Socket.IO state spans replicas. That supports deferring Redis while remaining single-replica. [Socket.IO on Railway](https://docs.railway.com/guides/socketio)

Railway documentation is not fully consistent about maximum WebSocket duration across older guidance. The architecture therefore mandates reconnect handling regardless of cause and schedules a deployed idle/active socket soak before readiness.

## Research Questions Resolved

| Question | Resolution |
|----------|------------|
| Must a spike choose an engine? | No. Official capability evidence distinguishes candidates; target-device profiling is an implementation-phase acceptance gate. |
| Must a spike choose rollback versus authoritative snapshots? | No. Product authority/reconnect requirements and determinism cost select the baseline; later measured feel may trigger a bounded rewind/rollback spike. |
| Is Redis required for rooms/reconnect? | No for one process/replica and ephemeral state. It becomes necessary only for accepted cross-instance coordination. |
| Is PostgreSQL required? | No. There are no accounts, progression, ranking, or retained match-history requirements. |
| Must lobby be a separate service? | No. It is a logical module sharing guest/room lifetime with the game server; separation would add failure modes without independent scale evidence. |

## Explicit Non-Research

No package installation, benchmark, generated scaffold, deployment, or network endpoint was created. Claims requiring target hardware or Railway runtime evidence remain future tasks with `EV-*` evidence IDs.
