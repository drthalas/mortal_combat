# Contract: Camera Intent, Roster Selection, and Protocol v3

## Compatibility

- Protocol major version: `3`.
- Version 2 is rejected because it cannot represent mandatory selected fighter/palette or attack-facing intent.
- Transport, exact origin allowlist, 16 KiB envelope bound, strict JSON schemas, rates/sequences, reconnect-claim security, and stable safe errors remain unchanged.
- No message contains a trusted target, hit, damage, resource change, transform, winner, local asset root, or credential.

## Stable identifiers

```text
fighterId: aster-rime | kestrel-vale | orun-coil | sena-gale
paletteId: primary | alternate
avatar/seat marker: amber | cyan
```

Fighter/palette IDs are original internal content identity. `avatar` remains a seat marker and deterministic mirror fallback.

## Client-to-server changes

| Type                             | v3 payload                            | Rule                                                                  |
| -------------------------------- | ------------------------------------- | --------------------------------------------------------------------- |
| `create_room`                    | `{ fighterId, paletteId }`            | required confirmed selection; server validates before room mutation   |
| `join_room`                      | `{ roomId, fighterId, paletteId }`    | server validates room and selection before activation                 |
| `input`                          | existing movement payload             | `move` is camera-relative world intent; `facing` is camera-yaw intent |
| `combat_command` light/heavy     | `{sequence,clientTime,action,facing}` | facing is normalized intent; server caps startup turn                 |
| `combat_command` block start/end | existing fields without facing        | secondary-button hold/release only                                    |

Unknown/extra fields remain rejected. A facing field on block or missing facing on attack is invalid.

## Server-to-client changes

### Participant

Every participant in `room_joined`, `slice_started`, and `snapshot` includes required `fighterId` and `paletteId`. Values are immutable for room lifetime and survive reconnect/rematch.

### Room summary

Waiting room summaries include creator fighter/palette IDs so the room browser can present useful locked selection without revealing session IDs.

### Slice config

The existing config adds:

- camera config needed by the browser;
- `configVersion` and the exact four bounded fighter profiles;
- attack-start turn cap within each profile.

The server still owns profile lookup. Client profile data exists only for prediction/presentation and is checked against the participant fighter ID.

## Selection lifecycle

1. Guest completes local character selection.
2. Create/join command carries one confirmed pair.
3. Server validates both IDs and creates participant state atomically.
4. Host enters waiting arena immediately with its selected fighter.
5. Second valid join makes both selections visible, resets spawns, and starts countdown.
6. Reconnect/resync repeats the same selections in full state.
7. Mutual rematch preserves selections.
8. Room leave/close returns clients to selection; a later create/join sends a fresh confirmation.

Invalid selection emits `INVALID_SELECTION`, is recoverable, and creates/joins no room.

## Authoritative attack-facing rule

At attack acceptance:

```text
requested = normalize(command.facing)
delta = shortestAngle(authoritativeFacing, requested)
boundedDelta = clamp(delta, -profile.attackStartupTurn, +profile.attackStartupTurn)
attackFacingTarget = authoritativeFacing + boundedDelta
```

During windup, the ordinary bounded angular transition moves toward this target. The target does not track an opponent or later camera changes. Active geometry uses the actual authoritative facing. The target is cleared on action completion/interruption/reset. Out-of-arc/range remains a miss.

## Prediction and reconciliation

- Movement prediction uses the selected profile supplied in slice config.
- The client sends current camera-facing intent at the accepted input rate.
- Reconciliation restores full authoritative position/velocity/facing/angular velocity, then replays only unacknowledged movement inputs with the same profile.
- Combat results and startup-turn target remain unpredicted authoritative state; any facing correction remains measured under the existing p95 gate.
- Thresholds/rates are not increased to hide mismatch.

## Asset/runtime contract

- Roster manifest and accepted fighter asset manifest are same-origin.
- One source GLB container may serve all fighter definitions once per scene cache.
- Every participant receives independent hierarchy/skeleton/animation/material/module/marker/effect/disposal state.
- Proportion and module geometry are presentation-only and cannot affect server collision/hit geometry.
- Missing/invalid content preserves the capsule fallback and server-selected identity in HUD/state.

## Error codes

Add:

- `INVALID_SELECTION` — unknown or invalid fighter/palette; recoverable.
- `ROSTER_CONFIG_MISMATCH` — client/server config version cannot be reconciled; non-recoverable for gameplay until reload.

Existing stale/rate/phase/action errors remain unchanged.

## Contract tests

1. v3 create/join, attack variants, participant state, summaries, and config encode/decode.
2. v2/unknown/extra/missing/invalid IDs and facing values reject safely.
3. Invalid selection mutates no session/room state.
4. Selection persists through snapshot/reconnect/rematch and clears only with room lifecycle.
5. Profile lookup is authoritative and rejects mismatch/out-of-bound facts.
6. Attack turn never exceeds cap and never guarantees a hit.
7. Repeated snapshots/events do not duplicate presentation or selection transitions.
8. No local asset path/secret-like field enters protocol or diagnostics.
