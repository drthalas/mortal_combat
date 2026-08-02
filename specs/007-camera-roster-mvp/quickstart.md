# Quickstart: Build, Gate, and Review MK-006C

## 1. Scope and start state

```bash
git branch --show-current
git rev-parse HEAD origin/main
git status --short --branch
```

Expected feature branch: `agent/mk-006c-camera-roster`, based on `5f19023a42cdcd71dbcd4cd509af2cacf57cbf6b`. No commit or push occurs before Accepted/Frozen review.

## 2. Install only when required

```bash
pnpm install --frozen-lockfile --offline
```

The lockfile must remain unchanged. If the offline store is incomplete, stop before network installation or dependency mutation and inspect the existing main worktree runtime first.

## 3. Blocking control regression gate

```bash
pnpm build:packages
pnpm vitest run apps/web/tests/camera-controller.test.ts apps/web/tests/pointer-lock.test.ts apps/web/tests/movement-input.test.ts packages/game-core/tests/movement.test.ts packages/game-core/tests/combat.test.ts apps/web/tests/replica.test.ts
pnpm typecheck
pnpm build
```

This gate is complete: Owner reported `Accepted / Frozen for controls gate`, then requested only default sensitivity `0.85`. The final roster build repeats the physical control matrix.

## 4. Local asset workspace

Use two explicit, distinct roots outside the repository. The example below uses ignored repository-local roots only for a disposable validation run:

```bash
MK_LOCAL_ASSET_ROOT=.local-assets/mk006c MK_LOCAL_ASSET_BACKUP_ROOT=.local-assets-backup/mk006c pnpm asset:roster:local:sync
MK_LOCAL_ASSET_ROOT=.local-assets/mk006c MK_LOCAL_ASSET_BACKUP_ROOT=.local-assets-backup/mk006c pnpm asset:roster:local:verify
```

The verifier must report logical entries and checksums only. Neither directory nor a resolved absolute root may enter Git.

## 5. Full automated matrix

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --audit-level high
pnpm asset:fighter:prototype:validate
pnpm asset:fighter:validate
pnpm asset:fighter:validate:evidence
pnpm asset:roster:validate
git diff --check
```

The contract suite additionally covers JSON, local links, protocol v3, package boundaries, dependencies/licenses/secrets, binary/LFS/local-storage policy, provenance, protected content, Railway/deployment exclusions, and complete changed-file scope.

## 6. Character-select and two-client scenario

1. On each client enter a distinct guest name and choose one of four fighter cards plus a palette.
2. Confirm Mac selection, create a room, and verify the selected fighter in the waiting arena.
3. On Windows choose a different fighter, find/join the room, and compare both locked selections before countdown.
4. Exercise Pointer Lock, Escape, sensitivity, W/S/A/D, mouse yaw/pitch, LMB light, RMB block, and `E` heavy.
5. Complete block, normal/directional hit, Guard break, two KO rounds, victory/defeat, mutual rematch, reconnect, and lobby return.
6. Repeat selection with the same fighter and palette on both clients; verify deterministic mirror markers/value treatment.
7. Inspect all four definitions at match distance and one local 3D preview each; confirm visual and profile distinctions.
8. Force invalid asset loading and confirm playable fallback, preserved authoritative selection, and safe diagnostic.

## 7. Manual acceptance and evidence hierarchy

- Mac Mini: service/build/automation/headless-instrumented host and LAN preview only.
- Owner Mac verdict: physical MacBook Chrome connected directly to the Mac Mini LAN host.
- Owner Windows verdict: physical Windows laptop Edge/Chrome connected directly to the same Mac Mini LAN host.
- The handoff must include separate LAN URLs, the exact manual scenario, and confirmation that both physical devices connect directly to the host.
- Screen Sharing, VM, remote desktop, and two macOS tabs/windows are not substitutes for physical judgment of mouse feel, Pointer Lock, camera smoothness, animations, or visual latency. They may be used only for diagnosis and must be labelled as environment-limited evidence.

For MK-006C, Mac Mini Screen Sharing interaction is therefore diagnostic rather than native Mac evidence. Owner accepted the phase based on the physical Windows result and the remaining visual/function review, with a mandatory direct MacBook Chrome test carried into the next interactive phase.

Record exact build/config/roster/asset checksums, graphics route, FPS/load/corrections/server rates, selection and semantic coverage, matching authoritative events/resources/winner, visual findings, and safe external evidence references. The completed record is `tests/evidence/mk006c-2026-08-01.json`; screenshot binaries remain outside regular Git.

## 8. Final review gate

```bash
git diff --stat main
git diff --check main
git ls-files --others --exclude-standard
git status --short --branch
```

The diff may include scoped code/tests/manifests/scripts/evidence metadata/SpecKit/living docs. It must include no new heavy binary, dependency/lockfile, Railway/Cloudflare/deployment, production arena, final move/VFX/audio system, protected content, or unrelated change. Stop at `Ready for Review`, `Needs Fix`, or `Blocked`.
