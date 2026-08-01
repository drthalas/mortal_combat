# MK-006A Visual Direction Pack

**Status**: Proposed for the single pipeline prototype and implementation review

**Applies to**: `prototype-vanguard` and future asset evaluation; it does not authorize final roster production

## Direction statement

Build a serious, cinematic, contemporary 3D fighting-game presentation whose characters read instantly from the current distant side-biased camera. Favor controlled stylization, strong physical form, graphic material separation, and disciplined highlights over photoreal skin, dense micro-detail, or copied franchise iconography. The browser version should feel deliberate at medium distance before it tries to feel expensive in a close-up.

Three words: **grounded · graphic · kinetic**.

## Originality boundary

- Do not reproduce a commercial fighting game's screen composition, character likeness, costume pattern, logo, weapon silhouette, signature mask/hat, texture, animation, pose, VFX motif, or extracted asset.
- Avoid direct roster shorthand: no ice ninja, yellow spear ninja, lightning/conical-hat deity, or steel-fan assassin treatment.
- Broad genre conventions are acceptable only when re-authored through this pack: athletic human proportions, protective equipment, readable attack silhouettes, asymmetric costuming, and high-contrast arena lighting.
- Each content item must be replaceable through stable IDs and documented provenance; a proper name is presentation data, never an asset/protocol identity.

## Stylization and realism

- Target approximately 70% grounded anatomy and 30% graphic exaggeration.
- Use a 7.5-head athletic adult proportion with slightly enlarged hands, forearms, feet, and shoulder shapes for gameplay readability.
- Simplify facial anatomy and small folds. Express identity through silhouette, posture, palette, and two or three large costume masses.
- Use physically plausible roughness/metal response, but paint large values deliberately. Avoid noisy photographic detail and ultra-gloss surfaces that flicker under browser antialiasing.
- Let motion be faster and more graphic than realistic performance while preserving convincing weight transfer and stable feet.

## Silhouette principles

1. A fighter must be recognizable as a dark cutout at the match camera distance.
2. Maintain negative space between torso/upper arms, between legs, and around the leading hand during attacks.
3. Give each design one major asymmetry and at most two supporting asymmetries.
4. Keep head, hands, feet, and attack limb readable; do not bury them under cloth, hair, or accessory noise.
5. Avoid thin dangling elements, simulated tassels, chains, or hair in the browser baseline.
6. Keep total silhouette width stable across locomotion so network interpolation does not look like scale popping.

### Prototype silhouette

`prototype-vanguard` uses an asymmetric left shoulder plate, a narrow waist, reinforced forearms and shins, a compact belt mass, and a mostly open head. The right striking side remains visually lighter. There is no signature weapon. Amber/cyan panels identify participants without changing geometry.

## Proportions and scale

| Element         | Direction                                                               |
| --------------- | ----------------------------------------------------------------------- |
| Total height    | 2.0 m source/reference height; runtime root at ground between feet      |
| Head            | 1/7.5 body height, simplified planes                                    |
| Shoulder width  | Athletic, approximately 2.2 head widths plus one asymmetric plate       |
| Hands/forearms  | 5–10% visually enlarged for attack readability                          |
| Feet            | Stable broad contact shape; toe direction readable from camera          |
| Torso/hips      | Tapered upper body with clear pelvis break for deformation              |
| Armor thickness | Large enough to survive medium-distance rendering; no paper-thin panels |

Runtime scale belongs to the manifest and must never be corrected ad hoc per client.

## Material language

### Skin

- Warm neutral midtone with restrained saturation.
- Roughness high enough to avoid plastic highlights; subtle value variation can be painted, not photograph-sourced.
- No pores, scans, likeness texture, subsurface plugin, or close-up facial dependency in the prototype.

### Cloth and flexible layers

- Graphite/blue-black base with broad rough highlights and visible plane changes.
- Fold detail must support joints and large motion, not add random high-frequency noise.
- Static weighted cloth panels only; no dynamic simulation in this phase.

### Metal and hard protection

- Brushed dark steel with a warm secondary alloy. Metal regions must read through roughness/value contrast rather than mirror reflections.
- Edge accents are painted into the authored atlas; no borrowed wear/grunge texture.
- One asymmetric shoulder plate and segmented forearm/shin guards provide silhouette anchors.

### Weapons

- The test fighter is unarmed. Future weapons should use one dominant silhouette, safe thickness, bounded material slots, and the same provenance/budget rules.
- No weapon design from a final roster member is authorized by this pack.

