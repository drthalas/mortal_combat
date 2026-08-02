# Game Design Document: 3D Arena Fighter

**Документ**: GDD для Product Vision и технического MVP

**Статус**: Accepted / Frozen product baseline; living update for MK-003

**Версия**: 0.2 — 2026-07-31

**Канонический источник**: Linear ALE-336 Description/Owner comments and ALE-337 Accepted technical/playtest baselines

**Связанные документы**:

- [Product Vision](project-vision.md)
- [Living product spec](../specs/001-product-vision-gdd/spec.md)
- [Open Questions](../specs/001-product-vision-gdd/open-questions.md)
- [Traceability](../specs/001-product-vision-gdd/traceability.md)

## 1. Правила чтения документа

### Статусы решений

- **Accepted / Frozen** — прямо принято Owner и обязательно до нового решения.
- **Proposed for playtest** — конкретная гипотеза GDD, необходимая для следующего планирования, но ещё не принята Owner.
- **Open** — требуется решение Owner; ссылка на `OQ-*`.
- **Future** — принятое или предлагаемое правило более поздней фазы, не входящее в технический MVP.
- **Out of scope** — не планируется в указанной фазе.

Если числовое значение не помечено Accepted / Frozen, оно остаётся предложением. Код или playable build не могут молча заменить этот документ как источник продуктовой истины.

## 2. High Concept

Частная browser-only 3D arena fighting game, где игроки быстро входят по ссылке, находят открытую комнату внутри приложения и проводят короткий сетевой матч. Камера находится немного выше и позади бойца. Игрок самостоятельно управляет направлением, дистанцией, углом и timing атак; hard lock-on не доводит удары до цели. Боевая система сочетает простой базовый словарь с высоким skill ceiling, а визуальная выразительность ограничивается требованиями frame stability и readability.

## 3. Design Pillars

### 3.1 Directional mastery — Accepted / Frozen

Попадание является результатом реальной геометрии, direction, range и timing. Мягкая помощь может улучшать управление, но не гарантировать успех.

### 3.2 Readable aggression — Accepted / Frozen

Матчи короткие и агрессивные, но действия имеют telegraph, startup и recovery. Бой должен выглядеть быстрым, не превращаясь в случайный VFX-шум.

### 3.3 Easy entry, deep counterplay — Accepted / Frozen

Новый игрок понимает движение, attack, block и dodge быстро. Опытный игрок осваивает spacing, parry, breaker, resource economy, combo routes, punish windows и multi-target positioning.

### 3.4 Browser accessibility — Accepted / Frozen

Запуск по ссылке, временное имя, отсутствие установки и аккаунта. Стабильность, scalable quality и быстрый вход важнее photorealism.

### 3.5 Network proof over local appearance — Accepted / Frozen

Готовность доказывается полным матчем между двумя независимыми client environments. Один локальный browser process не является доказательством.

### 3.6 Replaceable content — Accepted / Frozen

Первая семейная Railway-версия использует Accepted roster Sub-Zero, Scorpion, Raiden и Kitana, но core combat rules, stable fighter IDs и content provenance не зависят от защищённых имён или официальных assets. Контент должен допускать последующую замену на оригинальные аналоги без переписывания боевой основы.

## 4. Product Audience and Tone

### 4.1 Audience

- Family-and-friends private play.
- Desktop players on Windows and macOS.
- New players, включая детей, которым нужен понятный HUD.
- Experienced action/fighting players, которым нужны mastery и counterplay.

### 4.2 Tone

- Modern, expressive, forceful.
- Moderate stylization and optimized presentation rather than photorealism.
- Hard and spectacular combat with blood and staged finishers as intended identity.
- Exact age/content setting remains Open (`OQ-009`). HUD readability for children is not an age-rating decision.

### 4.3 Negative identity

Игра не должна ощущаться как:

- Souls-like с доминирующим lock-on, медленным commitment и endurance attrition;
- MOBA с обязательными tank/healer/support roles;
- hero shooter, где ranged kits и ability cooldown rotations вытесняют melee spacing;
- chaotic brawler, где направление и defensive reads теряются среди эффектов.

### 4.4 Commercial and distribution posture

- Current scope is a private, non-commercial family project.
- No monetization, store, paid content, advertising, battle pass, or public promotion is required.
- A Railway-accessible URL does not convert protected content into licensed content and may increase distribution risk.
- Any commercial or broad-public direction requires a separate product/legal decision and is not inferred from this GDD.

## 5. Scope and Phase Model

| Capability                     | Technical MVP           | 2×2 phase                  | 3×3 phase                                |
| ------------------------------ | ----------------------- | -------------------------- | ---------------------------------------- |
| Human players                  | 2                       | 4                          | 6                                        |
| Active fighters per person     | 1                       | 1                          | 1                                        |
| Simultaneously active fighters | 2                       | 4                          | 6                                        |
| Arenas                         | 1 competitive           | More arenas may follow     | Scaled/readable arena set                |
| Match structure                | First to 2 round wins   | First team to 2 round wins | Open; elimination recommended (`OQ-014`) |
| Elimination spectating         | Not normally applicable | Required                   | Required baseline candidate              |
| Friendly damage                | Not applicable          | Off                        | Off baseline candidate                   |
| Public room list               | Required                | Capacity/team extension    | Capacity/team extension                  |
| Implementation status          | Required later          | Future                     | Future                                   |

### 5.1 Technical MVP completion content — Accepted / Frozen

- Four fighters.
- One quality 3D competitive arena.
- Network 1×1 between two people over the internet.
- Guest temporary name.
- Open room creation and in-app discovery.
- Fighter selection and ready state.
- Best of three rounds: first to two wins.
- Rematch and return to lobby.
- Keyboard/mouse and gamepad.
- Directional movement, melee, defense, resources, basic abilities, super, staged finisher.
- Future Railway URL and automatic deployment from `main`, validated in a later phase.

### 5.2 MK-002 stop boundary — Accepted / Frozen

This phase ends with documentation. It contains no engine selection, architecture, code, scaffold, asset production, Railway mutation, deployment, or gameplay implementation.

## 6. Core Experience Loop

```text
Open game link
→ Enter temporary name
→ Create game OR Find game
→ Join open room
→ Choose fighter
→ Both players Ready
→ Round 1
→ Inter-round reset
→ Repeat until one player has 2 round wins
→ Result and optional staged finisher presentation
→ Rematch OR return to lobby
```

The target experience minimizes friction before the first meaningful combat decision. Account setup, external room-code exchange, persistent progression, and installation are absent.

## 7. Guest Entry, Room Browser, and Lobby

### 7.1 Guest entry — Accepted / Frozen

- The player enters a temporary name for the current session.
- No account, password, email, permanent profile, rank, inventory, or progression is required.
- Name rules are Proposed in `OQ-010`.

### 7.2 Main screen — Accepted / Frozen

Two primary actions:

- `Создать игру`
- `Найти игру`

Neither action requires leaving the application to share a code or URL.

