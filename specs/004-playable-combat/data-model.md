# Data Model: Playable 1×1 Combat Slice

## Shared scalar and vector conventions

- Horizontal positions and ranges use metres on the `x/z` plane.
- Linear velocity uses metres per second.
- Facing is a normalized horizontal vector; angular velocity uses radians per second.
- Durations are configured in milliseconds and compiled to integral server ticks for state transitions.
- Health and Guard are bounded numbers in `[0, 100]`.
- All identifiers are opaque; event order uses a separate monotonic integer.

## Participant Simulation State

| Field                        | Type                   | Rules                                                     |
| ---------------------------- | ---------------------- | --------------------------------------------------------- |
| `participantId`              | opaque UUID            | Stable for room lifetime and reconnect                    |
| `sessionId`                  | opaque UUID            | Server-only; never sent as opponent identity              |
| `displayName`                | string                 | 1–24 visible Unicode code points                          |
| `avatar`                     | `amber \| cyan`        | Primitive visual identity only                            |
| `position`                   | `Vec2`                 | Clamped to arena bounds                                   |
| `velocity`                   | `Vec2`                 | Bounded by configured move speed; shared prediction state |
| `facing`                     | normalized `Vec2`      | Non-zero, shortest-arc updated                            |
| `angularVelocity`            | number                 | Bounded by configured maximum turn speed                  |
| `connection`                 | connected/reconnecting | Existing grace lifecycle                                  |
| `lastProcessedInput`         | integer                | Movement acknowledgement watermark                        |
| `lastProcessedCombatCommand` | integer                | Combat acknowledgement watermark                          |
| `health`                     | number                 | Starts at 100; server mutation only                       |
| `guard`                      | number                 | Starts at 100; server mutation only                       |
| `action`                     | Participant Action     | Idle/block/attack/guard break/KO state                    |
| `cooldownUntilTick`          | integer                | Earliest tick another attack may start                    |
| `roundWins`                  | `0 \| 1 \| 2`          | Match score                                               |
| `rematchRequested`           | boolean                | Valid only in match-result phase                          |

### Invariants

- Authority and prediction advance `position`, `velocity`, `facing`, and `angularVelocity` through the same pure locomotion transition.
- Only the server advances Health, Guard, action phases, cooldowns, round wins, and rematch state.
- A participant cannot be both blocking and attacking.
- `knocked_out` and `guard_break` reject attack/block-start commands.
- Reconnect cannot reset resources, cooldowns, action, score, or event watermarks.

## Movement Input Intent

| Field        | Type                       | Rules                                                                      |
| ------------ | -------------------------- | -------------------------------------------------------------------------- |
| `sequence`   | positive integer           | Strictly increasing per participant connection/room continuity             |
| `clientTime` | non-negative finite number | Observation only; not trusted for simulation order                         |
| `move`       | bounded `Vec2`             | Normalized by shared logic; world-space result of camera-relative sampling |
| `facing`     | bounded `Vec2`             | Desired facing; zero means preserve current target                         |

The browser normalizes camera-relative intent into world space and holds one sampled camera basis until the active key combination changes, so camera-follow movement cannot rotate an in-progress gesture. Movement queues retain only bounded recent intent. The server processes the latest accepted intent per tick. Prediction stores the same intent with the full pre/post locomotion state needed for replay, and the client does not exceed the configured outstanding-input burst while transport acknowledgements are pending.

## Participant Action

Discriminated state:

- `idle`
- `blocking` with `startedAtTick`
- `attacking` with `attack: light | heavy`, `startedAtTick`, current `phase`, and `resolved` flag
- `guard_break` with `endsAtTick`
- `knocked_out` with `atTick`

Attack phase is derived from authoritative tick and attack definition:

```text
windup → active → recovery → idle
```

The first active tick is the only hit-resolution point for the primitive attack. Cooldown remains independently enforced even if the state has returned to idle.

## Combat Command

| Field        | Type                              | Rules                                     |
| ------------ | --------------------------------- | ----------------------------------------- |
| `sequence`   | positive integer                  | Strictly increasing combat command stream |
| `clientTime` | non-negative finite number        | Diagnostics only                          |
| `action`     | light/heavy/block_start/block_end | Intent, never a trusted hit               |

Commands are rejected when stale, duplicated, out of order, over-rate, wrong phase, invalid for current participant state, inside attack cooldown, or when another command for that participant is already pending for the next server tick. The one-pending-command admission rule prevents a burst from validating multiple actions against the same pre-tick state. `block_end` is idempotent when already not blocking; it advances the sequence but does not emit a duplicate event.

## Attack Definition

