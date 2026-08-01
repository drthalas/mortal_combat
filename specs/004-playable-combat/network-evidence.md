# MK-005 Network and Impairment Evidence

**Status**: Physical independent-device run and controlled impairment passed.

## Baseline physical run

| Observation              | Mac Mini                                                   | Physical Windows laptop              | Result                                   |
| ------------------------ | ---------------------------------------------------------- | ------------------------------------ | ---------------------------------------- |
| Browser / graphics       | Chrome 150 / WebGPU                                        | Edge 150 / WebGL2                    | Pass; independent OS/browser/LAN clients |
| RTT                      | `0 ms` LAN HUD sample                                      | `1 ms` LAN HUD sample                | Pass; impairment measured separately     |
| FPS / frame time         | `60 FPS` / `16.67 ms`                                      | `60 FPS` / `16.67 ms`                | Pass                                     |
| Correction p95           | `0.00 m`                                                   | `0.00 m`                             | Pass; reconciliation enabled             |
| Backward hold            | `6.53 m`, 0 reversals, 0 tail jitter                       | `6.00 m`, 0 reversals, 0 tail jitter | Pass                                     |
| Tick / snapshot rate     | `59.982 Hz` / `19.994 Hz` shared server                    | same server                          | Pass                                     |
| Traffic / admission      | `692,404 B` inbound / `6,547,074 B` outbound shared server | same server                          | 0 rejected messages                      |
| Combat event consistency | 35 unique, 0 order violations                              | same 35, 0 order violations          | 0 cross-client mismatches                |

The run observed every required phase (`waiting`, `countdown`, `fighting`, `round_result`, `match_result`), the `FIGHT` banner, one blocked light (`Health -2`, `Guard -10`), two KO rounds, one match result, mutual rematch, reconnect with event watermark `35 → 35`, lobby return and an empty room list. The server's maximum observed tick duration was `3.778 ms`.

The Windows client used its installed Edge through an isolated headless CDP profile because the existing safe remote path did not expose an interactive desktop browser session. It remained a distinct physical Windows OS/browser/LAN client and used neither an existing browser profile nor stored credentials. Mac visual screenshots and both result views were inspected; the machine record is [`tests/evidence/mk005-2026-07-31.json`](../../tests/evidence/mk005-2026-07-31.json).

## Controlled impairment

- Target: 100 ms round-trip delay and 2% loss.
- Harness: seeded test-only WebSocket application-frame proxy, 50 ms scheduled each direction and one deterministic drop in each 50-frame cycle.
- Evidence run: 2026-07-31, seed `339`, four consecutive regression/evidence executions passed after the harness scenario was finalized.
- Configured: 50 ms client→server + 50 ms server→client, `2%` loss among eligible gameplay frames.
- Observed evidence execution: RTT `104.74 ms`; client→server `105` eligible / `2` dropped / `50.99 ms` mean forwarded delay; server→client `108` eligible / `2` dropped / `51.56 ms` mean forwarded delay.
- Result: stable backward movement with facing preserved, stop/deceleration, block accepted, one blocked light hit (`Health 98`, `Guard 90`), one authoritative light-attack KO/round result, unique monotonically ordered event IDs/sequences, and no duplicate authoritative effect.
- Reconnect companion test: authoritative `Health`, round wins, match result, latest event watermark, and the exact event-ID list survived reconnect; later snapshots contained neither duplicate damage nor a second `match_ended` event.

The proxy delays `input`, `combat_command`, `request_rematch`, `snapshot`, `ping`, and `pong`; loss applies to movement/combat/rematch commands and snapshots while handshake/lobby/control setup remains deterministic. It models delayed/dropped application frames above reliable ordered TCP, not raw operating-system packet loss, packet reordering, congestion, or jitter. The physical two-machine run remains the source of real LAN evidence.