### 7.3 Creating an open room — Accepted / Frozen

The creator provides a temporary name if not already set and may choose only simple approved match parameters. The room becomes visible in the shared room browser while waiting.

### 7.4 Room browser — Accepted / Frozen

Each entry shows at minimum:

- creator temporary name;
- mode;
- occupied and available slots;
- `Ожидание` or `Игра началась` state;
- join availability and a clear reason when unavailable.

Started rooms reject join attempts. Stale list state must produce an explicit recoverable result, then refresh.

### 7.5 Lobby — Accepted / Frozen

The lobby shows:

- connected participants;
- selected fighter for each participant;
- ready state;
- room/mode state;
- actionable error or reconnect status.

Both players must select a fighter and become ready. A selection change clears that participant's ready state. A relevant disconnect prevents match start.

### 7.6 Room lifecycle

```text
Creating → Waiting → Ready Check → Match In Progress → Results → Waiting
    └──────────────→ Closed
Any connected state → Reconnection Pending → prior state / Results / Closed
```

The 5-second grace pause and 30-second process-local return window are Accepted initial baselines from ALE-337. The terminal round/match outcome after expiry remains Proposed under `OQ-004`.

### 7.7 MK-005 waiting-arena vertical slice — Implemented / Ready for Review

MK-005 deliberately shortens the full future lobby flow without replacing it: creating a room places the host immediately in the primitive arena, enables movement, displays `Ожидание соперника`, and keeps the room public. The second join closes joinability, resets both primitive fighters to their spawns, and starts one authoritative `3 → 2 → 1 → FIGHT` sequence. Combat and the round timer remain disabled before `FIGHT`.

Fighter selection and ready check remain requirements of the complete technical MVP; their absence from this narrow vertical slice is not a product-rule change.

## 8. Match and Round Rules

### 8.1 1×1 baseline — Accepted / Frozen

- Two connected people.
- One fighter controlled by each person.
- One arena.
- First player to win two rounds wins the match.
- Health fully restores between rounds.
- Round score and transitions are visible to both clients.

### 8.2 Round end

**Accepted / Frozen**: Depleting the opponent's Health wins the round, subject to an eventual simultaneous-hit and draw rule.

**Accepted initial technical/playtest baseline (ALE-337)**:

- 90-second round timer.
- At timeout, higher remaining Health percentage wins.
- An exact percentage tie starts one short sudden-death extension with no Health reset.

**Proposed remainder — OQ-003**:

- 15-second sudden-death duration.
- If still tied, record a draw and replay the round without awarding a point.
- Intended round duration: commonly 45–90 seconds.
- Intended complete match duration: 3–7 minutes including transitions.

### 8.3 Inter-round transition

- Freeze combat result deterministically on both clients.
- Show winner, score, and next-round countdown.
- Restore Health fully.
- Reset position and transient combat state.
- Guard and Energy reset policy: **Proposed** to full for fairness and readability; part of `OQ-002`.

### 8.4 Match result

- Show winner and final score.
- Run a staged finisher only under the approved eligibility rule (`OQ-008`).
- Offer `Rematch` and `Вернуться в лобби`.
- Rematch requires both players to opt in and returns to ready confirmation before a new match.

### 8.5 MK-005 lifecycle baseline — Implemented / Ready for Review

The primitive combat slice implements first-to-two round wins, a 90-second timer, timeout comparison by remaining Health percentage, one 15-second sudden-death extension without reset, and a replayed round if the tie remains exact. Double KO also replays the round without awarding a point. Normal round transitions restore Health and Guard to 100, clear attacks/cooldowns, reset position/facing, and run a fresh countdown.

Both rematch requests start one fresh match; leaving closes the two-seat room and returns connected guests to the lobby. The 15-second/replay remainder is a documented MK-005 temporary rule pending normal Owner change control for the broader product.

## 9. Camera, Movement, and Spatial Rules

### 9.1 Camera — Accepted / Frozen

- Distant third-person camera, slightly above and behind the fighter.
- Camera look determines primary attack direction.
- Camera supports threat awareness but does not aim attacks automatically.
- Incoming hits do not sharply seize camera control.
- Camera shake is moderate and disableable.

### 9.2 Camera behavior goals

- Preserve player orientation through hits, dodge, dash, knockdown, recovery, super, and finisher transitions.
- Fade or make obstructing foreground geometry transparent rather than snapping camera through a target lock.
- Keep attacker direction and attack origin visible before impact where feasible.
- Use soft threat indicators only as information; they never change attack direction.

### 9.3 Movement — Accepted / Frozen

- Walk, run, sprint.
- Camera-relative movement.
- Fast facing adjustment toward chosen attack direction.
- Directional dodge/dash.
- Knockdown and readable recovery.

### 9.4 Verticality — Accepted / Frozen

- Modest height differences, ramps, and stairs are allowed.
- Full aerial combat and complex multi-level platforming are excluded.
- Attack geometry is primarily horizontal with reasonable height tolerance.
- Height tolerance must be visible and deterministic per move class; exact values belong to technical/tuning validation.

### 9.5 MK-005 locomotion baseline — Implemented / Ready for Review

The first playable slice uses a planar primitive arena and one shared full locomotion state for authority and prediction. A held key combination captures one normalized camera-relative world basis until the combination changes; backward and pure strafe preserve facing, while forward-bearing input may request one stable desired-facing target. This prevents camera-follow motion from feeding back into the current gesture.

Validated `mk005-v1` values are 6 m/s maximum speed, 30 m/s² acceleration, 36 m/s² deceleration, 300°/s turn speed, 1,440°/s² angular acceleration, and 1,800°/s² angular deceleration. These values passed the required physical Mac/Windows slice test; they are an implementation baseline, not a silent freeze of future fighter-specific movement design.

### 9.6 MK-006C camera-relative locomotion — Implemented / Ready for Review

The MK-005 frozen-key basis is superseded for the local MVP by a continuously sampled horizontal camera-yaw basis. W/S/A/D always mean camera forward/backward/left/right, pitch never enters movement, diagonals are normalized, and movement remains independent from animated fighter facing. Camera yaw supplies a separate desired-facing/attack intent; backward and strafe therefore do not invert translation or force an instantaneous 180-degree turn.

Server simulation, local prediction, and reconciliation use the same bounded participant transition and versioned selected-fighter movement profile. Animation playback follows authoritative planar speed within `0.72–1.25×`, translational semantics take priority over turn, one-shots are deduplicated, and root motion never moves the gameplay anchor. These values are local-MVP evidence baselines, not final balance.

## 10. Directional Combat System

### 10.1 Fundamental rule — Accepted / Frozen

The player must choose direction, range, angle, position, and timing. A target indicator may communicate threat but does not select who is hit. A miss remains a valid and expected outcome.

### 10.2 Action phases

Every combat action defines:

1. **Startup** — readable preparation before the hit can connect.
2. **Active** — interval and geometry capable of applying effects.
3. **Recovery** — commitment window in which the attacker can be punished.
4. **Cancel rules** — explicit transitions allowed into combo, defense, movement, or no cancel.

