# Character Select Flow

## State flow

```text
guest entry → browse fighter/palette → local 3D preview → confirm
→ create room OR find/join room
→ waiting arena (host selection locked)
→ opponent joins (both selections shown)
→ selected assets/fallback ready → countdown → match
→ mutual rematch keeps selections
→ deliberate lobby return → browse with last confirmation preselected
```

## UX contract

- Four fighting-game cards show name, archetype label, concise original description, palette swatches, selection/confirmation state, and keyboard/pointer focus.
- A shared 3D preview canvas renders the actual accepted source with the chosen proportion/module/palette. It is not a static admin thumbnail.
- Browse changes are local. Create/find/join actions are disabled until confirmation.
- Room cards may show the creator's locked fighter/palette.
- After join, both locked selections are visible in the waiting/countdown overlay and HUD.
- Countdown does not begin until both server selections exist; client asset failure uses capsule fallback rather than stalling authority indefinitely.
- Error text distinguishes invalid selection, unavailable room, asset fallback, and reconnect.

## Mirror rule

Identical fighter and palette choices are legal. Requested palette remains visible, while the server seat marker supplies deterministic secondary separation: amber receives one chevron; cyan receives two bars. The same rule is reconstructed after reconnect and never changes gameplay facts.

## Reconnect/rematch/return

- Reconnect receives authoritative fighter/palette in the full snapshot and replaces stale local assumptions.
- Mutual rematch retains selections and starts a new match without revisiting select.
- Deliberate return/room close goes back to select with the last pair preselected; a player may confirm the same or change before another room command.
- A selection cannot change while a room is alive.

## State-machine tests

- invalid initial state and unknown IDs reject;
- browse does not mutate confirmation;
- confirm enables create/join with exact pair;
- submit error returns to confirmed;
- server state supersedes stale local state;
- mirror pair remains legal and deterministic;
- reconnect/rematch preserve; room return permits edit;
- preview load/disposal/fallback cannot submit a different identity.

## Implemented result

- The select opens after guest-name entry and blocks create/find/join until explicit confirmation.
- Four cards, two palette swatches each, biographies/archetype labels, focus state, and an actual reusable Kestrel-source 3D preview are present.
- A monotonically increasing latest-preview request gate prevents an older async load from overwriting the currently browsed fighter/palette.
- Create/join carries the confirmed pair; the server validates and locks it atomically before countdown. Room summaries and arena/HUD expose both locked selections.
- Reconnect and mutual rematch preserve selection. Deliberate room return keeps the last local confirmation available for edit before a new room action.
- Invalid IDs are rejected without room mutation. Runtime load failure produces a movable capsule fallback and safe message.
- Physical evidence covered every fighter and palette, distinct Aster/Orun and Kestrel/Sena rooms, and an identical Kestrel primary/primary mirror with both deterministic seat markers.
