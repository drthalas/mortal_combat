# Network Protocol Contract

**Transport**: `wss://` WebSocket
**Major version**: `1` (planned)
**Encoding decision**: UTF-8 JSON for connection/lobby/control and initial vertical-slice simulation messages. The schema is encoding-independent; a tagged binary codec may replace high-frequency payloads behind the same semantic version if measured bandwidth/CPU exceeds budget.

This is a design contract, not an implemented API.

## Compatibility

- Client sends `connection.hello` first with supported protocol major/minor and build/config capabilities.
- Server accepts only a compatible major and responds with negotiated minor, build SHA, limits and time sync.
- Additive optional fields increment minor. Breaking discriminants/meaning increment major.
- Unknown optional fields are ignored; unknown message types or missing required fields are rejected.
- Old browser tabs receive `PROTOCOL_INCOMPATIBLE` with reload guidance, not an untyped disconnect.

## Common Envelope

```json
{
  "v": 1,
  "type": "input.command",
  "messageId": "opaque-client-or-server-id",
  "sentAtMs": 0,
  "sessionId": "server-issued-when-applicable",
  "roomId": "server-issued-when-applicable",
  "matchId": "server-issued-when-applicable",
  "clientSeq": 42,
  "serverTick": 1200,
  "payload": {}
}
```

Only fields meaningful to the direction/type are present. The server derives participant identity from the authenticated connection, never from payload IDs.

## Client → Server Messages

| Type | Key payload | Validation | Rejection / result |
|------|-------------|------------|--------------------|
| `connection.hello` | supported version, build, capabilities, guest request or reconnect claim | first message, origin, size, version, claim signature/expiry | `connection.welcome` or terminal error |
| `time.ping` | nonce, client send time | rate and finite timestamp | `time.pong`; excess ignored/rate error |
| `room.list.request` | cursor/filter | connection active, bounded filter | `room.list.snapshot` |
| `room.create` | safe room label/options | rate, sanitized length, allowed mode/capacity | `room.state` or typed error |
| `room.join` | room ID | visible/open/not full/not already bound | `room.state` or stale/full error |
| `room.leave` | reason code | membership and lifecycle | `room.left`; may close room |
| `fighter.select` | fighter ID | enabled roster, lobby state, participant membership | new `room.state` or invalid selection |
| `ready.set` | boolean | selection complete, lobby state | new `room.state` |
| `match.bootstrap.ack` | config/protocol hashes, assets ready | exact hashes, deadline, participant | countdown or compatibility/asset error |
| `input.command` | seq, intended tick, move axes, vertical intent, facing/camera intent, buttons | active match, finite/bounded values, sequence/tick windows, max rate, legal bitset | processed/acknowledged in snapshot or `INPUT_REJECTED` diagnostic |
| `rematch.vote` | accept/decline | post-match, one current vote | updated room state |
| `session.resume` | one-use reconnect claim, last snapshot/event IDs | signature, expiry, binding, match reservation, replay | new claim + resync or reconnect error |
| `client.error.report` | stable client code, sanitized context, build IDs | allowlisted fields, size/rate, no token/payload dump | optional acknowledgement |

### Input payload

```json
{
  "seq": 42,
  "intendedServerTick": 1200,
  "move": {"x": 0.0, "y": 0.0},
  "vertical": 0.0,
  "facing": {"x": 0.0, "y": 0.0},
  "buttons": 0
}
```

Axes are normalized and the button bit allocation is protocol-versioned. An input requests intent; it never includes position, velocity, target hit, damage, resources, or result.

## Server → Client Messages

| Type | Key payload | Delivery meaning |
|------|-------------|------------------|
| `connection.welcome` | session, reconnect claim, negotiated version, limits, server/build time | connection active |
| `time.pong` | nonce, echoed time, receive/send server times | client estimates RTT/offset |
| `room.list.snapshot` | revision, bounded public room summaries, next cursor | replaces listed view at revision |
| `room.state` | revision, room state, participants/teams, selections, ready/rematch flags | authoritative room projection |
| `room.left` | room ID, reason | membership ended |
| `match.bootstrap` | match ID, participants/teams, fighter/config/arena IDs+hashes, tick/rates, spawn states, limits | load/verify before ack |
| `state.snapshot` | tick, acknowledged input per participant, round clock/state, fighter/projectile states | authoritative reconciliation baseline |
| `combat.events` | first/last event IDs, ordered zero-to-many events | semantic reliable outcomes/cues |
| `round.result` | reason, winner/tie, health percentages, score | immutable authoritative result |
| `match.result` | winner, round records, terminal reason | immutable authoritative result |
| `session.reconnected` | new one-use claim, full snapshot, next event ID | resume succeeded |
| `network.quality` | coarse supported/degraded/unsupported state and observations | transparent degradation UX |
| `service.restart` | deadline, recoverability | graceful drain warning; not a resume promise |
| `error` | code, recoverable, correlation ID, retry hint, safe message | stable user/app handling |

