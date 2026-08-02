import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { createRequestId, updateGameplayReady } from '../src/net/network-client.js';

describe('browser request IDs', () => {
  it('uses getRandomValues-compatible bytes without requiring crypto.randomUUID', () => {
    const requestId = createRequestId((bytes) => {
      bytes.fill(0xab);
    });

    expect(requestId).toBe('abababababababababababababababab');
  });
});

describe('browser gameplay availability', () => {
  it('enters gameplay for a waiting slice and leaves only when the room closes', () => {
    expect(updateGameplayReady(false, 'slice_started')).toBe(true);
    expect(updateGameplayReady(true, 'room_joined')).toBe(true);
    expect(updateGameplayReady(true, 'snapshot')).toBe(true);
    expect(updateGameplayReady(true, 'room_closed')).toBe(false);
  });
});

describe('fighting-game shell contract', () => {
  it('contains the required lobby, HUD, phase, result, and accessible interaction landmarks', () => {
    const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
    const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
    const combatInput = readFileSync(
      new URL('../src/input/combat-input.ts', import.meta.url),
      'utf8',
    );

    for (const required of [
      'MK-006D · BROKEN MERIDIAN LOCAL MVP',
      'Ожидание соперника',
      'Health',
      'Guard',
      'FIGHT',
      'W/S/A/D',
      'ПКМ — block',
      'pointer-lock-status',
      'Нажмите, чтобы начать',
      'Нажмите, чтобы продолжить',
      'dev-control-telemetry',
      'pointer-lock-element',
      'pointer-relative-history',
      'movement-debug-vectors',
      'Реванш',
      'fighting-shell',
      'hud-fighter',
      'maxPendingInputs',
      'camera-shake-toggle',
      'fighter-presentation-metrics',
      'arena-readiness',
      'arena-runtime-metrics',
      'audio-runtime-metrics',
      'frame-performance-metrics',
      'audio-mute-toggle',
      'CharacterSelectView',
      'fighterId',
      'paletteId',
    ]) {
      expect(app).toContain(required);
    }
    expect(combatInput).toContain("code !== 'KeyE'");
    expect(styles).toContain(':focus-visible');
    expect(styles).toContain('.fighting-shell');
    expect(styles).toContain('.hud-fighter');
    expect(styles).toContain('@media (prefers-reduced-motion: reduce)');
  });
});
