# Presentation and Animation Polish

## Flow hierarchy

1. **Entry/select**: name, four real previews, palette, controls, selection confirmation, create/find/join.
2. **Load**: explicit arena/fighter/audio readiness with recoverable fallback; network remains live.
3. **Intro**: locked identities, round score, concise controls, pointer-lock start/continue.
4. **Fight**: countdown/FIGHT, Health/Guard/timer/rounds/names/connection, restrained settings/details.
5. **Terminal**: KO remains visible; round/match result, winner/loser, rematch and return remain actionable.
6. **Connectivity**: waiting, disconnect countdown, reconnect/resumed, stale-result suppression.

Prototype telemetry stays available in development/details surfaces and via stable test selectors, not as the primary visual hierarchy.

## Animation transition policy

| Semantic family           |         Priority | Interruption                                                        | Blend direction           |
| ------------------------- | ---------------: | ------------------------------------------------------------------- | ------------------------- |
| idle/locomotion           |            10–20 | freely replaceable; stable loop not restarted by speed-only changes | eased 100–180 ms          |
| light/heavy/block         |            40–50 | authoritative higher-priority hit/Guard break/KO may interrupt      | eased 70–140 ms           |
| blocked hit/hit direction |               60 | new unique event or terminal may interrupt                          | fast-in, eased-out        |
| Guard break               |               70 | KO/reset only                                                       | distinct readable hold    |
| KO                        |               90 | reset only until terminal readability hold completes                | immediate bounded blend   |
| victory/defeat            | 80 after KO hold | reset/rematch                                                       | eased terminal transition |
| reset                     |    100 transient | establishes clean neutral anchor                                    | short deterministic blend |

- All one-shots require a new authoritative identity.
- Playback-rate-only locomotion updates do not restart the loop.
- Root motion is disabled; scene anchor remains server-owned.
- UI result may update immediately from authority, but its layout must not obscure the KO/terminal pose.

## Settings

Keep accepted sensitivity and camera-shake controls. Add master, music, SFX, and mute with bounded local persistence. Settings never enter room/protocol state and never remove critical visual/text feedback.
