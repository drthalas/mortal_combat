# Browser Engine Decision Matrix

**Decision**: Babylon.js
**Scoring**: 1 = poor/high risk, 3 = workable, 5 = strong/low risk. Weighted total is out of 500. Scores are architectural judgments grounded in [research.md](./research.md); they are not runtime benchmarks.

| Criterion | Weight | Babylon.js | Three.js + custom stack | PlayCanvas | Godot Web | Unity Web |
|-----------|-------:|-----------:|------------------------:|-----------:|----------:|----------:|
| WebGPU with WebGL fallback | 12 | 5 | 3 | 4 | 2 | 3 |
| Skeletal animation/tooling | 9 | 5 | 3 | 5 | 5 | 5 |
| glTF/assets and streaming control | 8 | 5 | 4 | 5 | 3 | 3 |
| Collision/physics integration | 8 | 4 | 2 | 4 | 5 | 5 |
| Gamepad and browser input | 5 | 5 | 3 | 5 | 3 | 4 |
| Browser/platform compatibility | 11 | 5 | 5 | 4 | 3 | 3 |
| Custom authoritative-network fit | 10 | 5 | 5 | 4 | 3 | 2 |
| Bundle/load control | 9 | 4 | 5 | 4 | 2 | 1 |
| 60/30 FPS target risk | 10 | 4 | 4 | 4 | 3 | 3 |
| Codex/TypeScript productivity | 7 | 5 | 3 | 4 | 3 | 2 |
| Railway/static-web delivery fit | 4 | 5 | 5 | 4 | 3 | 2 |
| Maintenance/lock-in | 7 | 5 | 5 | 3 | 3 | 2 |
| **Weighted total / 500** | **100** | **473** | **392** | **415** | **313** | **293** |

## Candidate Findings

### Babylon.js — selected

- Browser-first TypeScript APIs and modular packages fit shared TypeScript contracts.
- Maintained WebGPU and WebGL paths reduce graphics-API support risk.
- First-party scene, skeleton, gamepad, physics-adapter, glTF and diagnostic capabilities reduce custom integration work.
- Trade-off: a broad engine can inflate bundles or invite scene/simulation coupling. The plan requires modular imports, asset streaming, engine-independent shared core, and bundle gates.

### Three.js plus a custom gameplay stack — rejected for MVP

- Strong rendering flexibility, small modular core, permissive ecosystem, excellent browser reach.
- The WebGPU renderer remains a migration risk and the project would need to assemble more animation, collision, asset, input, debugging, and scene-lifecycle conventions.
- Best fallback if Babylon-specific assumptions fail and the team deliberately accepts more custom engine work.

### PlayCanvas — runner-up

- Good web focus, animation/input tooling, WebGL2, promising WebGPU, and useful profiling/editor workflow.
- Current WebGPU beta status and greater editor/platform workflow coupling make the code-first repository and portability posture less predictable than Babylon.js.

### Godot Web — rejected

- Strong integrated editor and gameplay tooling.
- Godot 4 web uses the Compatibility renderer/WebGL2 rather than WebGPU; C# web export is unavailable, multi-threading requires cross-origin isolation, and browser limitations complicate deployment/support.

### Unity Web — rejected

- Mature art/animation/physics ecosystem and large talent pool.
- Large browser payload/runtime, single-thread and direct-socket restrictions, browser physics differences, and a C#/WASM boundary increase browser-first authoritative networking and Railway delivery risk.

## Sensitivity and Reversal

Babylon remains first if “Codex productivity” is removed or if performance weight doubles; PlayCanvas remains the closest alternative. Reopen ADR-0002 if:

1. a representative graybox with four skinned fighters cannot sustain the Accepted floor on the supported hardware after the documented degradation sequence;
2. WebGL2 fallback cannot preserve readable combat cues;
3. required animation/asset features depend on private or unstable APIs;
4. measured initial-load/bundle budgets cannot be met through modular imports and streaming.

Any reversal requires the same target-device scene and the same budget/test matrix, not a feature-list-only comparison.
