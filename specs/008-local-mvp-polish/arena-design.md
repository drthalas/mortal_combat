# Arena Design: Broken Meridian

## Direction

Broken Meridian is an original storm-damaged observatory platform suspended above a fractured mineral basin. Its identity comes from a split circular horizon instrument, three distant lightning pylons, offset basalt fins, and a pale meridian line crossing the combat floor. It uses no Mortal Kombat location, symbol, likeness, or extracted asset.

## Playable layout

- Flat 16×10 m rectangular combat floor matching authoritative `halfWidth=8`, `halfDepth=5`.
- Two symmetric spawn pads remain visual markings only and do not alter movement.
- A continuous readable perimeter sits exactly at the server clamp. Corners contain no pocket, ramp, collision, or foreground occluder.
- The camera-safe volume extends outside the perimeter; background structures are outside gameplay space and never pickable/colliding.
- Visual verticality exists only beyond the playable floor. No jump, fall hazard, damage volume, hidden collision, or step-height rule is introduced.

## Layers

1. **Combat**: matte dark-stone floor, meridian inlay, spawn rings, boundary lip.
2. **Midground**: broken observatory arcs and low crystals placed outside camera sightlines.
3. **Background**: basin terraces, three asymmetric pylons, fractured horizon ring, storm cards/fog.
4. **Atmosphere**: bounded slow storm glow and sparse motes, disabled before critical effects under degradation.

## Lighting and materials

- Cool hemispheric fill preserves shadow-side silhouettes.
- One warm/cool directional key gives a readable diagonal without blowing out frost/flame palettes.
- Emissive accents remain below hit/Guard-break brightness and never flash continuously.
- Floor roughness and low specular response prevent contact cues from disappearing.
- No hue-only boundary: height, value contrast, line weight, and repeated posts identify the edge.

## Camera and fallback

Only meshes explicitly tagged as camera obstructions participate in the accepted boom probe; baseline Broken Meridian has none inside the gameplay/camera-safe region. Optional decoration failure removes atmosphere/background detail first. The fallback always retains neutral floor, exact boundary, spawn marks, readable key/fill, and arena identity telemetry.

## Acceptance facts

- Automated edge/corner/spawn samples must equal server bounds.
- Both palette families and mirror markers remain readable at all accepted camera positions.
- Zero decorative collision or gameplay mutation.
- Mesh/material/draw/triangle/GPU estimates remain within [budgets.md](./budgets.md).
