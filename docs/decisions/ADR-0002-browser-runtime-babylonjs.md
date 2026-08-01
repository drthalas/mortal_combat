# ADR-0002 — Babylon.js as Browser 3D Runtime

**Status**: Accepted / Frozen; primitive path and fighting shell verified by MK-004/MK-005
**Date**: 2026-07-31
**Decision source**: ALE-337 / MK-003

## Context

The product is a browser-only desktop 3D network arena fighter targeting Windows and macOS, 60 FPS with a 30 FPS floor, keyboard/mouse and gamepad, skeletal fighters, one arena, data-driven content, WebGPU where available and a supported fallback. The shared authoritative simulation must remain independent of the renderer.

The required candidates were Babylon.js, Three.js plus a custom gameplay stack, PlayCanvas, Godot Web and Unity Web.

## Decision

Use Babylon.js as the 3D presentation/input runtime. Prefer WebGPU and maintain a WebGL2 fallback. Use modular imports, glTF content, streamed assets and engine diagnostics. React/DOM owns lobby, settings, recoverable errors and accessible HUD surfaces outside the scene render loop.

Babylon.js never owns authoritative combat. `packages/game-core` uses pure engine-independent value types and fixed-step geometry; Babylon physics may support cosmetic/environment behavior only.

## Evidence

The weighted comparison is [engine-decision-matrix.md](../../specs/002-technical-architecture/engine-decision-matrix.md), with primary sources in [research.md](../../specs/002-technical-architecture/research.md). Physical evidence now covers Mac Chrome/WebGPU and Windows Edge/WebGL2 at 60 FPS for the expanded primitive fighting shell; see the [MK-005 test report](../../specs/004-playable-combat/test-report.md).

## Consequences

- One TypeScript ecosystem spans browser UI, game presentation, shared contracts and server.
- First-party WebGPU/WebGL, skeletal animation, gamepad and glTF support reduce integration work.
- Modular import, bundle, asset and target-device performance gates are mandatory.
- Scene/render objects cannot cross into shared core or wire schemas.
- Exact versions remain unpinned until implementation authorization and must then be locked/rechecked.

## Rejected Alternatives

- **Three.js + custom stack**: strong fallback but more custom animation/input/collision/lifecycle integration and an experimental WebGPU renderer posture.
- **PlayCanvas**: web-focused runner-up, but current WebGPU beta and editor/platform workflow coupling add uncertainty.
- **Godot Web**: WebGL2-only Godot 4 web renderer, cross-origin/thread constraints and no C# web export.
- **Unity Web**: browser payload/runtime and threading/socket/physics limitations conflict with the browser-first low-friction plan.

## Reversal Triggers

Reopen only with the same representative target-device fixture if performance floor, fallback readability, required stable features or load/bundle budgets remain unmet after bounded optimization.
