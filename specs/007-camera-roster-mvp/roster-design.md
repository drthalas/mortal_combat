# Four-Fighter Local Roster Design

## Shared boundary

All four entries are original replaceable identities and use one exact accepted Kestrel Vale GLB/rig/17-state inventory. Identity-specific proportions, palettes, and lightweight procedural silhouette modules are instance-local presentation; they do not alter collision, attack geometry, authority, or provenance of the source asset. This is a local MVP roster bar, not four final unique source sculpts.

## Roster

### Aster Rime — frost/control

- **Identity**: a boundary surveyor who reads pressure and redirects space with patient footwork.
- **Silhouette**: tall/narrow torso, offset faceted shoulder plate, short crystalline forearm/boot fins; no mask or copied ice-ninja costume.
- **Palettes**: slate/opal blue primary; graphite/pale mint alternate; high-value shoulder facet plus slot marker.
- **Gameplay hypothesis**: slowest movement, broadest control arcs and longest heavy reach, deliberate recovery.

### Kestrel Vale — flame/aggression

- **Identity**: retained original freight-ring marshal; warm pressure role without a literal fire power or protected motif.
- **Silhouette**: accepted raised collar, braided crest, split mantle, broad gloves, wedge boots.
- **Palettes**: coral/copper/sand primary; ember-red/dark brass/cream alternate; existing chevron/bar slot marker.
- **Gameplay hypothesis**: quick pressure timing, strong Guard pressure, medium reach.

### Orun Coil — storm/range

- **Identity**: an atmospheric instrument keeper who fights through measured distance and rotational discipline.
- **Silhouette**: broad upper frame, asymmetric conductor rods and segmented shoulder rings; no conical hat/lightning deity likeness.
- **Palettes**: indigo/brass/cloud gray primary; charcoal/electric violet/pale gold alternate; ring-count plus slot marker.
- **Gameplay hypothesis**: longest non-projectile basic spacing, narrow heavy arc, deliberate speed. No projectile in MK-006C.

### Sena Gale — blade/mobility

- **Identity**: a wind-route courier using paired compact edge tools as presentation silhouettes.
- **Silhouette**: lean proportions, paired short forearm/hip blade forms, split trailing panels; no fan-assassin likeness.
- **Palettes**: plum/silver/pale teal primary; dark navy/rose steel/ivory alternate; paired-edge shape plus slot marker.
- **Gameplay hypothesis**: fastest movement/turn and shortest commitment, moderate damage/reach. Blade forms do not define collision.

## Implemented basic-profile baseline

Health and Guard remain `100` for every fighter. Attack rows are `windup/active/recovery`, cooldown, range, full arc, damage, blocked Health/Guard.

| Fighter | Light                                           | Heavy                                             | Startup turn |
| ------- | ----------------------------------------------- | ------------------------------------------------- | -----------: |
| Aster   | `110/67/270`, `447`, `2.15`, `95°`, `7`, `2/11` | `330/100/520`, `950`, `2.55`, `82°`, `17`, `5/26` |        `12°` |
| Kestrel | `95/67/230`, `392`, `2.00`, `90°`, `8`, `2/11`  | `270/100/460`, `830`, `2.30`, `78°`, `18`, `5/25` |        `12°` |
| Orun    | `115/67/260`, `442`, `2.25`, `85°`, `7`, `2/10` | `350/100/540`, `990`, `2.70`, `65°`, `16`, `4/22` |        `12°` |
| Sena    | `85/67/210`, `362`, `2.05`, `100°`, `7`, `2/9`  | `240/100/420`, `760`, `2.40`, `85°`, `15`, `4/20` |        `12°` |

All durations are milliseconds and pass the shared phase/cooldown and safe-profile bounds. These values are scoped playtest baselines, not final kits or balance.

Movement/turn baselines are Aster `5.4 m/s / 260°/s`, Kestrel `6.1 / 320`, Orun `5.6 / 280`, and Sena `6.8 / 360`. Health and Guard remain 100 for all four. Server authority selects these versioned profiles for movement and combat; the client uses the matching movement facts only for prediction/replay.

## Visual non-recolor acceptance

At match distance and in grayscale, each fighter must differ through at least three of: body proportions, high-level silhouette module, accessory count/placement, cloth/metal value structure, palette accent placement, and shape marker. Color alone never passes. Modules stay compact, opaque, non-colliding, and inside draw/triangle caps.

## Explicit deferrals

Unique heavy source models/GLBs, final facial/body variation, unique authored clip sets, signature actions, projectiles, Energy, production portraits, final move kits, production audio/VFX, and final balance are later work requiring the new storage decision.

## Final evidence result

- All four definitions and both palettes passed schema, profile, provenance, module-budget, animation-map, preview, fallback, and protected-content checks.
- Physical coverage used Aster Rime versus Orun Coil for the full match, Kestrel Vale versus Sena Gale for remaining-pair load/presentation, and Kestrel Vale primary versus the identical primary palette for mirror behavior.
- Aster/Orun completed block, Guard break, two KO rounds, result, rematch, reconnect, and return with 42 matching authoritative events and zero resource/result mismatch.
- Each scene cache loaded the one shared GLB once. Palette, module, marker, animation, effects, selection, and disposal remain instance-local.
- The four modules are materially distinct beyond whole-body recolor at match distance, but the final qualitative visual verdict belongs to Owner review.
