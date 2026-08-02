# Original Audio Map

## Package model

All sounds are project-authored numeric recipes rendered in memory to canonical mono Int16 PCM by a versioned deterministic generator. Runtime Web Audio buffers are derived locally; regular Git contains only JSON, TypeScript, provenance, and hashes.

| Role           | Bus   | Trigger owner               | Sound direction                      | Fallback              |
| -------------- | ----- | --------------------------- | ------------------------------------ | --------------------- |
| UI navigate    | SFX   | local UI action             | short dry mineral tick               | silence               |
| UI confirm     | SFX   | local UI action             | rising two-tone chime                | silence               |
| UI cancel      | SFX   | local UI action             | muted descending click               | silence               |
| Light impact   | SFX   | authoritative event         | tight noise/transient body           | visual cue            |
| Heavy impact   | SFX   | authoritative event         | lower body + short crack             | visual cue            |
| Block          | SFX   | authoritative event         | compact resonant shield tone         | block glyph           |
| Guard break    | SFX   | authoritative event         | fractured multi-pulse resonance      | Guard-break glyph     |
| Footstep       | SFX   | authoritative velocity/tick | alternating stone taps, rate-limited | animation             |
| Countdown      | SFX   | authoritative phase/tick    | low metronome pulse                  | HUD numeral           |
| FIGHT          | SFX   | authoritative phase/tick    | original broadband sweep             | FIGHT UI              |
| Round result   | SFX   | authoritative result        | short resolved chord                 | result UI             |
| KO             | SFX   | authoritative KO            | bounded sub impact + air             | KO UI/animation       |
| Victory/defeat | SFX   | authoritative outcome       | two distinct short motifs            | terminal animation/UI |
| Arena ambience | Music | local scene + ready state   | explicit silence fallback; no source | silence               |

No speech, protected melody, official sound, extracted content, remote generation, paid service, or credentialed tool is used.

## Playback rules

- A real user gesture unlocks/resumes the AudioContext. A locked or failed context never blocks readiness or gameplay.
- Combat/result cues use the same presentation identity ledger as VFX. UI actions use bounded local identifiers.
- The rejected noise bed is removed. Version `mk006d-audio-1.1.0` declares arena ambience as a
  zero-gain, non-looping, zero-noise silence fallback and creates no ambient source. It is not
  described as music or atmosphere.
- A future reviewed tonal loop may use at most one voice. Start/pause/resume/stop/dispose and
  duplicate-start counts remain explicit so adding it cannot create overlapping loops.
- Match exit and network disconnect stop/disconnect every active source. Visibility loss pauses
  ambience; the next real user gesture is required to resume. `pagehide`, `beforeunload`, and App
  teardown stop sources, disconnect gain nodes/listeners, and close the AudioContext.
- SFX uses a bounded pool with per-role max voices; total concurrent SFX target is at most eight.
- Master/music/SFX values are finite and clamped to `[0,1]`; mute has final gain authority.
- Missing/invalid recipe, allocation, synthesis, decode, resume, suspension, or disposal returns safe silence and diagnostic code.

## Provenance and integrity

The manifest records sample rate, frames, decoded bytes, canonical PCM SHA-256, generator/version, bus, role, recipe, gain, voices, trigger, and fallback. Provenance declares project authorship, deterministic local method, redistribution permission, no external protected inputs, and no secrets/private paths.
