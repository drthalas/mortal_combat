# Quickstart: MK-006D Local MVP Verification

## Prerequisites

- Node.js 24–26 and pnpm 11.9.x.
- Exact feature branch and clean tracked working tree before evidence capture.
- Mac Mini and both physical clients on the same trusted LAN.
- Physical MacBook Chrome and physical Windows Edge/Chrome; Screen Sharing and VM are diagnostic only.

## Automated gates

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --audit-level=high
pnpm asset:roster:local:verify
git diff --check
```

The accepted local asset roots are supplied through environment configuration and are never printed or committed. Run the new MVP asset validator and evidence schema checks through the package scripts added by this feature.

## LAN run

Start the authoritative server and Vite client on `0.0.0.0` with an explicit origin allowlist containing both localhost and the Mac Mini LAN URL. Both physical devices open the same `http://<mac-mini-lan-ip>:<web-port>` address. Do not use a cached feature build; record the visible build identity and HEAD.

## Required physical scenario

1. On both devices enter names; cover every fighter and palette family, including one mirror.
2. Create on one client, find/join on the other, verify arena loading/readiness, intro/countdown/FIGHT, and matching selections.
3. Exercise Pointer Lock, camera-relative movement, light/heavy/block/Guard break/hit/KO, both result paths, rematch, reconnect, and return.
4. Verify distinct frost/flame/storm/blade accents, exact-once VFX/audio, mute/volume/shake/sensitivity, fallback, and terminal-animation readability.
5. Complete best-of-three; compare authoritative event order/resources/round score/winner.
6. Record FPS/frame/load/draw/material/GPU/audio/arena facts and the Owner qualitative verdict.

## Stop

If either physical device is unavailable or a hard gate fails, record the exact blocker and use `Blocked` or `Needs Fix`. Do not publish or deploy. Stop at Owner review after updating evidence and ALE-347.