Exact frames/times are Proposed per fighter and validated later under `OQ-007`; the state vocabulary is Accepted.

### 10.3 Attack geometries — Accepted / Frozen

| Geometry             | Product behavior                                | Required counterplay/readability                               |
| -------------------- | ----------------------------------------------- | -------------------------------------------------------------- |
| Melee arc            | Sweeps a bounded sector in front of the fighter | Read origin, facing, arc width, and active moment              |
| Cone                 | Expands or applies through a forward cone       | Leave cone, block if allowed, interrupt before active          |
| Line                 | Travels or checks along a narrow direction      | Sidestep, parry/block if defined, use obstacle rules           |
| Projectile           | Moves without homing along aim direction        | See launch/path, dodge, block/parry if ability allows          |
| Ground-targeted area | Resolves at a player-selected arena point       | Visible placement preview/telegraph and escape window          |
| Radial AoE           | Applies around the fighter or placed origin     | Read radius and startup; create distance or defensive response |
| Dash/charge          | Moves and attacks along selected direction      | Predict line, sidestep, block/parry, punish recovery           |

### 10.4 Hit resolution — Accepted / Frozen

A valid hit requires all applicable conditions:

- attack is in active state;
- target intersects actual geometry;
- target is within range and height tolerance;
- direction and angle are valid;
- obstacle and invulnerability rules permit contact;
- target has not already been excluded by per-action multi-hit rules.

The same geometry may hit multiple opponents. No target switch is required.

### 10.5 Facing assistance

**Accepted / Frozen envelope**:

- No hard lock-on.
- No guaranteed auto-aim.
- Narrow body turn at melee startup may improve responsiveness.
- Configurable gamepad aim assist may be bounded and non-guaranteed.

**Proposed for playtest — OQ-006/OQ-007**:

- Melee startup correction cap: 12 degrees.
- Gamepad directional slowdown/correction zone: within 8 degrees of current aim, without trajectory bending after activation.
- Ground targeting retains the selected point even if a target moves.

### 10.6 Basic offense — Accepted / Frozen

- Light attacks: fastest startup, lowest commitment and damage, primary short-combo starters.
- Heavy attacks: slower, clearer, higher damage/Guard pressure, punishable on miss.
- Short combos: intended 2–4 deliberate hits before scaling or spacing reset.
- Grabs/throws: answer passive blocking; require range and clear startup.
- Specials: fighter-specific directional tools with Energy costs or cooldown rules.
- Enhanced moves: stronger or altered variants with higher Energy cost.
- Super: high-cost, high-impact action with strong telegraph and no guaranteed hit.

### 10.7 Ranged combat — Accepted / Frozen

- Melee remains the foundation.
- Projectiles do not home.
- Projectiles have readable launch, path, speed, and avoidance opportunity.
- At most one MVP fighter is strongly ranged.
- Ranged tools support spacing/control and do not create a hero-shooter loop.

### 10.8 MK-005 basic attack baseline — Implemented / Ready for Review

Only isolated light and heavy frontal melee arcs are implemented. Both use authoritative windup, one active resolution window, recovery and cooldown; a miss remains valid and no hard lock or target completion exists.

| Action | Windup / active / recovery | Cooldown | Range / full arc | Health damage | Blocked Health / Guard |
| ------ | -------------------------- | -------- | ---------------- | ------------- | ---------------------- |
| Light  | 100 / 67 / 250 ms          | 417 ms   | 2.00 m / 90°     | 8             | 2 / 10                 |
| Heavy  | 300 / 100 / 500 ms         | 900 ms   | 2.35 m / 75°     | 18            | 5 / 24                 |

These `mk005-v1` constants are validated for the primitive slice. They do not add combos, cancels, fighter-specific kits, specials, Energy actions, projectiles, throws, finishers, final animation timing or later geometry classes.

## 11. Defense, Control, and Anti-Infinite Rules

### 11.1 Block — Accepted / Frozen

- Reduces or prevents Health damage according to move data.
- Spends Guard.
- Directional applicability must be explicit; baseline recommendation is frontal coverage relative to camera/facing.
- Throws and selected guard-break tools counter passive blocking.

### 11.2 Parry — Accepted / Frozen concept; timing Proposed

- A short, deliberate timing response.
- Success interrupts or disadvantages the attacker according to move class.
- Failure creates a punishable recovery.

**Proposed for playtest — OQ-007**: 120–180 ms effective window after startup; exact value tuned per input/network findings.

### 11.3 Dodge/dash — Accepted / Frozen concept; timing Proposed

- Directional repositioning with a short committed recovery.
- May contain a brief invulnerability window, but cannot be chained indefinitely.

**Proposed for playtest — OQ-007**: one short invulnerability segment centered in the movement, with repeated use limited by recovery rather than a Stamina bar.

### 11.4 Breaker — Accepted / Frozen concept

- Escapes a qualifying combo/control state.
- Uses significant Energy and/or accelerated gain under sustained focus fire.
- Cannot be spammed.
- Must remain available often enough to stop oppressive multi-attacker loops.

### 11.5 Knockdown and safe recovery — Accepted / Frozen

- Knockdown has visible fall and recovery.
- Repeated launches are limited.
- A short safe recovery prevents immediate unavoidable re-capture.
- Recovery does not grant a long automatic offensive advantage.

### 11.6 Anti-infinite package — Accepted / Frozen

- Combo damage scaling.
- Diminishing hit stun across repeated hits.
- Faster breaker gain during extended or multi-attacker control.
- Repeated-launch limit.
- Short safe knockdown recovery.
- No automatic stat/damage boost for an outnumbered player.

### 11.7 Proposed interaction precedence — OQ-007

From highest to lowest when states overlap:

1. Match/round terminal result.
2. Valid breaker escape.
3. Invulnerable dodge state.
4. Successful parry window.
5. Throw/grab versus block according to move rule.
6. Block and Guard resolution.
7. Armor or special immunity if a move explicitly owns it.
8. Normal hit resolution.
9. Simultaneous valid hits resolve together unless a higher rule intervenes.

### 11.8 MK-005 minimal defense — Implemented / Ready for Review

Basic block covers a 120° frontal arc. A valid blocked hit applies the action-specific reduced Health damage and Guard pressure. Guard reaching zero enters a 750 ms guard-break state. Guard does not regenerate within this slice and resets to 100 at a normal round start. Wrong-facing, empty-Guard, attacking, guard-broken, knocked-out or non-fighting targets do not receive the valid-block reduction.

This is only the requested foundation. It does not implement the broader parry, dodge, breaker, throw, anti-infinite or full Guard-recovery package.

## 12. Resources and Combat Economy

### 12.1 Accepted resource set

- Visible Health.
- Visible Guard.
- Visible Energy/Mana.
- No separate Stamina in the baseline.

Basic movement, normal attacks, block access, and at least one defensive movement option must not require Energy, so players are never left without meaningful actions.

