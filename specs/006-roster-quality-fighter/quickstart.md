# Quickstart: Build, Validate, and Review MK-006B

> This is the intended acceptance workflow. Commands must be run from the repository root. The exact Blender path is supplied through the accepted local environment variable described by `tools/blender/README.md`; no system install or network access is required.

## 1. Confirm scope and branch

```bash
git branch --show-current
git status --short
git diff --name-status main...HEAD
```

Expected branch: `agent/mk-006b-roster-fighter`. The diff may contain the one fighter, scoped browser presentation/tooling/tests/evidence/docs, and no server/protocol/dependency/deployment change.

## 2. Build and independently validate the fighter

```bash
tools/blender/build-roster-fighter.sh --blender /path/to/Blender
pnpm asset:fighter:validate:evidence
```

The build must use Blender 4.5.12 LTS in background/factory-startup mode. The independent pass reopens the retained `.blend`, validates source and GLB facts/checksums, and leaves the source unchanged. Review:

- concept/turnaround/silhouette sheet;
- wireframe sheet;
- deformation sheet;
- animation sheet/inventory;
- `validation-report.json`, runtime manifest, and provenance.

## 3. Run repository checks

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --audit-level high
pnpm asset:fighter:prototype:validate
pnpm asset:fighter:validate:evidence
git diff --check
```

The test suite must prove parser strictness, one-load/two-instance behavior, independent palettes/animations, directional hit selection, cue deduplication, camera bounds/off mode, terminal states, fallback/late disposal, and unchanged server-authoritative results.

## 4. Start the two-client slice

```bash
pnpm dev
```

Use the Vite LAN URL from Mac Chrome and the WebGL2 Windows URL documented by the evidence runner. Create a room on Mac, find/join it on Windows, and wait for the arena.

## 5. Manual scenario

1. Inspect both palettes at match distance and in grayscale; confirm solid-chevron vs double-bars markers.
2. Exercise forward, backward, both strafes, turn, light, heavy, block, blocked hit, normal hits from both sides, guard break, KO, victory, defeat, and reset.
3. Confirm light/heavy contact reads against authoritative events and no animation moves the fighter anchor.
4. Disable camera shake and repeat light/heavy/blocked impacts; camera offset must remain exactly zero while sparks/cues/results remain.
5. Complete result/rematch, disconnect/reconnect, return-to-menu, and a second room cycle.
6. Force invalid asset loading and confirm playable capsules, safe diagnostic, and clean late disposal.
7. Compare both clients' authoritative event sequences, Health, Guard, winner, and round facts.

## 6. Platform evidence

Attempt the physical Windows laptop first. If unavailable, record the safe reason and use the independent Windows VM fallback.

```bash
NODE_PATH=/path/to/isolated/playwright \
MK_EVIDENCE_FEATURE=MK-006B \
MK006B_WINDOWS_CDP=http://127.0.0.1:9223 \
MK006B_LOCAL_URL=http://127.0.0.1:5173 \
MK006B_LAN_URL=http://lan-host:5173 \
node tests/evidence/run-two-client.cjs
pnpm asset:fighter:validate:evidence
```

Evidence is valid only when it identifies the exact GLB/manifest/report checksums, Mac Chrome/WebGPU, Windows Edge/WebGL2, isolated clients, renderer/load/FPS facts, state/effect/variant/fallback coverage, matching authoritative outcomes, screenshots, and no credential/private network values.

## 7. Final review gate

```bash
git diff --stat main
git diff --check main
git ls-files --others --exclude-standard
git status --short --branch
```

Update `test-report.md`, `traceability.md`, `known-limitations.md`, the GDD/architecture/context map if needed, and `docs/implementation-log.md`. Stop at `Ready for Review`; do not commit, push, open a PR, merge, or begin another fighter until Review ChatGPT marks the unchanged diff Accepted / Frozen.