## Color and participant separation

- Shared neutral body: charcoal cloth, warm skin, dark brushed metal, muted copper secondary.
- Configurable accent channel: amber for one participant and cyan for the other, applied to limited armor panels and emissive trim.
- Accent must occupy 8–15% of visible surface, never the whole fighter.
- Maintain value separation even under grayscale inspection: the participant accent is a helper, not the only identity cue.
- Avoid pure white, full-screen neon, or saturated red on the base costume; reserve red/orange spikes for transient damage/guard-break presentation.

## Lighting and mood

- Mood: a controlled night-stage training bout, tense and serious rather than grimdark.
- Use one broad cool key, one low warm rim, restrained ambient fill, and grounded contact shadow.
- Character lighting takes priority over arena spectacle. Background values should sit outside the fighter's major midtone bands.
- Skin should not clip; metal should preserve roughness; emissive accents should not bloom into silhouette loss.
- The prototype must remain readable with the current primitive arena and without post-processing.

## Arena readability rules

- Compare fighter and arena luminance at the actual camera, not in isolation.
- No dominant arena stripe may align with the head/shoulder silhouette for the full playable range.
- Feet need a visible contact/value cue against the floor.
- Opposing fighters must separate when they overlap: asymmetry, accent color, and rim light should work together.
- A fallback capsule must retain the same amber/cyan identity semantics.

## Animation and hit readability

- Idle motion is calm and compact; do not spend silhouette budget before input.
- Locomotion keeps chest/guard generally opponent-readable and feet grounded; backward is visibly distinct from forward without a 180° turn.
- Light attack: small anticipation, fast leading-hand extension, clear active silhouette, fast recovery.
- Heavy attack: larger weight shift/anticipation, wider arm/torso silhouette, longer readable recovery.
- Block: both forearms create a closed protective shape in front of head/torso.
- Blocked hit: short compressed recoil, no world translation.
- Normal hit: larger chest/head recoil with clear recovery, no root displacement.
- KO: unmistakable loss of vertical structure and stable final ground pose.
- Round reset: readable rise/guard restoration without teleporting the authoritative root.
- Blend durations should be short enough for gameplay responsiveness but long enough to avoid pops; non-loop actions take priority over locomotion.

## VFX direction and markers

- MK-006A does not add a production VFX package. Animation markers may expose contact/readiness timing to later presentation effects, but never decide a hit.
- Future hit effects should use short directional shapes, distinct blocked/hit color/value language, and bounded screen coverage.
- Avoid franchise-specific blood, glyph, elemental, lightning, ice, chain, or fan motifs.
- Readability order: pose → event timing → compact VFX → optional camera response.

## UI and portrait direction

- Portraits should be three-quarter bust crops with strong silhouette, neutral-to-ready expression, shared background/value treatment, and the participant accent as a secondary frame cue.
- Use project-rendered or explicitly licensed source only; no promotional art or actor likeness.
- Retain the existing original geometric HUD language. Character art may occupy a bounded portrait slot later but must not obscure Health, Guard, timer, rounds, or connection state.
- The prototype does not add final portraits; its turnaround render is technical evidence, not a production UI asset.

## Browser performance direction

- Design at the accepted match camera distance before close-up refinement.
- Prefer one skinned mesh, one skeleton, four or fewer material slots, one shared atlas set, and no dynamic cloth/hair.
- Avoid transparent layered surfaces, dense alpha hair cards, real-time reflection probes, per-fighter shadow stacks, facial rigs, or expensive shader extensions in the baseline.
- Texture detail must survive 512×512 atlas resolution. If a feature needs a larger map to read, simplify the feature first.
- Preserve lazy loading, one full asset load, independent instances, and the existing 60 FPS target / 30 FPS floor.

## Review checklist

- [ ] Originality boundary is visually respected.
- [ ] Silhouette reads as one clear humanoid with deliberate asymmetry.
- [ ] Hands, feet, head, and active attack limb remain readable at match camera.
- [ ] Skin, cloth, metal, and accent regions separate under both graphics paths.
- [ ] Amber/cyan variants remain identifiable without recoloring the whole body.
- [ ] Idle, locomotion, light, heavy, block, hit, KO, and reset poses are distinct.
- [ ] No critical joint collapse, floating foot, root drift, or transition pop is visible.
- [ ] Two-fighter scene remains inside measured runtime budgets.
