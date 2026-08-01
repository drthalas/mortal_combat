# MK-005 Known Limitations

**Status**: Final for MK-005 review; later phases may supersede it explicitly.

- Primitive capsules and arena remain intentional stand-ins; no final roster model, animation set, or arena production is included.
- Only light, heavy, and basic frontal block are implemented; no Energy, special move, combo system, parry, breaker, throw, or finisher.
- Control/combat constants are validated only for primitive `mk005-v1`; they are not fighter-specific balance or an Owner-frozen full-product tuning set.
- Process-local one-server room/session state remains non-durable and single-replica.
- Controlled loss is modeled at WebSocket application-frame level, not as raw TCP packet shaping.
- The physical Windows client ran installed Edge headlessly in a new isolated profile because the safe remote route did not expose an interactive desktop session. It is real independent-device evidence but not a human Windows input-feel evaluation.
- The evidence collector records correction p95, not an independent correction maximum histogram; event/state agreement and zero physical rejected messages are recorded separately.
- Body-to-body fighter collision, obstacles, height tolerance, animation-driven hit volumes, server rewind/rollback, raw packet reordering/jitter/congestion and internet/WAN behavior remain unimplemented or unverified.
- Input uses keyboard/pointer only. Gamepad, rebindability, sprint, dodge, knockdown and broader accessibility/device coverage remain later work.
- The host-in-arena transition was visibly immediate and structurally synchronous with room creation, but the evidence record does not expose a standalone click-to-arena stopwatch field.
- No Railway configuration or deployment was performed; the run used the Mac LAN server and local development build.
- The production build passes with one Vite warning for the primitive scene chunk (`1,139.02 kB`, `274.54 kB` gzip); chunk optimization is deferred because no new dependency or out-of-scope architecture change is justified in MK-005.
