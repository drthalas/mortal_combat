# ADR-0009: Local MVP Arena, Authoritative Presentation, and Original Audio

**Status**: Proposed for review; implemented and automation-backed in MK-006D

**Date**: 2026-08-02

## Context

ALE-347 requires a cohesive local MVP presentation over the accepted MK-006C four-fighter network match: one original production-oriented arena, lighting/environment, authoritative VFX mapping, safe original audio, UI polish, animation-transition remediation, local asset discipline, and direct physical MacBook/Windows acceptance. Railway, Cloudflare, deployment, new combat mechanics, protocol changes, dependencies, protected content, and new heavy Git binaries are excluded.

The server already owns a flat `16 m × 10 m` combat footprint, snapshots, combat events, phase transitions, resources, KO, result, reconnect, and rematch. Expanding collision, bounds, or wire messages solely for decoration would violate the frozen authority boundary. The remaining regular-Git binary headroom is also insufficient for a conventional arena/audio package.

## Decision

Build **Broken Meridian** as a manifest-driven procedural Babylon scene around the exact existing authoritative floor and boundary. All ruins, calibration structures, horizon elements, light, fog, and environment are decorative, non-colliding, non-pickable, and outside gameplay authority. A coherent minimal floor/boundary/light fallback remains playable. Runtime inventory and budgets cover meshes, materials, triangles, draw-call estimate, and GPU-memory estimate.

Map VFX and audio only from stable authoritative identities: combat event sequence, server tick, match phase, participant/result identity, or a derived footstep cadence keyed to authoritative velocity and tick. One bounded identity ledger prevents duplicate presentation during repeated snapshots and reconnect. Effects are procedural, capped, short-lived, readable without color alone, and cannot alter hit, damage, Guard, movement, camera intent, round, or result.

Generate the original audio package at runtime from versioned numeric synthesis recipes. Canonical mono Int16 PCM bytes and SHA-256 checksums make provenance and validation reproducible without committing audio binaries. One App-owned Web Audio engine serves UI and match cues through master/music/SFX buses, persistent bounded settings, gesture unlock, voice caps, duplicate suppression, and a documented silence fallback.

Owner remediation amendment (2026-08-02): the original noise-mixed ambient bed was rejected as hiss.
Audio `1.1.0` therefore uses explicit zero-gain/non-looping silence and does not create an ambient
source. The engine owns source/gain/listener records and exposes start/pause/resume/stop/dispose,
active-source, and duplicate-loop telemetry. Lobby/disconnect stop all sources; visibility pauses;
App unmount, `pagehide`, and `beforeunload` also disconnect buses and close the AudioContext.

Keep animation ownership unchanged: server state/event semantics select clips; root transforms remain authoritative. Smooth bounded crossfades and a short KO hold preserve terminal readability before victory/defeat without changing combat timing.

Use the inherited MK-006C checksummed primary/backup local workspace. MK-006D adds zero heavy local entries and zero regular-Git binary bytes. Direct physical MacBook Chrome and physical Windows Edge/Chrome plus an explicit Owner verdict remain hard acceptance gates; Mac Mini, Screen Sharing, VM, CDP, and automation provide diagnostics but not the qualitative native verdict.

## Consequences

- The local match gains a coherent original arena, lighting, VFX, audio, UI, and animation presentation without changing server authority or the protocol/config identity.
- Procedural content and synthesis recipes are diff-reviewable, deterministic, provenance-safe, and consume no new binary budget.
- Arena decoration cannot introduce hidden collision, sightline authority, height advantage, or gameplay disagreement.
- Web Audio may remain locked or fail on a device; the match stays fully playable through silence fallback and visible telemetry.
- The local MVP proves one cohesive presentation direction but does not resolve the broader product arena dimensions/verticality question or authorize public deployment.
- Publication remains forbidden until Owner and Review ChatGPT accept the unchanged review diff.

## Alternatives considered

- **Commit conventional arena textures/models and audio files**: rejected because the regular-Git binary budget is nearly exhausted and no new remote asset transport is authorized.
- **Use free web assets or generated third-party music**: rejected because provenance, redistribution, network access, and stylistic consistency would add avoidable risk.
- **Drive effects from local hit guesses or animation callbacks**: rejected because clients could disagree and reconciliation could replay effects.
- **Add decorative collision or expand server bounds**: rejected because ALE-347 is presentation polish, not a combat-geometry/protocol phase.
- **Use only CSS/DOM feedback**: rejected because arena-space contact, block, Guard break, KO, and identity readability require bounded scene presentation.
- **Treat Mac Mini Screen Sharing as final Mac evidence**: rejected by the permanent Owner test-environment rule.

## Evidence

- Full package: `specs/008-local-mvp-polish/`
- Runtime manifests: `apps/web/public/assets/arena/`, `apps/web/public/assets/presentation/`, and `apps/web/public/assets/audio/`
- Provenance/policy: `assets/arena/`, `assets/audio/`, and `assets/local/mk006d-local-assets.json`
- Test report: `specs/008-local-mvp-polish/test-report.md`
- Physical evidence record: pending direct Owner run; it must not be inferred from Mac Mini automation
