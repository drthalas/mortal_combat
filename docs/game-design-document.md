# Game Design Document: 3D Arena Fighter

**Документ**: GDD для Product Vision и технического MVP

**Статус**: Готово к review Owner

**Версия**: 0.1 — 2026-07-31

**Канонический источник**: Linear ALE-336 Description и комментарии Owner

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

Protected references отделены от original public-facing content и core combat rules. Ни один официальный asset не нужен для работы продуктовой модели.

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

| Capability | Technical MVP | 2×2 phase | 3×3 phase |
|------------|---------------|-----------|-----------|
| Human players | 2 | 4 | 6 |
| Active fighters per person | 1 | 1 | 1 |
| Simultaneously active fighters | 2 | 4 | 6 |
| Arenas | 1 competitive | More arenas may follow | Scaled/readable arena set |
| Match structure | First to 2 round wins | First team to 2 round wins | Open; elimination recommended (`OQ-014`) |
| Elimination spectating | Not normally applicable | Required | Required baseline candidate |
| Friendly damage | Not applicable | Off | Off baseline candidate |
| Public room list | Required | Capacity/team extension | Capacity/team extension |
| Implementation status | Required later | Future | Future |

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

Exact disconnect windows and round outcomes are Proposed under `OQ-004`.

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

**Proposed for playtest — OQ-003**:

- 90-second round timer.
- At timeout, higher remaining Health percentage wins.
- Exact percentage tie starts one 15-second sudden-death extension with no Health reset.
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

| Geometry | Product behavior | Required counterplay/readability |
|----------|------------------|----------------------------------|
| Melee arc | Sweeps a bounded sector in front of the fighter | Read origin, facing, arc width, and active moment |
| Cone | Expands or applies through a forward cone | Leave cone, block if allowed, interrupt before active |
| Line | Travels or checks along a narrow direction | Sidestep, parry/block if defined, use obstacle rules |
| Projectile | Moves without homing along aim direction | See launch/path, dodge, block/parry if ability allows |
| Ground-targeted area | Resolves at a player-selected arena point | Visible placement preview/telegraph and escape window |
| Radial AoE | Applies around the fighter or placed origin | Read radius and startup; create distance or defensive response |
| Dash/charge | Moves and attacks along selected direction | Predict line, sidestep, block/parry, punish recovery |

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

### 12.3 Guard — Accepted behavior, Proposed values (`OQ-002`)

| Rule | Proposed first-playtest value |
|------|-------------------------------|
| Maximum | 100 |
| Spend | Per blocked move, based on Guard pressure class |
| Light / heavy / special baseline pressure | 8 / 18 / 25 Guard |
| Recovery delay | 1.25 s after block release and last received hit |
| Recovery rate | 28 Guard per second |
| Guard break | At zero Guard on a valid blocked hit |
| Vulnerability | 1.0 s, with knockback but no repeated guard-break loop |
| Post-break restart | 35 Guard after vulnerability ends |

Guard does not recover while actively blocking or in hit stun. Values are tuning hypotheses, not Accepted balance.

### 12.4 Energy — Accepted behavior, Proposed values (`OQ-002`)

| Rule | Proposed first-playtest value |
|------|-------------------------------|
| Maximum | 100 |
| Passive recovery | 3 Energy per second while round is active |
| Successful normal hit | +4 attacker Energy |
| Successful defensive read | +8 for parry; +5 for well-timed dodge |
| Taking damage | +2 to +6 based on severity, supporting comeback access without stat buffs |
| Standard special | 20–30 |
| Enhanced special | 40–50 |
| Breaker | 60 |
| Super | 100 |

Per-action cooldown or recovery remains available to prevent spamming even when Energy is sufficient. Passive recovery ensures eventual options; high-cost actions remain deliberate.

### 12.5 Stamina decision — Accepted / Frozen baseline

No separate Stamina meter. Sprint/dodge pressure should first be controlled with action recovery, cooldown, positioning risk, and combo rules. Add Stamina only after evidence shows those tools cannot create healthy pacing.

## 13. Controls

### 13.1 Accepted principles

- Keyboard/mouse: WASD movement, mouse camera and attack direction.
- Gamepad: left stick movement, right stick camera and attack direction.
- Movement is camera-relative.
- Fighter turns quickly toward attack direction.
- Gamepad assist is bounded, optional, and non-guaranteed.
- Camera shake can be reduced or disabled.

