# Traceability: ALE-347 / MK-006D

This matrix reflects the implemented working tree, the 2026-08-02 automated evidence run, and the
final accepted direct physical Owner verdict.

| Requirement area               | Design source                                      | Actual implementation                                                                                | Verification/evidence                                                                                                                       |
| ------------------------------ | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Original arena/bounds/fallback | FR-001–007; `arena-design.md`                      | strict Broken Meridian manifest, definition, procedural builder, scene readiness/fallback            | arena definition/builder/contract tests; 31 draws, 17,020 tris, zero bound/collision mismatch; Owner accepted baseline                      |
| Authoritative VFX              | FR-008–013; `vfx-map.md`                           | versioned presentation definition/map/identity ledger and bounded fighter presentation               | mapping/dedupe/bounds tests; 33 identities/client, zero duplicates/mismatch, shake ≤0.08 m, hit hold ≤70 ms                                 |
| Original audio/settings        | FR-014–019; `audio-map.md`                         | 15 strict project-authored recipes, explicit silent ambience fallback, lifecycle-owned AudioEngine   | definition/synthesis/engine/settings/lifecycle tests; zero noise ambience/Git audio, zero active ambient source; physical shutdown accepted |
| UI lifecycle                   | FR-020–022; `presentation-polish.md`               | truthful loading/readiness, polished HUD/result/actions, reconnect state, collapsed diagnostics      | app-flow/settings tests, completed automated lifecycle, and accepted direct physical Owner verdict                                          |
| Animation transitions          | FR-023–026; transition table                       | eased policy, stable loops, bounded interruption, KO hold, victory/defeat terminal selection         | controller/scene/replica tests and 16 observed states; `hitLeft` unit-covered; current early baseline accepted with polish carry-over       |
| Four-fighter match/authority   | FR-027–028                                         | unchanged protocol/config/server authority with read-only presentation fan-out                       | 42 ordered equal events, best-of-three, all four previews, alternate pair, mirror, rematch/reconnect/return                                 |
| Performance/storage/evidence   | FR-029–036; `budgets.md`; `local-asset-storage.md` | performance telemetry, strict schema/runner, zero-binary manifest, inherited primary/backup verifier | Mac Mini + physical Windows automated facts; 2/2 local assets valid; zero new binary; physical Owner routes accepted                        |
| Living docs/review stop        | FR-037–038                                         | GDD, architecture, context, ADR-0009, implementation log, SpecKit, accepted evidence record          | JSON/local-link/SpecKit/full gates plus explicit Owner `Accepted / Frozen` verdict                                                          |

SC-001–010 and SC-012 have automated/structural evidence in
`tests/evidence/mk006d-2026-08-02.json` and the test report. SC-011 (direct physical MacBook + Windows
Owner acceptance) passed; the overall phase is represented as accepted while its visual/music
carry-over remains explicit.
