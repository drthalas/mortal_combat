# Network Slice Contract

## Transport

- HTTP and WebSocket share one server listener.
- WebSocket upgrade path: `/ws`.
- Client Origin must match the configured exact allowlist unless development explicitly allows an empty Origin for non-browser contract tests.
- Each UTF-8 message is bounded by configured bytes and nesting/type schema.
- Protocol major version is `1`; incompatible versions receive `INCOMPATIBLE_PROTOCOL` and close.

## Envelope

```json
{
  "v": 1,
  "type": "message_type",
  "requestId": "optional-client-correlation-id",
  "payload": {}
}
```

Unknown envelope keys are rejected. Server errors use stable codes, an end-user-safe message, recoverability, and optional request correlation.

## Client to server

| Type          | Payload                                                 | Validation / effect                                                                                 |
| ------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `hello`       | `displayName`, optional `reconnectClaim`, `clientBuild` | First message only; creates or resumes a guest session; claim never logged                          |
| `list_rooms`  | empty                                                   | Returns current waiting/active room summaries                                                       |
| `create_room` | empty                                                   | Requires connected session outside a room; creates and joins one room                               |
| `join_room`   | `roomId`                                                | Requires current waiting room with one slot; stale/full/active is recoverable error                 |
| `input`       | `sequence`, `clientTime`, `move`, `facing`              | Active participant only; schema/rate/sequence/queue validation before enqueue                       |
| `ping`        | `clientTime`                                            | Echoed with server time for RTT observation                                                         |
| `leave_room`  | empty                                                   | Closes current primitive active room or removes waiting creator; returns affected sessions to lobby |

## Server to client

| Type             | Payload                                                                               | Meaning                                                                |
| ---------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `welcome`        | `sessionId`, `reconnectClaim`, `reconnectExpiresAt`, `serverBuild`, `protocolVersion` | Session established or resumed; claim replaces any previous claim      |
| `room_list`      | array of room summaries                                                               | Includes creator name, mode, occupancy, status, `joinable`, and reason |
| `room_joined`    | room detail and local `participantId`                                                 | Waiting membership established                                         |
| `slice_started`  | room detail, initial snapshot, config subset                                          | Second join activated the primitive scene                              |
| `snapshot`       | `WorldSnapshot`                                                                       | Authoritative transforms and input acknowledgements                    |
| `session_status` | status, optional grace/deadline                                                       | Connection/reconnect lifecycle observation                             |
| `room_closed`    | reason                                                                                | Active/waiting room ended; client returns to lobby                     |
| `pong`           | client/server timestamps                                                              | RTT estimate input                                                     |
| `error`          | stable code, safe message, recoverable, optional requestId                            | Rejected command without secret/internal leakage                       |

## Stable error codes

- `INVALID_MESSAGE`
- `MESSAGE_TOO_LARGE`
- `INCOMPATIBLE_PROTOCOL`
- `HELLO_REQUIRED`
- `ALREADY_IDENTIFIED`
- `INVALID_GUEST_NAME`
- `ALREADY_IN_ROOM`
- `ROOM_NOT_FOUND`
- `ROOM_NOT_JOINABLE`
- `ROOM_FULL`
- `NOT_IN_ACTIVE_ROOM`
- `INVALID_INPUT`
- `STALE_INPUT`
- `INPUT_RATE_LIMITED`
- `RECONNECT_INVALID`
- `RECONNECT_EXPIRED`
- `ORIGIN_NOT_ALLOWED`
- `INTERNAL_ERROR`

## HTTP

| Method/path         | Result                                                                        |
| ------------------- | ----------------------------------------------------------------------------- |
| `GET /health/live`  | Process alive, build/protocol/config identity                                 |
| `GET /health/ready` | Listener and scheduler ready; false on shutdown/drain                         |
| `GET /diagnostics`  | Redacted counts/rates/tick observations; no claims, names, tokens, or secrets |

## Rate and size defaults

| Limit                  | Initial value                     |
| ---------------------- | --------------------------------- |
| Envelope bytes         | 16 KiB control/simulation inbound |
| Input sustained rate   | 60 per second                     |
| Input burst            | 30                                |
| Input queue            | 120 commands per participant      |
| Control sustained rate | 10 per second                     |
| Guest name             | 1–24 Unicode code points          |
| Room capacity          | 2                                 |

All values are data-driven and covered by tests. Changes that alter compatibility require a protocol version decision.