### 13.2 Proposed keyboard/mouse baseline — OQ-006

| Action | Binding |
|--------|---------|
| Move | WASD |
| Camera / aim direction | Mouse movement |
| Light attack | Left mouse button |
| Heavy attack | Right mouse button |
| Block | Left Shift |
| Dodge/dash | Space + movement direction |
| Parry | Q |
| Grab/throw | E |
| Special 1 / Special 2 | 1 / 2 |
| Enhanced modifier | F |
| Breaker | R while eligible |
| Super | 3 while full Energy |

### 13.3 Proposed gamepad baseline — OQ-006

| Action | Binding family |
|--------|----------------|
| Move | Left stick |
| Camera / aim direction | Right stick |
| Light / heavy attack | Face buttons |
| Special actions | Remaining face buttons plus one modifier |
| Block | Left trigger |
| Dodge/dash | Right bumper + movement direction |
| Parry | Left bumper |
| Enhanced modifier | Right trigger |
| Breaker / super | Deliberate two-button chord while eligible |

Exact platform glyphs and remapping depend on the later technical phase. Prompts must switch when active input family changes and avoid accidental repeated action during device handoff.

## 14. Fighter Roster

### 14.1 Roster principles — Accepted / Frozen

- Four independently viable fighters.
- Differ through style, speed, range, power, defense, and move set.
- No mandatory MOBA roles.
- Only one strongly ranged fighter.
- Every public-facing concept is original and replaceable.
- Protected characters may be internal high-level reference notes only; no exact names, costumes, biography, dialogue, signature animation, effect, finisher, or move-set copy is required.

### 14.2 Proposed original roster — OQ-001

All names and kits below are **Proposed for Owner review**.

Names are working labels only. No trademark, title-availability, or legal clearance search was performed in MK-002; public use requires a separate review.

#### Aster Rime — crystalline terrain duelist

- **Identity**: Observatory cartographer who shapes short-lived mineral frost lattices with a collapsible staff; not a masked ninja.
- **Play style**: Mid-range melee control, deliberate terrain marks, moderate speed.
- **Signature mechanics**: Create a temporary brittle ridge that changes approach angle; shatter own ridge into a short cone; staff sweep gains spacing rather than freezing the opponent in place.
- **Super concept**: Collapse a ring of marked lattice segments inward after a long visible setup.
- **Finisher concept**: Pre-authored crystal enclosure and shatter silhouette using original staging.

#### Vela Knot — kinetic filament skirmisher

- **Identity**: Salvage duelist using a wrist-mounted magnetic filament and anchor discs; no hellfire, undead lore, ninja costume, or copied spear choreography.
- **Play style**: Close-range pursuit, angle changes, risky repositioning.
- **Signature mechanics**: Place an anchor, pull self toward it, redirect a missed dash, briefly tug an unguarded opponent only after a telegraphed filament hit.
- **Super concept**: A three-anchor traversal pattern whose path remains player-directed.
- **Finisher concept**: Pre-authored filament suspension and arena-anchor release without copying protected imagery.

#### Orun Vale — storm resonance striker

- **Identity**: Traveling acoustics engineer using conductive hand-rings and resonant footwork; no deity title, copied hat, lightning teleport, or iconic fatality.
- **Play style**: The roster's strongest ranged-control fighter, balanced by clear startup and weaker close pressure.
- **Signature mechanics**: Send readable charge pulses along placed resonance lines; delayed thunder node; melee strike can detonate own node for positional control.
- **Super concept**: A visible network of three nodes that discharges only along player-chosen lines.
- **Finisher concept**: Staged resonant field collapse with original sound/visual language.

#### Sena Gale — twin-ring pressure fighter

- **Identity**: Arena courier wielding paired circular blades that manipulate air pressure; no royal biography, copied fans, costumes, teleport, or signature animations.
- **Play style**: Fast melee, short cone pressure, mobile punish, limited projectile return.
- **Signature mechanics**: Curved close-range ring slash, pressure-step dodge follow-up, one slow returning ring on a fixed non-homing path.
- **Super concept**: A directional sequence of pressure gates requiring continuous aim correction.
- **Finisher concept**: Pre-authored ring choreography and wind tunnel cutaway with original staging.

### 14.3 Reference-separation table

