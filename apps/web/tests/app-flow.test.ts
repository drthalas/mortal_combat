import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
const audioLifecycle = readFileSync(
  new URL('../src/audio/audio-lifecycle.ts', import.meta.url),
  'utf8',
);
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

describe('MK-006D truthful fighting-game lifecycle shell', () => {
  it('keeps a real readiness gate until graphics and fighter/fallback telemetry exist', () => {
    expect(app).toContain("fighterAsset !== undefined && fighterAsset.status !== 'loading'");
    expect(app).toContain('data-testid="arena-readiness"');
    expect(app).toContain('Подготавливаем Broken Meridian');
    expect(app).toContain('fighterAsset?.arena.status.toUpperCase()');
    expect(styles).toContain('.arena-loading-overlay');
  });

  it('preserves every authoritative lifecycle action and keeps diagnostics secondary', () => {
    for (const landmark of [
      'Ожидание соперника',
      'FIGHT',
      'Реванш',
      'Вернуться в lobby',
      'Проверить переподключение',
      '<details className="match-telemetry"',
      'pointer-lock-prompt',
      'audio-mute-toggle',
    ]) {
      expect(app).toContain(landmark);
    }
    expect(styles).toContain('.result-overlay');
    expect(styles).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('stops audio on lobby, disconnect, unmount, and browser teardown boundaries', () => {
    expect(app).toContain("stopAll('return-to-lobby')");
    expect(app).toContain("stopAll('cancel-waiting-room')");
    expect(app).toContain("stopAll('room-closed')");
    expect(app).toContain('stopAll(`network-${status}`)');
    expect(app).toContain("dispose('app-unmount')");
    expect(app).toContain('installAudioPageLifecycle(audioProvider)');
    expect(audioLifecycle).toContain("dispose('pagehide')");
    expect(audioLifecycle).toContain("dispose('beforeunload')");
    expect(audioLifecycle).toContain("pauseAmbient('visibility-hidden')");
  });
});