### 12.2 Health — Accepted / Frozen

- Primary life resource.
- No automatic regeneration during a round unless a future mechanic is separately accepted.
- Fully restored between rounds.

### 12.3 Guard — Accepted behavior and 100 maximum; remaining values Proposed (`OQ-002`)

| Rule                                      | First-playtest value                                   |
| ----------------------------------------- | ------------------------------------------------------ |
| Maximum                                   | 100                                                    |
| Spend                                     | Per blocked move, based on Guard pressure class        |
| Light / heavy / special baseline pressure | 8 / 18 / 25 Guard                                      |
| Recovery delay                            | 1.25 s after block release and last received hit       |
| Recovery rate                             | 28 Guard per second                                    |
| Guard break                               | At zero Guard on a valid blocked hit                   |
| Vulnerability                             | 1.0 s, with knockback but no repeated guard-break loop |
| Post-break restart                        | 35 Guard after vulnerability ends                      |

Guard does not recover while actively blocking or in hit stun. The maximum of 100 is the Accepted initial technical/playtest baseline from ALE-337; every other numeric value in the table remains a tuning hypothesis.

### 12.4 Energy — Accepted behavior and 100 maximum; remaining values Proposed (`OQ-002`)

| Rule                      | First-playtest value                                                      |
| ------------------------- | ------------------------------------------------------------------------- |
| Maximum                   | 100                                                                       |
| Passive recovery          | 3 Energy per second while round is active                                 |
| Successful normal hit     | +4 attacker Energy                                                        |
| Successful defensive read | +8 for parry; +5 for well-timed dodge                                     |
| Taking damage             | +2 to +6 based on severity, supporting comeback access without stat buffs |
| Standard special          | 20–30                                                                     |
| Enhanced special          | 40–50                                                                     |
| Breaker                   | 60                                                                        |
| Super                     | 100                                                                       |

Per-action cooldown or recovery remains available to prevent spamming even when Energy is sufficient. The maximum of 100 is the Accepted initial technical/playtest baseline from ALE-337; passive recovery, gain rates and costs remain Proposed.

### 12.5 Stamina decision — Accepted / Frozen baseline

No separate Stamina meter. Sprint/dodge pressure should first be controlled with action recovery, cooldown, positioning risk, and combo rules. Add Stamina only after evidence shows those tools cannot create healthy pacing.

### 12.6 MK-005 resource scope — Implemented / Ready for Review

Health and Guard each start at 100 and are server-authoritative. Health/Guard changes, KO and round reset are reproduced identically on both clients through snapshots and uniquely sequenced events. Energy is intentionally absent because ALE-339 excludes special moves and the wider combat economy; the complete-product Health/Guard/Energy requirement remains unchanged.

## 13. Controls

### 13.1 Accepted principles

- Keyboard/mouse: WASD movement, mouse camera and attack direction.
- Gamepad: left stick movement, right stick camera and attack direction.
- Movement is camera-relative.
- Fighter turns quickly toward attack direction.
- Gamepad assist is bounded, optional, and non-guaranteed.
- Camera shake can be reduced or disabled.

### 13.2 Proposed keyboard/mouse baseline — OQ-006

| Action                 | Binding                    |
| ---------------------- | -------------------------- |
| Move                   | WASD                       |
| Camera / aim direction | Mouse movement             |
| Light attack           | Left mouse button          |
| Heavy attack           | Right mouse button         |
| Block                  | Left Shift                 |
| Dodge/dash             | Space + movement direction |
| Parry                  | Q                          |
| Grab/throw             | E                          |
| Special 1 / Special 2  | 1 / 2                      |
| Enhanced modifier      | F                          |
| Breaker                | R while eligible           |
| Super                  | 3 while full Energy        |

### 13.3 Proposed gamepad baseline — OQ-006

| Action                 | Binding family                             |
| ---------------------- | ------------------------------------------ |
| Move                   | Left stick                                 |
| Camera / aim direction | Right stick                                |
| Light / heavy attack   | Face buttons                               |
| Special actions        | Remaining face buttons plus one modifier   |
| Block                  | Left trigger                               |
| Dodge/dash             | Right bumper + movement direction          |
| Parry                  | Left bumper                                |
| Enhanced modifier      | Right trigger                              |
| Breaker / super        | Deliberate two-button chord while eligible |

Exact platform glyphs and remapping depend on the later technical phase. Prompts must switch when active input family changes and avoid accidental repeated action during device handoff.

### 13.4 MK-005 keyboard/pointer subset — Implemented / Ready for Review

- WASD: normalized camera-relative movement.
- Primary pointer button: light attack.
- Secondary pointer button: heavy attack.
- Left Shift: hold/release block.

Key release, blur and pointer release clear held input. Keyboard focus and pointer hover states are visible in the fighting shell. Gamepad, remapping, dodge, parry, specials and other full-product bindings remain outside this slice.

### 13.5 MK-006C desktop Pointer Lock subset — Implemented / Ready for Review

- Arena start/resume click captures the exact canvas and is consumed without attack; native Escape releases and reveals the resume overlay.
- While captured, yaw consumes only relative `movementX`, pitch only relative `movementY`; absolute cursor positions, Pointer Capture, Babylon built-in camera input, edge turning, and hard lock-on are absent.
- W/S/A/D are current-camera forward/backward/left/right. LMB is light, RMB hold/release is block, and `E` is heavy.
- Camera yaw and pitch are smoothed/bounded/data-driven. Default sensitivity is Owner-tuned to `0.85` with an accessible `0.25–2.00` slider in `0.05` steps.
- Attack startup may turn only through a server-owned `12°` allowance toward captured camera intent and can still miss.
- Development telemetry exposes exact lock ownership, change/error/exit facts, relative deltas, yaw/pitch, environment signals, and intended/predicted/authoritative motion without using private or absolute cursor data.

This accepted local desktop mapping supersedes the narrower MK-005 pointer subset for implementation evidence. The complete-product gamepad/remapping/special-action map remains an open later design problem.

## 14. Fighter Roster

### 14.1 Roster principles — Accepted / Frozen

- Four independently viable fighters.
- Differ through style, speed, range, power, defense, and move set.
- No mandatory MOBA roles.
- Only one strongly ranged fighter.
- The first family Railway version uses the names Sub-Zero, Scorpion, Raiden, and Kitana.
- Small differences in models, costumes, animations, effects, timing, and individual move details are allowed, while visual perception and combat behavior remain recognizably close to the selected references.
- The project is not presented as official or licensed Mortal Kombat.
- Extracted official-game assets require a separate Owner decision and are not an architecture dependency.
- Stable internal fighter/action IDs and content provenance preserve a later migration path to original replacements.

### 14.2 First family Railway roster — Accepted / Frozen (`OQ-001` resolved)

The first-version roster is:

