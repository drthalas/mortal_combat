# Quickstart and Acceptance Guide

## Prerequisites

- Node.js 24 Active LTS (the Codex bundled Node.js 24 runtime is acceptable).
- pnpm 11.9.0.
- Two independent browser environments for final acceptance.

## Install and quality gates

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Run focused suites while implementing:

```bash
pnpm test:unit
pnpm test:contract
pnpm test:integration
```

## Local development

```bash
pnpm dev
```

Defaults:

- Web client: `http://localhost:5173`
- Game server: `http://localhost:3001`
- WebSocket: `ws://localhost:3001/ws`

For LAN access, bind both services to `0.0.0.0`, set the browser-visible server URL to the Mac Mini LAN address, and include the exact LAN web origin in the server allowlist. Never commit machine-specific addresses or secrets.

## Automated integration proof

The integration suite must start an ephemeral server and use two independent WebSocket clients to prove:

1. hello/guest sessions;
2. create/list/join;
3. automatic primitive-slice activation;
4. authoritative bounded movement;
5. snapshot acknowledgements;
6. invalid/duplicate input rejection;
7. process-local reconnect claim rotation;
8. return to lobby/room cleanup.

This suite supports but does not replace browser evidence.

## Required two-client run

### Preferred

- Client A: Mac Mini browser.
- Client B: Windows laptop at `192.168.1.87` or its saved hostname.

### Fallback

- Client A: Mac Mini host browser.
- Client B: a browser inside the existing VM with an independent OS/network session.

Two tabs/profiles/windows on macOS are not acceptable evidence.

### Scenario

1. Record build, protocol, config, host address, devices, OS, browsers, and graphics path.
2. Client A enters a name and creates a room.
3. Client B enters a different name, refreshes `Найти игру`, and joins A's room.
4. Confirm both clients enter one primitive scene and identify local/remote avatars.
5. Move Client A and confirm B sees movement/facing.
6. Move Client B and confirm A sees movement/facing.
7. Observe at least two minutes of simultaneous movement.
8. Trigger a disconnect/reconnect within 30 seconds and confirm identity/state resync.
9. Return to lobby and confirm room cleanup.
10. Record FPS/frame time, RTT, visible jitter/corrections, server tick/snapshot frequency, traffic observations, startup time, and result for each environment.
11. Attempt 100 ms RTT/2% loss only if reproducible shaping can be applied safely; otherwise record it as not executed.

## Evidence output

Store safe machine-readable results under `tests/evidence/` and summarize them in `specs/003-primitive-network-slice/test-report.md`. Do not store reconnect claims, credentials, tokens, private keys, or credential-store content.

## Stop rules

- `Ready for Review`: all automated gates pass and preferred or fallback browser scenario passes with evidence.
- `Needs Fix`: a scoped defect remains reproducible and can be corrected in MK-004.
- `Blocked`: neither the Windows laptop nor VM fallback can complete mandatory two-client proof, or another external dependency prevents it.
- Do not commit/push/open PR until Review ChatGPT records Accepted / Frozen.
