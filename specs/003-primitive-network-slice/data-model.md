# Data Model: Primitive Two-Client Network Slice

All identifiers are opaque non-empty strings. Display names are presentation only and never authorize state.

## GuestSession

| Field            | Rule                                                          |
| ---------------- | ------------------------------------------------------------- |
| `sessionId`      | Stable for one process-local guest session                    |
| `displayName`    | Trimmed 1–24 Unicode code points; control characters rejected |
| `connectionId`   | Current transport binding; replaced on resume                 |
| `status`         | `connected`, `reconnecting`, or `closed`                      |
| `participantId`  | Optional current participant                                  |
| `roomId`         | Optional current room                                         |
| `claimDigest`    | Server-only digest of current reconnect claim                 |
| `claimExpiresAt` | At most 30 seconds after disconnect/rotation policy           |
| `disconnectedAt` | Optional monotonic lifecycle timestamp                        |

Claims are confidential, one-use, session/participant bound, rotated after successful resume, and never logged or returned by diagnostics.

## Room

| Field                     | Rule                                                             |
| ------------------------- | ---------------------------------------------------------------- |
| `roomId`                  | Stable opaque identifier                                         |
| `creatorParticipantId`    | First participant                                                |
| `mode`                    | Current value `primitive-1v1`                                    |
| `capacity`                | Exactly 2 in MK-004                                              |
| `status`                  | `waiting`, `active`, or `closed`                                 |
| `participantIds`          | Ordered only for presentation; identity never derives from index |
| `createdAt` / `updatedAt` | Server time                                                      |

### Room transitions

```text
create → waiting(1)
waiting(1) + legal join → active(2)
waiting + creator leave/expiry → closed
active + participant leave → closed
active + temporary disconnect → active with reconnecting participant
closed → terminal cleanup
```

No new participant can join `active` or `closed`.

## ParticipantState

| Field                | Rule                                                             |
| -------------------- | ---------------------------------------------------------------- |
| `participantId`      | Stable room/match identity                                       |
| `sessionId`          | Owning guest session                                             |
| `displayName`        | Snapshot-safe presentation copy                                  |
| `avatar`             | `amber` or `cyan` primitive identity                             |
| `position`           | Finite `{x,z}` clamped to arena bounds                           |
| `facing`             | Finite normalized `{x,z}`; prior facing retained for zero vector |
| `connection`         | `connected` or `reconnecting`                                    |
| `lastProcessedInput` | Monotonic non-negative integer                                   |

No combat/resource fields exist in MK-004.

## InputCommand

| Field        | Rule                                                             |
| ------------ | ---------------------------------------------------------------- |
| `sequence`   | Integer 1…2^31-1 and greater than last accepted sequence         |
| `clientTime` | Finite client observation timestamp; never authoritative         |
| `move`       | Each axis finite and within [-1,1], normalized when magnitude >1 |
| `facing`     | Finite direction; normalized when non-zero                       |

Queues are bounded. A participant may contribute at most the configured sustained rate through a token bucket with bounded burst capacity. On each tick the server coalesces queued commands to the latest legal intent, applies one shared fixed-step movement step, and acknowledges that latest sequence.

## WorldSnapshot

| Field              | Rule                                                      |
| ------------------ | --------------------------------------------------------- |
| `roomId`           | Active room                                               |
| `serverTick`       | Monotonic integer                                         |
| `serverTime`       | Server wall-clock observation for interpolation/time sync |
| `participants`     | Bounded list of current transforms/connection states      |
| `acknowledgements` | `participantId → lastProcessedInput`                      |

Snapshots are authoritative full state for this slice and are emitted every three 60 Hz ticks.

## Reconnect lifecycle

```text
connected
  └─ transport close → reconnecting + 30 s deadline
reconnecting
  ├─ valid one-use claim → connected + claim rotation + resync
  └─ deadline/invalid claim → closed + room cleanup
```

The five-second grace mark is observable status only in MK-004; no combat pause/outcome exists.

## EvidenceRecord

| Field         | Rule                                                                         |
| ------------- | ---------------------------------------------------------------------------- |
| `feature`     | `MK-004`                                                                     |
| `build`       | Commit or working-tree marker plus protocol/config versions                  |
| `environment` | Device, OS, browser, GPU path, address                                       |
| `scenario`    | Ordered create/find/join/move/reconnect/return steps                         |
| `metrics`     | FPS/frame time, RTT, tick/snapshot rates, message/byte observations, startup |
| `result`      | Pass/fail/blocked with timestamp and deviations                              |
| `artifacts`   | Safe log/screenshot/video references when available                          |

Evidence records contain no reconnect claims, credentials, private keys, tokens, or full client network identifiers beyond the explicitly accepted test address.