| Field                 | Type                 | Rules                                    |
| --------------------- | -------------------- | ---------------------------------------- |
| `kind`                | light/heavy          | Unique key                               |
| `windupMs`            | positive integer     | Converted to at least one tick           |
| `activeMs`            | positive integer     | Converted to at least one tick           |
| `recoveryMs`          | non-negative integer | May be zero only if validated explicitly |
| `cooldownMs`          | positive integer     | At least total phase duration            |
| `range`               | positive number      | Horizontal centre-to-centre maximum      |
| `arcDegrees`          | `(0, 180]`           | Full frontal cone angle                  |
| `healthDamage`        | positive number      | Unblocked effect                         |
| `blockedHealthDamage` | non-negative number  | No greater than unblocked damage         |
| `guardDamage`         | positive number      | Applied only to a valid block            |

## Combat Event

| Field                      | Type                         | Rules                                                                                                    |
| -------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| `eventId`                  | opaque UUID                  | Globally unique observation identifier                                                                   |
| `eventSequence`            | positive integer             | Strictly increasing inside one room                                                                      |
| `serverTick`               | non-negative integer         | Authoritative occurrence tick                                                                            |
| `type`                     | event discriminator          | attack_started, blocked, hit, guard_broken, KO, round_started, round_ended, match_ended, rematch_started |
| `actorParticipantId`       | participant ID               | Required for actor-driven events                                                                         |
| `targetParticipantId`      | participant ID               | Required for targeted combat events                                                                      |
| `attack`                   | optional light/heavy         | Only attack-related events                                                                               |
| `healthDelta`              | optional non-positive number | Authoritative applied delta                                                                              |
| `guardDelta`               | optional non-positive number | Authoritative applied delta                                                                              |
| `roundWinnerParticipantId` | optional participant ID      | Result event only                                                                                        |

### Invariants

- An event sequence is generated once and never reused.
- A `(roomId, eventSequence)` is applied at most once by a client.
- Snapshots may repeat recent events; repeated delivery is expected and harmless.
- State is authoritative even when a presentation-only event is not retained in the recent window.

## Round State

| Field                 | Type                                                 | Rules                                    |
| --------------------- | ---------------------------------------------------- | ---------------------------------------- |
| `roundNumber`         | positive integer                                     | Starts at 1; replay does not award a win |
| `phase`               | waiting/countdown/fighting/round_result/match_result | Authoritative lifecycle                  |
| `phaseStartedAtTick`  | integer                                              | Monotonic tick boundary                  |
| `countdownEndsAtTick` | optional integer                                     | Present only during countdown            |
| `roundEndsAtTick`     | optional integer                                     | Present during fighting                  |
| `suddenDeath`         | boolean                                              | One extension maximum                    |
| `winnerParticipantId` | optional participant ID                              | One winner when applicable               |
| `resultReason`        | optional KO/timeout/double_ko/tie_replay             | Result reason                            |

### State transitions

```text
waiting --second join/reset--> countdown
countdown --deadline--> fighting
fighting --KO/timeout--> round_result
round_result --winner has <2 wins--> countdown
round_result --winner reaches 2 wins--> match_result
round_result --replay result--> countdown (same score)
match_result --both rematch--> countdown (score reset)
any room phase --leave/expiry--> closed
```

No round timer or combat resolution occurs in waiting, countdown, round-result, or match-result.

## Match State

| Field                 | Type                       | Rules                                    |
| --------------------- | -------------------------- | ---------------------------------------- |
| `bestOf`              | literal `3`                | Fixed MK-005 rule                        |
| `round`               | Round State                | Current authoritative round              |
| `winnerParticipantId` | optional participant ID    | Only in match result                     |
| `latestEventSequence` | non-negative integer       | Reconnect/idempotence watermark          |
| `recentEvents`        | bounded Combat Event array | Ordered ascending, newest bounded window |

## Room

Existing room identity/capacity/participants remain. Public room status stays `waiting` while the host moves alone and changes to `active` on the second successful join. The internal match phase distinguishes countdown/fighting/results. A closed room is removed from public listing and process-local registry.

## World Snapshot v2

```text
WorldSnapshot
├── roomId
├── serverTick
├── serverTime
├── participants[]
│   ├── identity/presentation
│   ├── position, velocity, facing, angularVelocity
│   ├── movement/combat acknowledgements
│   └── Health, Guard, action, cooldown, score, connection
└── match
    ├── lifecycle/timer/result
    ├── winner/rematch state
    ├── latestEventSequence
    └── recentEvents[]
```

The local client restores authoritative locomotion state, drops acknowledged movement inputs, replays the remainder, and never predicts combat damage/results. Remote participants interpolate transform/facing while resource/action/match state follows the newest authoritative snapshot.

## Evidence Record Extension

The MK-005 safe evidence record extends, but does not invalidate, MK-004 evidence with:

- final control configuration identity and constants;
- direction/backward/turn observations per physical client;
- combat actions exercised and authoritative final score;
- event sequences observed, duplicate count, and consistency result;
- countdown/round/timer/rematch/reconnect results;
- FPS, RTT, corrections, tick/snapshot rates, traffic;
- impairment seed, configured delay/loss, delivered/dropped frame counts;
- known limitations and pass/fail status.

Reconnect claims, session secrets, credentials, private host access details, and raw credential-store content are forbidden evidence fields.
