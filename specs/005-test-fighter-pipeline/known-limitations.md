# MK-006A Known Limitations

**Status**: Measured at Ready for Review

- `prototype-vanguard` is a deliberately stylized technical-art fighter, not Sub-Zero, Scorpion, Raiden, Kitana, an actor likeness, or an AAA hero asset.
- Procedural/manual construction gives strong topology/provenance control but intentionally limited facial anatomy, costume micro-detail, and organic joint blending. Dominant regional skin weights passed the prototype poses; final roster meshes will likely need blended weights and extra joint loops.
- Facial rigging, lip sync, hair/cloth simulation, accessories, weapons, production portraits, final VFX/audio, blood/gore, and finishers are absent.
- Gameplay animations are in place and selected from existing state/events. There is no animation-driven hitbox, root motion, motion matching, IK/foot locking, rollback animation replication, or server animation protocol.
- `PV_validation_poses` is retained in the source/GLB for technical validation but never selected as a gameplay semantic clip.
- No KTX2/Basis compression or mesh LOD is present. Two instances passed the frozen size/load/render budgets, so LOD0 is sufficient only for this phase; roster-scale performance remains a later measurement.
- Git LFS is unavailable and intentionally unnecessary for the `7,123,182 B` retained binary package. Roster-scale binary storage remains a separate Owner decision.
- Blender 4.5.12 clean exports are semantically reproducible but not reliably byte-identical: GLB JSON and all validated facts match, while index ordering and a tiny normal-buffer region can change the BIN checksum. The exact cross-platform-tested GLB is pinned; the build wrapper refuses to treat a different checksum as the accepted evidence artifact.
- Blender reproduction is a documented local gate, not a normal Node CI prerequisite. Normal checks fully validate the tracked output without Blender.
- The physical Windows laptop was unreachable at its saved host/address, so the explicitly allowed separate Windows VM fallback was used. Edge ran headless in an isolated test-only profile; interactive human Windows input feel remains unverified in this phase.
- Close-range bodies can visually overlap inside the accepted MK-005 combat/collision envelope. Changing gameplay collision or range to hide this would exceed MK-006A scope.
- The match-result overlay partly obscures the terminal KO pose. Both clients sampled the knockout clip, and source/runtime/GLB checks verify it, but a future content-review capture may use a less obstructive spectator camera.
- The primitive arena/lighting proves readability but is not a final arena. Only one source asset with amber/cyan material variants is tested; distinct fighter assets and roster caching are deferred.
- No Railway configuration or deployment is performed; evidence uses Mac LAN plus an independent Windows VM network path.