- **Sub-Zero** — ice-control fighter focused on readable space denial and melee setup.
- **Scorpion** — fire/chain pursuit fighter focused on directional chase pressure and punish windows.
- **Raiden** — lightning fighter and the roster's strongest ranged-control option, while remaining melee-capable.
- **Kitana** — fast paired-fan fighter focused on mobile close pressure and limited readable projectiles.

Exact kits, copied expressions, and asset sourcing are not accepted by the roster decision alone. Move geometry, timing, resource costs, animation, VFX, audio, finishers, and deviations must be captured through the reference checklist and later implementation evidence.

### 14.3 Original replacement path — Accepted requirement, not first-version roster

If Owner later replaces protected content, the prepared mapping is:

| Accepted first-version identity | Prepared original replacement | Combat role to preserve only if separately accepted         |
| ------------------------------- | ----------------------------- | ----------------------------------------------------------- |
| Sub-Zero                        | Aster Rime                    | Ice/crystalline space control and mid-range setup           |
| Scorpion                        | Vela Knot                     | Directional pursuit, tether risk, and punish pressure       |
| Raiden                          | Orun Vale                     | Lightning/resonance ranged control with melee viability     |
| Kitana                          | Sena Gale                     | Fast paired-weapon pressure and limited readable projectile |

Visual similarity is not legal permission. Replacement must not silently change Accepted combat behavior; any behavior change follows living-spec change control.

### 14.4 MK-006C original local roster MVP — Implemented / Ready for Review

ALE-344 authorizes a safe local roster-validation set that is separate from the first-family Railway naming decision:

| Local identity | Local role       | MVP distinction                                                                           |
| -------------- | ---------------- | ----------------------------------------------------------------------------------------- |
| Aster Rime     | frost/control    | narrow/tall frame, asymmetric crystalline facets, deliberate movement, broad control arcs |
| Kestrel Vale   | flame/aggression | mantle/collar/crest silhouette, faster pressure timing and stronger Guard pressure        |
| Orun Coil      | storm/range      | broad conductor-ring silhouette, longest non-projectile heavy spacing and narrow arc      |
| Sena Gale      | blade/mobility   | lean paired-edge silhouette, fastest movement/turn and shortest basic commitments         |

All four are original project identities. They reuse one accepted Kestrel Vale GLB/rig/17-state inventory and add bounded instance-local proportions, non-colliding procedural modules, two value-aware palettes, and deterministic seat markers. They are not four final independent sculpts or official-character copies. The select flow requires confirmation before create/join, shows an actual local 3D preview and both locked choices, permits identical-fighter/identical-palette mirrors, preserves selection through reconnect/rematch, and returns to editable selection after a deliberate lobby return.

Gameplay distinction is limited to versioned server-owned movement/turn and existing light/heavy timing/range/arc/damage/Guard parameters. No signature action, projectile, Energy, special, combo tree, or final balance was required to prove the local slice. The canonical Railway roster and any future production mapping remain controlled by their own Owner decision.

## 15. Arena Design

### 15.1 MVP arena concept — Proposed product target (`OQ-011`)

**Name**: The Broken Meridian

**Theme**: An original abandoned astronomical calibration hall open to a storm-lit sky. Brass measurement arcs, dark stone, and dim luminous meridian lines provide directional landmarks without copying an existing arena.

#### 15.1.1 MK-006D Broken Meridian local-MVP rendition — Accepted early baseline

ALE-347 implements the first cohesive original arena rendition without changing frozen gameplay geometry. The exact server-owned `16 m × 10 m` flat combat floor, bounds, and safe spawns remain canonical. A dark basalt plate, bright meridian/boundary inlays, two value-distinct spawn rings, broken calibration pylons, sightline-safe exterior fins, a distant horizon instrument, storm fog, and layered hemispheric/directional light establish direction and depth. Every ruin/environment element is non-colliding, non-pickable presentation outside gameplay authority.

The runtime validates a versioned manifest, compares the visible edge/corner samples with authoritative half-bounds, reports mesh/material/triangle/draw/GPU estimates, and falls back to a coherent minimal floor/boundary/light scene on invalid content. The implementation proves the local 1×1 visual direction and budget; it does not accept the larger proposed product footprint, ramps/galleries, colliding cover, team spawns, or vertical combat under `OQ-011`.

### 15.2 Proposed spatial budget — OQ-011

- Main combat footprint: approximately 34 m × 26 m.
- Central clear zone: approximately 18 m diameter.
- Two shallow side galleries that widen approach angles without becoming corridors.
- Maximum routine height difference: 2 m.
- Ramps and broad stairs; no jump-required traversal.
- Four reserved 2×2 spawn points and six reserved 3×3 points outside the 1×1 sightline.
- Hard outer boundary with visual depth beyond it; no competitive fall hazard.

### 15.3 Key zones

1. **Meridian floor** — open central neutral space and primary 1×1 read.
2. **Calibration ramps** — two broad elevation changes for height-tolerance validation.
3. **Arc galleries** — modest cover/occlusion tests without ranged dominance.
4. **Boundary ring** — consistent camera and collision language, no hidden corner traps.

### 15.4 Competitive rules — Accepted / Frozen

- Minimal environmental influence on outcome.
- No mandatory trap, fire, pit, or destructible hazard.
- Obstacles must not make hit geometry or camera behavior ambiguous.
- Boundary and geometry must avoid permanent corner lock.

### 15.5 Casual extension — Future

A later variant may add traps, fire, pits, and destructible objects. It must be a separate selectable ruleset and must not alter the competitive baseline silently.

### 15.6 Team-mode readiness

- Preserve clear central sightlines for four and six active fighters.
- Support distributed spawn points and team-color-independent identity cues.
- Avoid narrow choke points that make 2-v-1 unavoidable.
- Reserve VFX/geometry degradation strategies for 2×2 and 3×3.
- Arena size for 3×3 remains tied to `OQ-014`; bigger is not automatically better because travel time can break match pacing.

## 16. HUD, Feedback, and Accessibility

### 16.1 HUD hierarchy — Accepted / Frozen

Primary information:

- Health.
- Guard.
- Energy.
- Round wins and current round.
- Opponent identity.
- Connection/reconnect state when relevant.

Secondary information:

- Ability readiness/cost cues.
- Breaker eligibility.
- Temporary status and diminishing-control feedback.
- Match timer if accepted.

### 16.2 Readability rules

- Resource identity uses shape, label/icon, position, and motion, not color alone.
- Guard break has a unique audio/visual cue and vulnerability indicator.
- Energy spend and unavailable action feedback are immediate but unobtrusive.
- Hit feedback distinguishes block, parry, armor/immunity, normal hit, counter hit, and miss where visible.
- Multi-target hits communicate each affected fighter without covering the attack path.
- Room states and join failures use plain language.

### 16.3 Camera and motion settings

- Camera shake: default moderate, reducible, and disableable.
- Finishers must respect reduced-shake preference.
- Avoid rapid forced camera rotation on incoming hits.
- Reduced-gore setting is Proposed under `OQ-009`.

### 16.4 New-player support

