import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { initialPointerLockState, transitionPointerLock } from '../src/input/pointer-lock.js';
import { DevPointerLockTelemetry } from '../src/input/pointer-lock-telemetry.js';

describe('Pointer Lock lifecycle', () => {
  it('consumes the first free canvas click and requests capture exactly once', () => {
    const first = transitionPointerLock(initialPointerLockState, { type: 'primary_down' });
    expect(first.state.phase).toBe('requesting');
    expect(first.effects).toEqual({ requestCapture: true, allowPrimaryCombat: false });

    const duplicate = transitionPointerLock(first.state, { type: 'primary_down' });
    expect(duplicate.effects).toEqual({ requestCapture: false, allowPrimaryCombat: false });
  });

  it('allows primary combat only after capture and clears input on native release', () => {
    const captured = transitionPointerLock(
      transitionPointerLock(initialPointerLockState, { type: 'primary_down' }).state,
      { type: 'capture_changed', captured: true },
    );
    expect(captured.state.phase).toBe('captured');
    expect(transitionPointerLock(captured.state, { type: 'primary_down' }).effects).toEqual({
      requestCapture: false,
      allowPrimaryCombat: true,
    });

    const released = transitionPointerLock(captured.state, {
      type: 'capture_changed',
      captured: false,
    });
    expect(released.state.phase).toBe('free');
    expect(released.effects.clearHeldInput).toBe(true);
  });

  it('recovers safely from capture errors without releasing capture on blur', () => {
    const requesting = transitionPointerLock(initialPointerLockState, {
      type: 'primary_down',
    }).state;
    const failed = transitionPointerLock(requesting, { type: 'capture_error' });
    expect(failed.state).toMatchObject({ phase: 'free' });
    expect(failed.state.message).toMatch(/pointer lock/i);

    const captured = transitionPointerLock(requesting, {
      type: 'capture_changed',
      captured: true,
    }).state;
    const blurred = transitionPointerLock(captured, { type: 'blur' });
    expect(blurred.state.phase).toBe('captured');
    expect(blurred.effects).toEqual({ clearHeldInput: true });
  });
});

describe('Pointer Lock telemetry', () => {
  it('keeps the last 20 relative deltas and attributes every observed lock exit', () => {
    const telemetry = new DevPointerLockTelemetry();
    telemetry.recordPointerLockChange('canvas', 10);
    for (let index = 0; index < 25; index += 1) {
      telemetry.recordMovement(index, -index, 20 + index);
    }
    telemetry.recordEnvironment('pointerleave', 50);
    telemetry.recordEscapeIntent(55);
    telemetry.recordPointerLockChange('none', 60);

    const snapshot = telemetry.snapshot;
    expect(snapshot.elementIdentity).toBe('none');
    expect(snapshot.pointerLockChangeCount).toBe(2);
    expect(snapshot.pointerLockErrorCount).toBe(0);
    expect(snapshot.movementHistory).toHaveLength(20);
    expect(snapshot.movementHistory[0]).toMatchObject({ movementX: 5, movementY: -5 });
    expect(snapshot.movementHistory.at(-1)).toMatchObject({ movementX: 24, movementY: -24 });
    expect(snapshot.lastExitReason).toBe('escape');
    expect(snapshot.environment.pointerleave).toBe(1);
    expect(snapshot.clientCoordinatesAffectCamera).toBe(false);
  });

  it('reports browser/system loss after an environment signal without calling it explicit', () => {
    const telemetry = new DevPointerLockTelemetry();
    telemetry.recordPointerLockChange('canvas', 10);
    telemetry.recordEnvironment('blur', 20);
    telemetry.recordPointerLockChange('none', 25);

    expect(telemetry.snapshot.lastExitReason).toBe('browser_or_system_after_blur');
    expect(telemetry.snapshot.lastExplicitExitReason).toBe('none');
  });

  it('attributes the only application-owned exit to arena disposal', () => {
    const telemetry = new DevPointerLockTelemetry();
    telemetry.recordPointerLockChange('canvas', 10);
    telemetry.recordExplicitExit('arena_dispose', 20);
    telemetry.recordPointerLockChange('none', 21);

    expect(telemetry.snapshot.lastExitReason).toBe('arena_dispose');
    expect(telemetry.snapshot.lastExplicitExitReason).toBe('arena_dispose');
  });
});

describe('Pointer Lock browser integration contract', () => {
  it('uses only relative deltas, never pointer capture/default camera input, and hides the cursor', () => {
    const app = readFileSync(new URL('../src/app/App.tsx', import.meta.url), 'utf8');
    const scene = readFileSync(new URL('../src/game/primitive-scene.ts', import.meta.url), 'utf8');
    const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
    const camera = readFileSync(
      new URL('../src/input/camera-controller.ts', import.meta.url),
      'utf8',
    );
    const integratedCameraSource = `${app}\n${scene}\n${camera}`;

    expect(app).toContain('document.pointerLockElement === canvas');
    expect(app).toContain('event.movementX');
    expect(app).toContain('event.movementY');
    expect(app).toContain('Нажмите, чтобы начать');
    expect(app).toContain('Нажмите, чтобы продолжить');
    expect(scene).toContain('camera.inputs.clear()');
    expect(styles).toMatch(/\.pointer-captured[^}]*cursor:\s*none/s);
    expect(integratedCameraSource).not.toMatch(
      /\b(?:clientX|clientY|screenX|screenY|offsetX|offsetY|pageX|pageY)\b/,
    );
    expect(integratedCameraSource).not.toMatch(/(?:set|release)PointerCapture/);
    expect(integratedCameraSource).not.toContain('attachControl(');
    expect(integratedCameraSource).not.toContain('releaseCapture');
    expect(app.match(/document\.exitPointerLock\(\)/g)).toHaveLength(1);
    expect(app.indexOf("recordExplicitExit('arena_dispose'")).toBeLessThan(
      app.indexOf('document.exitPointerLock()'),
    );
  });
});
