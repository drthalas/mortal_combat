# Fighter Concept: Kestrel Vale

## Identity

| Field                | Frozen value                                                                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Asset ID             | `kestrel-vale`                                                                                                                                                                                                                                         |
| Display name         | Kestrel Vale                                                                                                                                                                                                                                           |
| Production status    | Original project-owned first roster fighter; replaceable content identity                                                                                                                                                                              |
| Visual role          | Grounded pressure fighter with a forward-weighted, asymmetric workwear silhouette                                                                                                                                                                      |
| Gameplay temperament | Deliberate advance, compact defense, committed heavy rotation, controlled recovery                                                                                                                                                                     |
| Short biography      | A former freight-ring marshal who adapted balance drills and load-control discipline into a close-range competitive style. She enters the arena to test precision under pressure, not to represent a faction, element, or protected franchise lineage. |

The biography and visual role are presentation metadata only. They do not create a gameplay kit, power, special move, collision rule, or authoritative stat.

## Originality boundary

Kestrel Vale is designed from project-owned geometric primitives and numeric textures. The following are forbidden in the source, render, animation, or runtime presentation:

- protected Mortal Kombat likenesses, costumes, masks, logos, poses, weapons, signature props, animation copies, texture copies, extracted content, or names;
- ice, fire, lightning, fan, spear, ninja-mask, conical-hat, or royal-blue assassin shorthand;
- marketplace, scan, motion-capture library, generated third-party model, unknown-license reference, or official audio/VFX material;
- a recolor, rescale, renamed duplicate, or minor silhouette edit of `prototype-vanguard`.

The concept uses no weapon or elemental effect. Impact sparks are neutral geometric readability cues and are not part of the fighter identity.

## Proportions and silhouette

Target source height is `1.94 m ± 0.02 m`, with the pivot on the floor midpoint between the feet and +Z Blender forward exported as +Z runtime forward.

| Region         | Proportion / construction intent                                                           | Match-distance read                                      |
| -------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Head           | Exposed oval face, pronounced brow/nose/chin planes, swept-back segmented braid crest      | Human identity remains visible; no mask/helmet shorthand |
| Neck/shoulders | Raised asymmetric left scapular collar; lower right shoulder with compact plate            | Strong high-left diagonal breaks prototype symmetry      |
| Torso          | Narrow ribcage over a broad layered belt and offset front closure                          | Center mass stays readable during rotation               |
| Arms           | Broad forearm guards, separate glove cuffs, visible thumb and three finger groups per hand | Light/heavy attack origin stays legible                  |
| Hips           | Short split mantle plus one offset outer hip panel; no long dynamic cloth                  | Motion survives leg lift without a dangling-cloth system |
| Legs           | Athletic tapered thigh/shin construction, asymmetric knee guard                            | Lower silhouette carries direction and stance weight     |
| Feet           | High wedge-soled boots with toe caps and ankle collar                                      | Ground contact and forward direction remain readable     |

The front silhouette must show the raised left collar, offset hip panel, and unequal forearm mass. The side must show the swept-back crest, forward glove volume, and wedge sole. The back must show the split mantle and diagonal collar termination. The model must still read at the normal gameplay camera rather than only in a close-up render.

## Face, hands, clothing, and footwear intent

- **Face**: model the brow ridge, eye sockets, nose bridge/tip, cheek plane, lips, jaw, ears, and chin as geometry. No production facial rig, dialogue pose, skin scan, or photoreal pore pass.
- **Hands**: separate palm, thumb, index, middle/ring, and little-finger forms. Fingers may use simplified one-bone deformation groups but must not read as a mitten or fused block.
- **Clothing**: two visibly layered cloth depths—under-suit and short mantle/collar—plus a rigid belt/guard layer. Overlap is bounded and reviewed in light/heavy/block/deformation poses.
- **Footwear**: sole, toe cap, upper, ankle collar, and heel wedge must be distinct shapes. Feet stay planted in loop seams.
- **Accessories**: only the collar/scapular, compact knee guard, belt hardware, and short hip panel are silhouette-justified. No loose prop, weapon, dynamic chain, long cape, or secondary simulation.

## Material language

The three original 1024² atlases use four material regions and at most one marker/presentation material:

1. warm neutral skin with restrained roughness;
2. matte woven under-suit and mantle with numeric micro-grain normal variation;
3. brushed dark metal for guard/sole/belt elements;
4. semi-satin accent inlays for palette changes.

No photographic, scanned, downloaded, trademarked, or generated external texture is used.

## Mirror palettes

Both participants load exactly the same GLB. Editable materials are cloned per instance.

| Slot    | Exposed-skin tint / cloth value                     | Accent     | Metal       | Non-color marker                    |
| ------- | --------------------------------------------------- | ---------- | ----------- | ----------------------------------- |
| `amber` | neutral-warm skin + light sand cloth                | warm coral | dark bronze | one solid chevron above the anchor  |
| `cyan`  | subtly cooler natural skin + medium pale-gray cloth | muted teal | cool silver | two separated bars above the anchor |

The palettes must differ in cloth luminance as well as hue while both skin multipliers stay inside a natural range. The marker is a tiny client-created, non-colliding presentation mesh and does not alter the shared fighter geometry. Grayscale screenshots must retain both the cloth value difference and one-chevron/two-bars distinction.

## Orthographic and review deliverables

The versioned Blender workflow produces:

- `concept-sheet.png`: front, side, back, match-distance silhouette, and both palette/value swatches;
- `turnaround.png`: four lit source views with stable camera and scale;
- `wireframe.png`: front/three-quarter topology and layered-clothing inspection;
- `deformation-sheet.png`: neutral plus required extreme joint/attack/block poses;
- `animation-sheet.png`: representative locomotion/contact/terminal key poses.

All rendered fighter imagery is generated from the retained project-owned source. It is evidence, not an external input.

## Concept acceptance checklist

- [x] Front/side/back silhouette is materially different from MK-006A.
- [x] No protected roster likeness, outfit, logo, prop, elemental shorthand, or extracted asset is present.
- [x] Face, hands/fingers, footwear, clothing layers, and accessories are visible and constructible.
- [x] Attack origins, guard, hit direction, KO, victory, and defeat can read at match distance.
- [x] Amber/cyan variants remain distinct in color and grayscale with one-GLB geometry.
- [x] No concept element implies an out-of-scope gameplay rule, special move, dynamic cloth, full VFX, or audio package.

The final concept, turnaround, wireframe, deformation, animation, and physical-client frames were
reviewed together. The raised left collar, braided crest, split mantle, open face, articulated hand
silhouette, and wedge boots clearly separate Kestrel Vale from the symmetric MK-006A training
prototype. Both variants use the same exact GLB; cloth/metal values and the solid-chevron versus
double-bars markers stay distinguishable without relying on hue alone.
