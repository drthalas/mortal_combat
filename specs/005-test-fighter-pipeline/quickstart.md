# MK-006A Build and Acceptance Quickstart

## Prerequisites

- Current `agent/mk-006a-art-pipeline` branch from merged MK-005 `main`.
- Node.js 24 and pnpm 11.9.0 with the existing frozen lockfile.
- Official Blender 4.5.12 LTS arm64 portable image verified by the pinned SHA-256 in `asset-pipeline.md`.
- Physical Mac Mini and Windows laptop for the final browser gate; the existing VM is fallback only after a recorded laptop blocker.

No Blender add-on, MCP server, API key, paid account, Git LFS client, or new npm dependency is required.

## Verify Blender

```bash
shasum -a 256 /path/to/blender-4.5.12-macos-arm64.dmg
/path/to/Blender.app/Contents/MacOS/Blender --background --version
```

Expected SHA-256:

```text
f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0
```

## Build the fighter asset

Use the reviewed wrapper with an explicit executable path:

```bash
tools/blender/build-test-fighter.sh --blender /path/to/Blender.app/Contents/MacOS/Blender
```

The wrapper uses factory startup/background mode, rejects paths outside the repository roots, generates only declared outputs, runs Blender validation, and then runs the independent Node validator. Blender 4.5.12 can emit a semantically identical but byte-different GLB BIN chunk; if its checksum differs from the recorded physical evidence, the final gate fails intentionally. Do not update the accepted checksum without repeating the Mac/Windows evidence run.

## Validate without Blender

Checked-in outputs can be validated on any normal development/CI environment:

```bash
pnpm asset:fighter:validate
pnpm test:unit
pnpm test:contract
pnpm typecheck
pnpm build
```

Validation covers manifest/provenance/report JSON, SHA-256, GLB header/chunks/inventory, embedded textures, meshes/skins/bones/animations, scale/pivot, budgets, external paths, secret-like fields, runtime state mapping, cache/deduplication, and fallback.

## Run the application

```bash
pnpm dev
```

Defaults:

- Mac client: `http://127.0.0.1:5173`
- Server readiness: `http://127.0.0.1:3001/health/ready`
- Windows client: `http://<Mac-LAN-address>:5173`

Vite and the game server must bind to the existing LAN-safe configuration and exact origin allowlist. Do not commit machine-specific addresses or access credentials.

## Required two-client scenario

1. Record asset/pipeline/GLB checksums, Mac/Windows OS/browser, graphics paths, URL roles, and build/config versions.
2. Mac creates a room and enters the arena; confirm the prototype begins loading over the capsule fallback and becomes ready.
3. Windows finds and joins; confirm its WebGL2 path and the same one-asset/two-instance contract.
4. Confirm amber/cyan variants, stable scale/pivot/ground contact, and local/remote visual identity.
5. Exercise idle, forward, backward for ten seconds, both strafes, and turning on each client.
6. Exercise light, heavy, block, a blocked hit, a normal hit, KO, round reset/get-up, reconnect, and return to lobby.
7. Compare animation/state observations with authoritative Health, Guard, event order, round/match result, and existing movement correction metrics.
8. Record asset-ready time, GLB requests/bytes, FPS/frame time, browser errors, transition pops, deformation/material findings, and all semantic clips seen.
9. Capture compact Mac/WebGPU and Windows/WebGL2 in-game screenshots with no credentials/private UI.
10. Force one invalid asset URL in a controlled test and verify the capsule fallback remains playable; do not corrupt the retained manifest.

Two macOS tabs, programmatic WebSocket clients, or only Blender renders do not satisfy the physical gate.

## Final repository gates

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit
pnpm asset:fighter:validate
git diff --check
git status --short
```

Also run JSON/schema/local-link, checksum, secret, license/provenance, absolute-path, binary-size/LFS-pointer, dependency/lockfile, Railway/deployment, protected-asset, roster-scope, and unrelated-diff audits.

## Stop rules

- `Ready for Review`: all scoped asset/runtime checks pass; real Mac/WebGPU and Windows/WebGL2 evidence passes; provenance and binary facts are complete.
- `Needs Fix`: a reproducible geometry, rig, animation, runtime, performance, evidence, or documentation defect remains within scope.
- `Blocked`: the pinned tool or both required/fallback second environments cannot execute after safe alternatives are exhausted, or an Owner decision is required for a paid/licensed/large-binary path.
- Do not commit, push, open a PR, merge, or begin another fighter/arena/VFX phase until Review ChatGPT records Accepted / Frozen for the unchanged diff.
