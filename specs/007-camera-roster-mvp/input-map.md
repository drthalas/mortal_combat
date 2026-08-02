# MK-006C Input Map

## Accepted desktop playtest mapping

| Input                                      | State             | Action                                     |
| ------------------------------------------ | ----------------- | ------------------------------------------ |
| `Нажмите, чтобы начать` / free canvas      | Pointer free      | Request canvas Pointer Lock; consume click |
| Mouse movement                             | Pointer locked    | `movementX` yaw / `movementY` pitch        |
| `W` / `S`                                  | Locked arena      | Camera-relative forward / backward         |
| `A` / `D`                                  | Locked arena      | Camera-relative strafe left / right        |
| Primary mouse button                       | Locked + fighting | Light attack once per press                |
| Secondary mouse button down/up             | Locked + fighting | Block start / block end                    |
| `E` keydown                                | Locked + fighting | Heavy attack once; ignore repeat           |
| `Escape`                                   | Locked            | Native Pointer Lock release                |
| `Нажмите, чтобы продолжить` after `Escape` | Pointer free      | Restore canvas Pointer Lock; consume click |

## Conflict rules

- First capture click never attacks.
- Context menu is prevented on the arena so RMB remains block; it is not globally disabled.
- Exact canvas Pointer Lock is required for combat mouse mappings and camera-relative keyboard gameplay. Pointer Capture is never used.
- Camera yaw reads only `movementX`; camera pitch reads only `movementY`. Absolute client/screen/page/offset/drag/pointer coordinates are ignored.
- `E` uses `event.code`, ignores `event.repeat`, and never fires while an editable control owns focus.
- A second pointerdown while the same button is held does not duplicate an action.
- Block state is one hold lifecycle; blur/native release/disposal sends at most one valid `block_end`.
- Blur, visibility change, pointer leave, mouse leave, mouse release, and canvas boundaries do not call `exitPointerLock()`. Native Escape releases during active play; arena disposal is the only explicit application exit.
- Legacy right-click heavy, Shift block, and arrow movement are removed from the displayed/accepted baseline rather than left as undocumented conflicts.

## Deferred mappings

Gamepad, remapping, touch/mobile, dodge, parry, grab, breaker, special, super, and alternate heavy keys remain outside MK-006C. An alternate may be proposed only after evidence and an Owner decision.
