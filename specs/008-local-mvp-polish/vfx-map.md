# Authoritative VFX Map

| Authoritative source | Stable identity              | VFX role                | Required distinction                       | Bound/fallback                         |
| -------------------- | ---------------------------- | ----------------------- | ------------------------------------------ | -------------------------------------- |
| `hit` light          | event sequence               | `impact-light`          | short radial spark + contact marker        | ≤180 ms; marker only under degradation |
| `hit` heavy          | event sequence               | `impact-heavy`          | larger directional shards and weight pulse | ≤220 ms; bounded coverage              |
| `blocked`            | event sequence               | `block-ring`            | compact shield arc and non-hue glyph       | ≤180 ms; no hit spark                  |
| `guard_broken`       | event sequence               | `guard-break`           | fractured ring plus distinct line pattern  | ≤260 ms; higher critical priority      |
| countdown tick       | match/phase/tick             | `countdown`             | restrained arena/HUD pulse                 | once per number                        |
| fighting entry       | match/phase/tick             | `fight`                 | short center-line energy sweep             | once per round                         |
| knockout/result      | event/result identity        | `ko` / `round-result`   | bounded terminal burst and stage dim       | never hides terminal pose              |
| fighter accent       | subject fighter + parent cue | frost/flame/storm/blade | style variant of same readable cue         | cosmetic; suppressed first             |

There is no projectile in the accepted combat vocabulary, so MK-006D adds no trail/impact or projectile gameplay.

## Limits

- Existing hit stop remains at or below 70 ms.
- Existing camera shake remains at or below 0.08 m for 90 ms and follows the user scale/mute setting.
- Critical combat VFX allow at most one primary plus one accent emission per identity; pooled concurrent particles/effects are capped by the manifest.
- A cue may vary shape/angle/value/accent but cannot change hit, Guard, damage, movement, input, round, or result.
- Repeated snapshots, reconnect, and rematch never replay an already consumed identity.

## Degradation

Cosmetic motes and accent trails reduce first, then background/postprocess. Block, Guard break, hit contact, KO, HUD, and exact boundary remain. Critical states are not communicated by hue alone.