The MVP requires clear prompts and feedback, not a full tutorial campaign. A short first-use control card and contextual labels are recommended. Exact onboarding scope is deferred to the next product/UX task if needed.

### 16.5 MK-005 fighting UI shell — Implemented / Ready for Review

The original primitive shell covers guest entry, create/find room actions, public-room entries, in-arena waiting, countdown/FIGHT, Health and Guard bars, both names, round wins, round timer, connection state, round result, match result, mutual rematch and lobby return. It uses only project-created typography, CSS panels and primitive Babylon meshes; no protected franchise asset, final fighter model or final arena production is included. Energy and ability readiness are absent because their gameplay is outside MK-005.

### 16.6 MK-006D local-MVP presentation shell — Accepted / Frozen

The shell now identifies the Broken Meridian build, keeps the real asset/readiness overlay visible until arena and fighter presentation are usable, places terminal result actions without hiding the fight, and collapses connection/render diagnostics by default. Sensitivity and camera-shake preferences remain intact. New persistent master/music/SFX sliders and mute are bounded and malformed stored values are clamped. Pointer Lock start/resume remains the audio-unlock gesture and still consumes the first click without attacking. Loading, fallback, reconnect, waiting, countdown, fighting, round result, match result, rematch, return, and selection remain truthful server-driven states.

## 17. Violence, Finishers, and Dismemberment

### 17.1 Accepted direction

- Hard, spectacular presentation.
- Blood, heavy staged finishers, and dismemberment are intended visual identity.
- MVP uses authored sequences and preset dismemberment variants.
- Fully dynamic body-damage/dismemberment is deferred.

### 17.2 Finisher flow — Proposed (`OQ-008`)

- Available only after the deciding round.
- Trigger window is short and clearly marked.
- One deliberate input starts a pre-authored sequence.
- Sequence cannot change the already-determined match result.
- Both clients see the same authoritative result and compatible presentation.
- Camera and VFX stay within performance and accessibility budgets.

### 17.3 Content boundary

No finisher, animation, voice line, camera composition, effect, or dismemberment pattern is required to copy an existing Mortal Kombat sequence. Private reference comparison and legal permission are separate questions.

### 17.4 Art, animation, VFX, and audio direction

- Fighter silhouettes, attack origins, active paths, and defensive state must remain readable at gameplay camera distance.
- Startup and recovery animation must communicate commitment before decorative secondary motion.
- VFX color palettes may support identity but cannot be the only hit/defense/resource cue.
- Impact audio distinguishes normal hit, heavy hit, block, parry, Guard break, breaker, super eligibility, round end, and reconnect/error state.
- Music supports short escalating rounds without masking directional or defensive cues.
- Voice, music, effects, animation, and finisher assets must be original or separately cleared; extracted official assets are not a requirement.
- Asset count, compression, streaming, and authoring pipeline remain Technical Architecture/content-production decisions.

#### 17.4.1 MK-006B roster-quality proof

MK-006B implements one original project-owned roster-quality proof, **Kestrel Vale**, without
mapping it to or replacing an Accepted named first-version roster slot. Its open face, braided crest,
raised asymmetric collar, split mantle, articulated glove silhouette, and wedge boots establish an
original content baseline rather than a protected likeness.

The exact same GLB drives both mirror participants. Amber/cyan variants differ by cloth/metal value
and by solid-chevron/double-bars markers, so color is not the only identity cue. Seventeen
presentation semantics cover idle, locomotion/turn, light/heavy/block, blocked and directional hits,
Guard break, KO/reset, victory and defeat. Small neutral hit/block cues, animation-only hit stop,
bounded disableable camera shake, and future-audio IDs improve readability but never decide hit,
damage, Guard, round, or result. No special move, final arena, production audio, or additional roster
fighter is implied by this proof.

#### 17.4.2 MK-006C local roster presentation

The character-select shell presents four cards, original biographies/archetype labels, two palette swatches per fighter, explicit confirmation, and a reusable actual-GLB preview. A latest-request guard prevents stale asynchronous preview loads from showing or submitting the wrong identity. In the arena, proportion, module shape/placement, material values, and seat markers distinguish identities beyond whole-body recolor while remaining presentation-only.

The final physical matrix covered all four definitions, both palette sets, one identical primary/primary mirror, every match phase, block/Guard break/hit/KO/result presentation, and a safe movable capsule fallback. Final aesthetic/animation acceptance remains an Owner qualitative review; automated and screenshot evidence do not make that judgment.

#### 17.4.3 MK-006D authoritative VFX, original audio, and transitions

The existing server event sequence and phase/tick state now map through one versioned presentation table to light/heavy impact, block, Guard break, countdown, FIGHT, KO, round result, victory, defeat, and reset identities. Short procedural shapes, brightness/value contrast, bounded hit hold (`≤70 ms`), disableable non-stacking shake (`≤0.08 m`), and fighter-specific frost/flame/storm/blade accents improve readability without deciding contact or resources. Repeated snapshots and reconnect use the same identity ledger and cannot emit a second authoritative cue.

Fifteen original project-authored audio recipes cover UI navigation/confirm/cancel, impacts, block, Guard break, footsteps, countdown/FIGHT, round result, KO, victory/defeat, and an ambient slot. The browser deterministically synthesizes checksum-pinned mono PCM, routes it through master/music/SFX/mute controls, caps voices, unlocks only from a real gesture, and preserves a fully playable silence fallback. Owner rejected the initial noise bed as hiss, so audio `1.1.0` removes it and leaves the ambient slot explicitly silent/non-looping until a genuinely musical original loop is reviewed. Lobby/disconnect/page teardown stop every source and close the AudioContext where the page lifetime ends. No official sample, voice, extracted content, paid service, network asset, or audio binary is used.

Animation selection remains server-semantic presentation with no runtime root translation/yaw. Eased bounded crossfades reduce pops; a short authoritative-tick KO hold prevents victory/defeat from erasing the terminal fall. These changes do not alter startup, active/recovery timing, damage, Guard, movement, result, or reconciliation.

## 18. Performance and Responsiveness Budgets

ALE-337 accepts the 60 FPS target, temporary 30 FPS floor, and playtest envelope through 100 ms RTT / 2% packet loss as initial technical/playtest baselines. Other values and the exact supported device/browser matrix remain **Proposed for technical feasibility and playtest** (`OQ-005`).

### 18.1 Product budgets

| Metric                    | Target                                                          | Minimum / degradation rule                                                       |
| ------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Frame rate                | 60 FPS                                                          | Temporary 30 FPS floor in worst supported scenes; sustained sub-30 is a failure  |
| Interactive entry         | ≤15 s on baseline broadband after first visit                   | Show real progress and recoverable retry; no blank hang                          |
| Local input feedback      | Visible within 50 ms where prediction/local presentation allows | Never wait for a full remote round trip before basic local feedback              |
| Playable network envelope | Up to 100 ms RTT, 20 ms jitter, 2% packet loss                  | 100–150 ms degrades with visible warning; above envelope is reported, not hidden |
| 1×1 combat clarity        | All critical hit/defense cues visible at target quality         | Reduce cosmetic effects before critical cues                                     |
| 2×2/3×3 foresight         | Per-fighter VFX and geometry budgets scale with active count    | Future modes may require stronger quality reduction, not hidden effects overflow |

