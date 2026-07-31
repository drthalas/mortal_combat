# Performance and Capacity Budget

Budgets are initial technical-MVP gates, not proven results. A future evidence record must include build/config SHA, device/browser, scene/content revision, network shaping, sample duration, percentile method and raw artifact link.

## Client Frame Budget

| Metric | Target | Failure rule | Measurement environment | Degradation order | Evidence |
|--------|--------|--------------|-------------------------|-------------------|----------|
| Render FPS | 60 FPS at 1080p | sustained <30 FPS for >5 s on supported floor | physical Win/mac supported matrix, active match, representative arena/fighters | shadows → particles → post-process → background detail; never remove hit/HUD cues | `EV-PERF-001` |
| Frame time | p95 ≤16.7 ms; p99 ≤33.3 ms | p95 >33.3 ms for 10 s | browser performance trace during combat stress | same as above | `EV-PERF-002` |
| Main-thread simulation/prediction | p95 ≤2.0 ms/frame | p99 >5 ms | worst legal input/event fixture | reduce diagnostics first; do not reduce server tick | `EV-PERF-003` |
| Client net encode/decode + reconcile | p95 ≤1.0 ms/snapshot; p99 ≤3 ms | visible recurring frame misses or p99 >5 ms | 20 Hz snapshots, max event burst | batch UI updates, then binary-codec gate | `EV-PERF-004` |
| Initial shell transfer | ≤2 MiB compressed excluding streamed fighter/arena assets | >2 MiB | cold cache, production build | modular imports/code split | `EV-PERF-005` |
| Time to interactive shell | ≤5 s median, ≤10 s p95 | >15 s | supported broadband, cold cache | delay nonessential assets | `EV-PERF-006` |
| Time to match-ready | ≤15 s p95 after bootstrap on supported broadband | >20 s | cold cache, one arena + two selected fighters | progressive prioritized asset load | `EV-PERF-007` |
| Active client memory | target ≤500 MiB, investigate >750 MiB | crash/tab kill or sustained >1 GiB | three consecutive matches/rematches | unload unused assets, lower texture tier | `EV-PERF-008` |

Combat silhouette, opponent animation readability, HUD resources, warning cues and authoritative state indicators are never first-order degradation candidates.

## Network Budget

| Metric | Target/support | Failure/degraded behavior | Evidence |
|--------|----------------|---------------------------|----------|
| RTT | supported through 100 ms | >100 ms shows degraded state and remains authoritative; readiness not claimed beyond test envelope | `EV-NET-001` |
| Packet loss | supported through 2% shaped loss | >2% increases interpolation within bounds, exposes degradation/reconnect; never hides invalid state | `EV-NET-002` |
| Snapshot rate | 20 Hz baseline | adaptive reduction only with explicit config/evidence; never exceeds server tick | `EV-NET-003` |
| Input command rate | ≤60 Hz plus bounded burst | excess rate limited; latest legal intent retained only by explicit policy | `EV-NET-004` |
| Interpolation buffer | 100 ms default | bounded 50–150 ms based on observations; visual extrapolation capped at 100 ms | `EV-NET-005` |
| Gameplay traffic | average ≤100 kbit/s/client each direction; peak 1 s ≤250 kbit/s | triggers codec/snapshot delta review | `EV-NET-006` |
| Reconciliation error | p95 position correction ≤0.15 m; p99 ≤0.5 m | recurring larger correction is a network-model gate | `EV-NET-007` |
| Reconnect | pause 5 s, process-local return ≤30 s | after expiry forfeit/entry UX; process replacement is not resumable | `EV-NET-008` |

WebSocket does not expose raw datagram loss directly. Loss/jitter evidence comes from sequence gaps, acknowledgement delay, snapshot/event gaps, RTT samples and the controlled impairment harness.

## Server Budget

| Metric | Target | Failure rule | Load fixture | Evidence |
|--------|--------|--------------|--------------|----------|
| Authoritative tick | 60 Hz | any p99 >16.7 ms; sustained tick debt | current planned room density | `EV-SRV-001` |
| Simulation tick work | p95 ≤8 ms, p99 ≤12 ms | p99 ≥16.7 ms | worst legal 1×1 combat/projectile state | `EV-SRV-002` |
| Event-loop delay | p95 ≤10 ms, p99 ≤25 ms | readiness false when sustained threshold exceeded | WS connections + active rooms | `EV-SRV-003` |
| Snapshot serialization | p95 ≤2 ms/room snapshot batch | p99 >5 ms | configured max active rooms | `EV-SRV-004` |
| Heap | target ≤70% of Railway memory allocation | ≥85% or monotonic growth over soak | reconnect history + 3-match soak | `EV-SRV-005` |
| Active connections/rooms | prove 20 connections / 10 active 1×1 rooms on initial service size | lower result becomes explicit capacity limit | representative Railway service | `EV-SRV-006` |
| Disconnect cleanup | no orphan state after 30 s + bounded cleanup interval | leaked room/session/reconnect claims | churn test | `EV-SRV-007` |

Twenty connections are a private-MVP proof target, not a product concurrency promise. Increase only after measured room cost and Railway service sizing.

## Compatibility and Soak

- WebGPU preferred and WebGL2 fallback are each tested separately.
- One active-match soak ≥30 minutes plus repeated rematches; one idle WebSocket soak ≥30 minutes on Railway.
- Background-tab behavior is not a performance pass; visibility loss is treated as potential disconnect/degradation.
- The preferred physical pair is Mac Mini + Windows laptop at `192.168.1.87`; VM is fallback only.
- Evidence must state whether 60 FPS target and 30 FPS floor passed independently per client.
