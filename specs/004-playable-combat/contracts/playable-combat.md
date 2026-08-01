# Playable Combat Protocol Contract

## Compatibility

- Protocol major version: `2`.
- Version 1 is intentionally incompatible because participant simulation state, combat commands, lifecycle, and events are required additions.
- HTTP and WebSocket remain on one listener; upgrade path remains `/ws`.
- Strict envelope, origin allowlist, UTF-8 JSON, schema validation, message-size limit, request correlation, and safe stable errors remain mandatory.

## Envelope

```json
{
  "v": 2,
  "type": "message_type",
  "requestId": "optional-client-correlation-id",
  "payload": {}
}
```

Unknown fields and unknown message types are rejected. No command carries a trusted hit, damage, winner, timer, or transform.

## Client to server

| Type              | Payload                                                         | Validation / effect                                                                |
| ----------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `hello`           | `displayName`, optional one-use `reconnectClaim`, `clientBuild` | First message only; creates/resumes guest and rotates claim                        |
| `list_rooms`      | empty                                                           | Returns public waiting/active summaries                                            |
| `create_room`     | empty                                                           | Creates room and immediately starts the host's waiting-arena slice                 |
| `join_room`       | `roomId`                                                        | Joins one waiting room, closes it to joins, resets both fighters, starts countdown |
| `input`           | `sequence`, `clientTime`, `move`, `facing`                      | Waiting/active participant; movement schema/rate/sequence/queue validation         |
| `combat_command`  | `sequence`, `clientTime`, `action`                              | Active-room participant; accepts light/heavy/block intent only under combat rules  |
| `request_rematch` | empty                                                           | Match-result only; starts fresh match after both requests                          |
| `ping`            | `clientTime`                                                    | Echoes server time for RTT/clock-offset observation                                |
| `leave_room`      | empty                                                           | Closes the current two-seat room and returns connected participants to lobby       |

`combat_command.action` is one of `light`, `heavy`, `block_start`, `block_end`.

## Server to client

| Type             | Payload                                                                      | Meaning                                                                              |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `welcome`        | session/reconnect/build/version fields                                       | Guest session established or resumed                                                 |
| `room_list`      | `rooms[]`                                                                    | Waiting room remains joinable; active room is visible but closed                     |
| `room_joined`    | room detail, local participant ID                                            | Membership established; retained as a control acknowledgement                        |
| `slice_started`  | room, participant ID, full initial snapshot, simulation/combat config subset | Host enters waiting arena or participant resyncs/joins                               |
| `snapshot`       | `WorldSnapshotV2`                                                            | Full authoritative simulation, combat, lifecycle, event window, and acknowledgements |
| `session_status` | connection state, participant/deadline                                       | Existing reconnect lifecycle                                                         |
| `room_closed`    | stable reason                                                                | Room ended and connected client returns to lobby                                     |
| `pong`           | client/server timestamps                                                     | RTT and clock-offset observation                                                     |
| `error`          | stable safe code/message/recoverability/request ID                           | Rejected command without internal or secret leakage                                  |

## Participant snapshot

Required fields:

```json
{
  "participantId": "uuid",
  "displayName": "Guest",
  "avatar": "amber",
  "position": { "x": -2, "z": 0 },
  "velocity": { "x": 0, "z": 0 },
  "facing": { "x": 1, "z": 0 },
  "angularVelocity": 0,
  "connection": "connected",
  "lastProcessedInput": 0,
  "lastProcessedCombatCommand": 0,
  "health": 100,
  "guard": 100,
  "action": { "type": "idle" },
  "cooldownUntilTick": 0,
  "roundWins": 0,
  "rematchRequested": false
}
```

Action variants are strict and follow `data-model.md`.

## Match snapshot

Required fields:

- phase, phase start tick, round number, best-of-three marker;
- optional countdown/round end ticks;
- sudden-death flag;
- optional round/match winner and result reason;
- latest event sequence and ordered bounded recent events.

Clients derive the countdown number and timer from authoritative ticks/config. They never decrement authoritative state as a source of truth.

## Stable error codes

Existing MK-004 codes remain, with `NOT_IN_ACTIVE_ROOM` interpreted as not in a playable waiting/active room for movement. Add:

- `INVALID_COMBAT_COMMAND`
- `STALE_COMBAT_COMMAND`
- `COMBAT_RATE_LIMITED`
- `COMBAT_NOT_ACTIVE`
- `COMBAT_ACTION_BLOCKED`
- `REMATCH_NOT_AVAILABLE`

Wrong phase, cooldown, or action-state rejection is recoverable and does not close the connection. Protocol incompatibility remains non-recoverable.

Only one unprocessed combat command per participant may be pending for the next authoritative tick. A second distinct command in that window is rejected as `COMBAT_ACTION_BLOCKED`; this prevents a same-tick burst from observing stale pre-command action/cooldown state.

## Initial validated limits

| Limit                    | Value           |
| ------------------------ | --------------- |
| Inbound envelope         | 16 KiB          |
| Movement sustained/burst | 60/s + 30 burst |
| Movement queue           | 120             |
| Combat sustained/burst   | 12/s + 6 burst  |
| Combat queue             | 24              |
| Control sustained rate   | 10/s            |
| Recent event window      | 32              |
| Room capacity            | 2               |

All arrays, strings, sequences, numeric values, and discriminated variants are bounded by strict schemas.

The predicting browser additionally caps outstanding unacknowledged movement inputs at the existing movement burst value (`30`). This is client backpressure, not a larger server tolerance; a command is neither predicted nor sent while the cap is full.

## Authority rules

- Server fixed ticks are the only clock for action phase, cooldown, countdown, timer, guard break, KO, round, and match transitions.
- Server computes range/arc and block direction from its participant state.
- Two attacks first resolving on the same tick inspect the same pre-damage state and may trade.
- Event IDs/sequences originate only on the server.
- Snapshot repetition is expected; client presentation deduplicates events.
- Reconnect starts from the full current snapshot and latest event watermark.

## HTTP diagnostics extension

`GET /diagnostics` retains redacted MK-004 fields and may add aggregate rooms-by-phase, accepted/rejected combat command counts, event count, and tick timing. It must not expose display names, reconnect claims, session/participant identifiers, raw messages, or credentials.

## Compatibility tests

Contract coverage must prove:

1. valid version-2 messages encode/decode;
2. version 1 is rejected as incompatible by the version-2 server/client decoder path;
3. unknown/extra fields, oversized messages, invalid vectors/resources/actions/events are rejected;
4. snapshots and recent events remain bounded;
5. secret-like fields cannot enter diagnostics/evidence schemas;
6. stale/duplicate movement/combat sequence handling produces stable errors without state mutation.