### 18.2 Target device proposal — OQ-005

- 1080p baseline display.
- Mainstream 2021-or-newer integrated or entry discrete GPU class.
- 16 GB system RAM target baseline.
- Current stable Chrome/Edge on Windows 11.
- Current stable Chrome/Safari on the two latest macOS releases.

This matrix is not final until Owner accepts it and Technical Architecture verifies feasibility.

### 18.3 Scalable quality

Quality tiers may adjust:

- particle density and lifetime;
- shadow resolution, distance, and count;
- post-effect quality;
- geometry/LOD detail;
- texture resolution;
- environmental animation;
- finisher secondary effects.

They must preserve:

- attack telegraphs and active paths;
- fighter silhouettes and team/player identity;
- Health/Guard/Energy readability;
- hit/block/parry/break feedback;
- room/match state and input prompts.

### 18.4 Graceful degradation order

1. Remove non-interactive ambient particles.
2. Reduce secondary shadows and reflections.
3. Reduce background animation and post-effects.
4. Reduce cosmetic impact debris and blood persistence.
5. Simplify distant geometry and texture detail.
6. Preserve combat geometry, timing, UI, and critical cues.

## 19. Network Product Behavior

This section defines user-visible behavior, not networking architecture.

### 19.1 Consistency requirements — Accepted / Frozen

- Both clients agree on room, participant, selected fighter, ready, round, score, result, rematch, and return state.
- Started rooms reject new joins.
- Hits, defense, resource changes, and terminal outcomes resolve consistently.
- Network delay must not silently turn a miss into visually unexplained damage.

### 19.2 Disconnect/reconnect baseline and open terminal policy — OQ-004

- **Accepted initial baseline**: reserve the participant slot for 30 seconds.
- **Accepted initial baseline**: show a 5-second short grace pause, then continue or resolve according to accepted policy.
- Preserve temporary session identity only through an implementation-defined secure reconnect token.
- **Proposed remainder**: if reconnect fails during active match, award the round to the connected player; repeated or terminal loss may award the match.
- Lobby disconnect removes readiness and eventually frees the slot.
- Inter-round/result disconnect keeps score long enough for reconnect/rematch decision.

No technical token format, transport, authority model, or persistence mechanism is selected here.

## 20. Validation and Evidence Loop

### 20.1 Mandatory future development loop — Accepted / Frozen

For each implementation increment:

1. Implement one small complete increment.
2. Run locally.
3. Run available automated checks.
4. Validate manually in browser.
5. Deploy a test version when the phase includes deployment.
6. Validate on two independent clients.
7. Capture logs, screenshots/video, FPS/latency observations, and scenario results.
8. Compare against GDD and reference checklist.
9. Correct deviations.
10. Update living spec after Owner acceptance.

Compilation or a single-client launch is insufficient.

### 20.2 Two-client matrix — Accepted / Frozen

**Preferred**:

- Client A: Mac Mini.
- Client B: physical Windows laptop at `192.168.1.87` or saved hostname.

**Fallback attempt**:

- Client A: Mac Mini host.
- Client B: VM on Mac Mini with a separate browser client and independent network session.

**Not proof**: two tabs/windows on one OS client.

If neither preferred nor fallback scenario is available in a phase that requires network proof, verdict is `Blocked` with attempted steps and exact cause.

### 20.3 Required full-match scenario

1. Both clients open one Railway version.
2. Client A creates an open room.
3. Client B finds it in `Найти игру` and joins.
4. Both select fighters and ready.
5. Complete a full 1×1 match.
6. Exercise rematch.
7. Return to lobby.
8. Exercise disconnect/reconnect.
9. Capture evidence for both clients.

### 20.4 Future automated validation categories

- Resource, damage, round, and match-state unit tests.
- Deterministic arc/cone/line/projectile/ground/radial/dash hit-volume tests.
- Lobby/room lifecycle integration tests.
- Started-room join rejection.
- Two-client network tests.
- Latency/packet-loss simulation.
- Disconnect/reconnect tests.
- Build, lint, typecheck, and relevant asset checks after a stack exists.
- Railway deployment smoke test in the deployment phase.

MK-002 creates none of these tests because no product stack or code exists.

### 20.5 Evidence package

Each future phase report includes:

- scope and version/commit;
- deployment URL when applicable;
- devices, OS, browsers, and input devices;
- automated and manual scenarios;
- FPS/latency observations;
- screenshot/video/log references;
- reference fidelity table;
- deviations and skipped checks;
- risks;
- verdict: `Ready for Review`, `Needs Fix`, or `Blocked`.

### 20.6 MK-005 evidence checkpoint — Ready for Review

The physical run used independent clients: Mac Mini Chrome 150/WebGPU and a physical Windows laptop Edge 150/WebGL2. It exercised waiting movement, direction variants, ten-second backward holds, join/countdown/FIGHT, block, authoritative damage, two KO rounds, match result, mutual rematch, reconnect, lobby return and room cleanup. Both clients rendered at 60 FPS; server simulation/snapshot rates were 59.98/19.99 Hz; correction p95 was 0.00 m on both; all 35 combat events matched with zero order/payload conflict; no message was rejected.

A seeded application-frame proxy separately observed 104.74 ms RTT with configured 50 ms each way and 2% eligible-frame loss. It passed backward movement, block, hit, one KO round and event-idempotence checks. This is explicit WebSocket application-frame impairment, not raw operating-system packet shaping.

Evidence: [MK-005 test report](../specs/004-playable-combat/test-report.md), [network evidence](../specs/004-playable-combat/network-evidence.md), and [machine record](../tests/evidence/mk005-2026-07-31.json).

## 21. Reference Validation and IP Risk

### 21.1 Reference checklist — Accepted / Frozen

Use:

`reference → intended behaviour → implementation → status → deviation → evidence`

Review per fighter:

- Accepted roster identity and intended reference behavior;
- silhouette, costume, model, and color-direction deviation;
- stance and locomotion;
- basic and special action vocabulary;
- direction, range, speed, and area;
- VFX and hit response;
- staged finisher;
- known temporary assets and deviations.

### 21.2 Claim boundary

- Do not claim exact fidelity without accessible visual/behavior reference and actual side-by-side evidence.
- Similarity does not establish legal permission.
- Private/non-commercial intent does not automatically grant a license.
- Do not present the project as official Mortal Kombat.
- Do not publish extracted official models, music, voice, animation, effects, or other assets without a separate Owner decision and rights basis.

### 21.3 Replaceability requirement

Core mechanics refer to stable internal fighter/action IDs rather than display names or asset paths. The Accepted names map to those IDs, while content provenance and replacement status remain explicit. Any future migration preserves Accepted product behavior unless Owner separately approves a change; it need not preserve protected expression.