### Snapshot semantic shape

```json
{
  "tick": 1200,
  "ackInputSeq": {"participant-a": 42, "participant-b": 39},
  "round": {"state": "active", "remainingTicks": 3456},
  "fighters": [
    {
      "participantId": "participant-a",
      "fighterId": "sub_zero",
      "position": [0, 0, 0],
      "velocity": [0, 0, 0],
      "facing": [0, 1],
      "action": {"id": "action-id", "phase": "startup", "phaseTick": 2},
      "resources": {"health": 1000, "guard": 1000, "energy": 0}
    }
  ],
  "projectiles": []
}
```

Authoritative resource units may use fixed integers internally (for example 1000 = 100.0 display units) to avoid schema changes and reduce floating drift. Presentation labels and animation clips are resolved locally from IDs.

### Combat event shape

```json
{
  "eventId": 818,
  "tick": 1201,
  "kind": "attack.resolved",
  "sourceParticipantId": "participant-a",
  "actionId": "action-id",
  "targets": [
    {
      "participantId": "participant-b",
      "outcome": "hit",
      "healthDelta": -120,
      "guardDelta": 0,
      "energyDelta": 20,
      "reactionId": "light-hit"
    }
  ]
}
```

The target array preserves future multi-target attacks without implementing team modes.

## Ordering, Reliability, and Reconciliation

- WebSocket preserves transport ordering, but application IDs still make duplicate/replay behavior explicit after reconnect.
- Lobby states carry monotonically increasing `revision`; stale commands are rejected or applied only when safe/idempotent.
- Input sequence is per participant/match. Server snapshots acknowledge the greatest contiguous processed sequence.
- Combat events have match-global event IDs. Clients deduplicate and can request a full resync through reconnect/session flow.
- The server retains enough recent snapshots/events for the 30-second process-local reconnect window, subject to memory budget.
- Client render time is behind server time by an interpolation buffer. Local replay uses only shared movement logic and unacknowledged inputs.

## Error Codes

| Code | Recoverable | User handling |
|------|-------------|---------------|
| `PROTOCOL_INCOMPATIBLE` | after reload/deploy | reload/update page |
| `UNSUPPORTED_BROWSER` | maybe fallback | explain WebGL2/WebGPU capability |
| `ROOM_STALE`, `ROOM_FULL`, `ROOM_NOT_JOINABLE` | yes | return to refreshed room list |
| `INVALID_SELECTION`, `INVALID_TRANSITION` | yes | keep authoritative state and explain |
| `INPUT_REJECTED` | normally yes | reconcile; log reason class, never trust client |
| `RATE_LIMITED` | after backoff | disable repeat action temporarily |
| `RECONNECT_EXPIRED`, `RECONNECT_REPLAYED` | new room only | return to entry flow |
| `ASSET_LOAD_FAILED` | retry/fallback | retry, lower quality, or leave safely |
| `NETWORK_UNSUPPORTED` | maybe | expose degraded/unsupported condition |
| `SERVICE_RESTART`, `SERVICE_UNAVAILABLE` | new connection | bounded retry, then entry flow |
| `INTERNAL_ERROR` | unknown | show correlation ID, no internal details |

## Limits and Abuse Controls

- Per-message and per-connection byte limits; close on repeated oversize/invalid frames.
- Token-bucket rates by message class and connection/IP with conservative private-MVP limits.
- Exact `Origin` allowlist for browser upgrades; TLS only in public environments.
- Reconnect tokens are short-lived, audience/match-bound and single-use; never in URLs, room lists, logs or analytics.
- No client-reported state mutation bypasses server validation.
- Sequence/tick windows reject replay and future flooding.
- Display names are normalized/sanitized for rendering and logs; they are not identity.
- Server reports coarse rejection classes to clients and detailed allowlisted fields to logs.

## Future Binary Codec Gate

Switch high-frequency `input.command`/`state.snapshot` to binary only when evidence shows JSON exceeds any of:

- average per-client gameplay traffic budget;
- encode/decode CPU budget;
- garbage-collection/frame-time budget.

The change must preserve message semantics, golden contract fixtures, version negotiation, browser diagnostics, and a temporary compatibility migration path.
