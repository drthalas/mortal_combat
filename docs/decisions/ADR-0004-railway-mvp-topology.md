# ADR-0004 — Railway MVP Topology and Ephemeral State

**Status**: Accepted / Frozen; deployment remains unimplemented
**Date**: 2026-07-31
**Decision source**: ALE-337 / MK-003

## Context

The accepted delivery target is Railway with future automatic deployment from `main`. The MVP needs browser delivery, always-on WSS, open-room discovery, guest sessions and authoritative matches, but no accounts, progression, ranking or retained match history.

## Decision

Plan two Railway services:

1. a public web-client service;
2. a public single-replica always-on game-server service containing logical guest-session, lobby/room and match modules.

Use generated/custom HTTPS domains, WSS, exact origin allowlists, Railway variables/secrets, `/health/live`, `/health/ready`, graceful drain and structured logs. Future `main` autodeploy waits for CI and uses path filters. PR previews are optional.

Keep rooms, guest sessions, reconnect claims and matches in memory. Do not add Redis or PostgreSQL. A restart/deploy ends active matches; process-local reconnect works only while the same instance retains state.

## Evidence

See the Railway research and links in [research.md](../../specs/002-technical-architecture/research.md) and the detailed [runtime boundaries](../../specs/002-technical-architecture/contracts/runtime-boundaries.md).

## Consequences

- Minimum operational surface and no unjustified persistence.
- Lobby and match lifecycle stay transactionally simple in one event loop.
- Single replica limits capacity/availability; deployments require visible interruption/drain behavior.
- Cross-restart recovery, multi-replica scaling, accounts/history and their data stores require new accepted requirements and ADRs.
- Actual service creation/deployment remains outside MK-003.

## Rejected Alternatives

- **Separate lobby service**: adds distributed lifecycle/failure modes without independent scale need.
- **Redis now**: operational and consistency cost without multi-replica or cross-restart requirement.
- **PostgreSQL now**: no durable account/history/progression entity exists.
- **Single service serving web and game traffic**: couples static releases and real-time process lifecycle, weakening drain/restart isolation.

## Reversal Triggers

Reopen when Owner requires active-match recovery across restart, load evidence requires multiple replicas, accounts/history become accepted, or Railway WSS validation cannot satisfy the transport contract.