## 22. Future 2×2 Rules — Accepted / Frozen, Not MVP

- Four connected people in two teams.
- One fighter controlled by each person.
- All four fighters active simultaneously.
- No character switching.
- One life per fighter per round.
- Defeated player spectates until round end.
- Team wins when both opposing fighters are defeated.
- First team to two round wins wins the match.
- Friendly damage off.
- Allies do not block ordinary melee attacks.
- Ability-specific ally projectile interaction requires explicit rule (`OQ-013`).
- Focus fire is legal.
- No automatic damage/stat buff for the last fighter.
- Diminishing hit stun, scaling, breaker gain, launch limit, and safe recovery prevent infinite 2-v-1 control.
- Spectator information policy remains `OQ-012`.

## 23. Future 3×3 Guardrails — Future, Not MVP

The first 3×3 plan must support:

- six human players and six active fighters;
- one fighter per person and no tag switching;
- stable player/team/fighter identity;
- multi-target direction-based attacks;
- room capacity and ready state for six;
- six spawn positions and readable regroup paths;
- camera/HUD cues for multiple threats without hard lock-on;
- elimination/spectator and reconnect state per participant;
- evidence and performance metrics by active fighter count;
- graceful VFX/geometry degradation;
- an explicit match structure decision (`OQ-014`).

No implementation, architecture, map enlargement, respawn rule, or objective mode is accepted merely because these hooks are documented.

## 24. Technical MVP Readiness Criteria

The future technical MVP is ready for review only when all applicable criteria have evidence:

| Area        | Ready when                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------- |
| Access      | Public test URL opens on the approved Windows/macOS browser matrix                              |
| Identity    | Temporary-name entry works without account/profile                                              |
| Discovery   | Open room appears in `Найти игру` with required metadata                                        |
| Lobby       | Join, selection, ready state, and started-room rejection are consistent                         |
| Match       | Two independent clients complete first-to-two round wins                                        |
| Combat      | Directional hit/miss, all required base actions, defense, and resources work                    |
| Controls    | Full match completed on keyboard/mouse and gamepad                                              |
| Lifecycle   | Round reset, result, rematch, return, disconnect, and reconnect are exercised                   |
| Performance | Approved FPS, load, responsiveness, and network envelopes are measured                          |
| Railway     | Future auto-deploy from `main`, public URL, runtime logs, and real-time connection are verified |
| Evidence    | Devices, browsers, URL, logs, measurements, screenshots/video, and scenario results recorded    |
| Reference   | Original-content/reference checklist records intended behavior and deviations                   |
| Living docs | Spec, GDD, architecture/ADR, acceptance, traceability, limitations, and evidence agree          |

If mandatory two-client proof cannot use either physical Windows laptop or VM fallback, the implementation-phase verdict is `Blocked`.

### 24.1 MK-005 readiness boundary

MK-005 proves a narrower playable combat vertical slice: guest room discovery, waiting arena, keyboard/pointer controls, basic light/heavy/block, Health/Guard, full best-of-three lifecycle, rematch, return and reconnect on two physical clients. It does not claim the complete technical MVP ready because fighter selection/ready, four final fighters, final arena, Energy/special/defense systems, gamepad, public Railway deployment and the remaining geometry/content evidence are later phases.

### 24.2 MK-006B content-readiness boundary

MK-006B proves one original roster-quality model/material/rig/animation/presentation path on physical
Mac/WebGPU and Windows/WebGL2 while keeping MK-005 authority unchanged. It does not claim the four
Accepted named fighters are authored, selected, licensed, balanced, or production-ready. Fighter
selection, remaining roster identities and kits, production arena, special/Energy systems, full
VFX/audio, gamepad, storage scaling, and Railway deployment remain later phases.

### 24.3 MK-006C local-roster readiness boundary

MK-006C proves the accepted desktop Pointer Lock/camera-relative control scheme, four original local definitions, character select, mirror handling, bounded server-authoritative basic profiles, full physical Mac/Windows two-client lifecycle, and a checksummed local primary/backup asset workflow. It adds no new heavy binary and does not claim four unique production sculpts, final character kits/balance, production arena, specials/Energy, gamepad, full VFX/audio, remote disaster recovery, Railway Bucket/Cloudflare, deployment, or public readiness.

### 24.4 MK-006D local-MVP readiness boundary

MK-006D completes the accepted local presentation layer: original Broken Meridian 1×1 rendition, lighting/environment, authoritative effect/audio mapping, fighting shell/settings polish, bounded animation transitions, strict provenance/budgets, and expanded cross-client telemetry. It adds zero new binary bytes and leaves protocol v3, config `mk006c-v2`, four bounded basic profiles, and server authority unchanged. Direct physical MacBook Chrome plus physical Windows Edge/Chrome and the explicit Owner local-MVP verdict passed. It does not claim the wider OQ-011 arena geometry, four unique production sculpts or final kits, Energy/specials/advanced defense/gamepad, remote asset recovery, Railway/Cloudflare, deployment, public readiness, final model/silhouette quality, final locomotion/attack/hit animations, final arena art, or finished music; those content-polish items remain carry-over.

## 25. Open Questions Summary

The active queue lives in [Open Questions](../specs/001-product-vision-gdd/open-questions.md):

- Resolved: first family Railway roster (`OQ-001`).
- Partially resolved P0: remaining resource rates/costs, residual exact-tie result, disconnect terminal outcome, exact browser/device floor (`OQ-002`…`OQ-005`).
- P1: exact controls, defensive precedence, super/finisher, violence option, guest names, arena graybox.
- P2: spectator information, ally projectile interactions, 3×3 match/arena scaling.

None of these questions silently modifies an Accepted / Frozen rule.

## 26. Living GDD Change Control

1. Owner records decision in Linear.
2. Update stable requirement or proposal state in spec.
3. Update this GDD section.
4. Update Open Questions and traceability.
5. Update acceptance/evidence expectations.
6. Mark superseded decisions explicitly.
7. During implementation, record deviations rather than rewriting intent after the fact.

## 27. Glossary

- **Arena fighter**: Action fighting game with free movement in a 3D arena.
- **Hard lock-on**: Target selection that controls facing/aim and automatically aligns attacks; not a base mechanic here.
- **Aim assist**: Bounded input assistance that never guarantees a hit.
- **Attack geometry**: Spatial volume/path and timing that determine valid contact.
- **Guard**: Replenishing block-capacity resource.
- **Energy**: Replenishing resource for stronger/special actions.
- **Breaker**: High-cost escape from a qualifying control sequence.
- **Hit stun**: Period after a hit when the target cannot act normally.
- **Combo scaling**: Reduced effect/damage as a combo extends.
- **Diminishing returns**: Reduced control duration under repeated hits.
- **Technical MVP**: First evidence-backed deployed network 1×1 product slice.
- **Living specification**: Requirement set updated through explicit Owner change control.
- **Reference fidelity**: Measured comparison to intended behavior, not a statement of legal permission.
