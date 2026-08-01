# MK-005 Quickstart and Acceptance Guide

## Prerequisites

- Node.js 24 Active LTS and pnpm 11.9.0.
- Dependencies already pinned by the merged MK-004 lockfile.
- Physical Mac Mini and Windows laptop for final acceptance; the existing VM is fallback only if laptop use is blocked.

## Install and automated gates

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit
git diff --check
```

Focused TDD loops:

```bash
pnpm test:unit
pnpm test:contract
pnpm test:integration
```

The test inventory must include sustained backward movement, angular acceleration/deceleration, shortest-arc interpolation, prediction parity/reconciliation, combat geometry/phases/cooldowns, block/Guard/guard break, KO/timeout/tie, best-of-three/rematch, reconnect idempotence, two-socket flow, and controlled impairment.

## Local development

```bash
pnpm dev
```

Defaults:

- Client: `http://localhost:5173`
- Server health: `http://localhost:3001/health/ready`
- WebSocket: `ws://localhost:3001/ws`

For Windows validation, use the Mac Mini LAN address in the client URL, bind both services to `0.0.0.0`, and include the exact LAN web origin in the server allowlist. Do not commit machine-specific addresses or credentials.

## Two-client acceptance scenario

1. Record branch/build/protocol/config, devices, OS/browser versions, graphics paths, and safe LAN facts.
2. On Mac, enter a guest name and create a room.
3. Verify Mac immediately enters the arena, can move forward/backward/strafe, and sees `Ожидание соперника`.
4. On Windows, enter a distinct name, refresh `Найти игру`, and join the waiting room.
5. Verify both fighters reset and both views show the same `3 → 2 → 1 → FIGHT` start.
6. On both clients, exercise forward, backward for at least ten seconds, pure strafe, forward-diagonal turn, reversal, and key release. Record any snap, oscillation, drift, or correction.
7. Exercise one light hit, one heavy hit, one miss by range/arc, one successful block, Guard depletion/guard break, cooldown rejection, and simultaneous attacks.
8. Complete a KO round, a round transition, and a full first-to-two match; compare Health, Guard, timer, score, and winner on both clients.
9. Request rematch from one client only (no restart), then from both (fresh match), or verify return-to-lobby room cleanup.
10. During combat, force one reconnect inside grace and verify no duplicated damage/event/result and current state resync.
11. Observe combat long enough to record FPS/frame time, RTT, correction p95/max, tick/snapshot rate, traffic, event duplicates, visible jitter, and browser errors.
12. Run the documented seeded 100 ms RTT / 2% application-frame impairment scenario and record its exact abstraction and result.

Two tabs, profiles, or windows on macOS do not satisfy the physical two-client gate.

## Root-cause verification

The controls remediation is valid only if:

- backward input no longer changes desired facing by itself;
- camera basis does not feed an instantaneous 180° facing change back into the next backward sample;
- authority and prediction include identical velocity/angular-velocity evolution;
- reconciliation remains active and measured;
- remote facing crosses ±180° through the shortest arc;
- final constants come from the physical run, not tolerance inflation.

## Evidence outputs

- Safe machine-readable record under `tests/evidence/`.
- Automated and physical summary in `test-report.md`.
- Final control values and rationale in `controls-tuning.md`.
- Controlled impairment detail in `network-evidence.md`.
- Explicit remaining limitations in `known-limitations.md`.

No reconnect claim, PAT, OAuth token, SSH key, credential-store content, private access route, or secret may be recorded.

## Scope stop rules

Stop and report before adding any final character model/animation, unique fighter kit, special move, Energy, combo system, parry/breaker/throw/finisher, final arena art/lighting, account/database, team mode, Railway configuration, deployment, dependency/framework migration, or unrelated feature.

## Review and publication gate

- `Ready for Review`: scoped implementation, automated gates, physical two-client run, impairment evidence, docs, and diff audit pass.
- `Needs Fix`: a reproducible scoped defect remains.
- `Blocked`: the mandatory physical/fallback run or another external acceptance dependency cannot be completed after safe alternatives are exhausted.
- Do not commit/push/open PR until Review ChatGPT records acceptance for ALE-339.
- After accepted/frozen review, execute the authorized commit → push → PR → checks/review → merge → main sync cycle and do not begin a later phase.