| Internal high-level reference family | Allowed inspiration | Required material difference |
|--------------------------------------|---------------------|------------------------------|
| Ice control | Space denial, cold/crystal readability | Original identity, silhouette, weapon, mechanics, effects, names, animation, finisher |
| Pursuit/tether duelist | Chase pressure and directional pull risk | No copied chain spear, phrase, hellfire theme, ninja design, teleport sequence, or finisher |
| Lightning fighter | Electric timing and readable ranged control | Original human identity, tool language, geometry, movement, costume, audio, moves, and staging |
| Fast paired-weapon fighter | Speed, dual-weapon rhythm, air pressure | Original weapon form, biography, silhouette, effects, animations, move set, and finisher |

Visual similarity is not legal permission. Public reachability and final content posture remain subject to Owner decision and legal review.

## 15. Arena Design

### 15.1 MVP arena concept — Proposed for playtest (`OQ-011`)

**Name**: The Broken Meridian

**Theme**: An original abandoned astronomical calibration hall open to a storm-lit sky. Brass measurement arcs, dark stone, and dim luminous meridian lines provide directional landmarks without copying an existing arena.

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

## 18. Performance and Responsiveness Budgets

Unless explicitly Frozen in Linear, values in this section are **Proposed for technical feasibility and playtest** (`OQ-005`).

### 18.1 Product budgets

| Metric | Target | Minimum / degradation rule |
|--------|--------|----------------------------|
| Frame rate | 60 FPS | Temporary 30 FPS floor in worst supported scenes; sustained sub-30 is a failure |
| Interactive entry | ≤15 s on baseline broadband after first visit | Show real progress and recoverable retry; no blank hang |
| Local input feedback | Visible within 50 ms where prediction/local presentation allows | Never wait for a full remote round trip before basic local feedback |
| Playable network envelope | Up to 100 ms RTT, 20 ms jitter, 2% packet loss | 100–150 ms degrades with visible warning; above envelope is reported, not hidden |
| 1×1 combat clarity | All critical hit/defense cues visible at target quality | Reduce cosmetic effects before critical cues |
| 2×2/3×3 foresight | Per-fighter VFX and geometry budgets scale with active count | Future modes may require stronger quality reduction, not hidden effects overflow |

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

### 19.2 Disconnect/reconnect proposal — OQ-004

- Reserve the participant slot for 30 seconds.
- Show a 5-second short grace pause, then continue or resolve according to accepted policy.
- Preserve temporary session identity only through an implementation-defined secure reconnect token.
- If reconnect fails during active match, award the round to the connected player; repeated or terminal loss may award the match.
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

## 21. Reference Validation and IP Risk

### 21.1 Reference checklist — Accepted / Frozen

Use:

`reference → intended behaviour → implementation → status → deviation → evidence`

Review per fighter:

- high-level archetype and original public identity;
- silhouette/color direction without copied protected trade dress;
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

Core mechanics refer to stable original fighter/action IDs, not protected names or assets. Content provenance and replacement status belong in the living traceability model. Any future migration must preserve product behavior only when separately accepted; it need not preserve copied expression.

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

| Area | Ready when |
|------|------------|
| Access | Public test URL opens on the approved Windows/macOS browser matrix |
| Identity | Temporary-name entry works without account/profile |
| Discovery | Open room appears in `Найти игру` with required metadata |
| Lobby | Join, selection, ready state, and started-room rejection are consistent |
| Match | Two independent clients complete first-to-two round wins |
| Combat | Directional hit/miss, all required base actions, defense, and resources work |
| Controls | Full match completed on keyboard/mouse and gamepad |
| Lifecycle | Round reset, result, rematch, return, disconnect, and reconnect are exercised |
| Performance | Approved FPS, load, responsiveness, and network envelopes are measured |
| Railway | Future auto-deploy from `main`, public URL, runtime logs, and real-time connection are verified |
| Evidence | Devices, browsers, URL, logs, measurements, screenshots/video, and scenario results recorded |
| Reference | Original-content/reference checklist records intended behavior and deviations |
| Living docs | Spec, GDD, architecture/ADR, acceptance, traceability, limitations, and evidence agree |

If mandatory two-client proof cannot use either physical Windows laptop or VM fallback, the implementation-phase verdict is `Blocked`.

## 25. Open Questions Summary

The active queue lives in [Open Questions](../specs/001-product-vision-gdd/open-questions.md):

- P0: public-facing fighter baseline, resource tuning, round/draw, reconnect, browser/device floor.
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
