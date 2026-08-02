import type { AudioDefinition } from '../src/audio/audio-definition.js';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { AudioEngine } from '../src/audio/audio-engine.js';
import { parseAudioDefinition } from '../src/audio/audio-definition.js';
import { installAudioPageLifecycle } from '../src/audio/audio-lifecycle.js';

class FakeSource {
  public buffer: AudioBuffer | null = null;
  public loop = false;
  public started = 0;
  public stopped = 0;
  public disconnected = 0;
  private ended: (() => void) | undefined;

  public connect(): void {}
  public disconnect(): void {
    this.disconnected += 1;
  }
  public start(): void {
    this.started += 1;
  }
  public stop(): void {
    this.stopped += 1;
  }
  public addEventListener(_type: string, listener: () => void): void {
    this.ended = listener;
  }
  public removeEventListener(_type: string, listener: () => void): void {
    if (this.ended === listener) this.ended = undefined;
  }
}

class FakeContext {
  public state: AudioContextState = 'suspended';
  public readonly destination = {} as AudioDestinationNode;
  public readonly gains: { gain: { value: number } }[] = [];
  public readonly sources: FakeSource[] = [];
  public suspended = 0;
  public closed = 0;

  public createGain(): GainNode {
    const gain = { gain: { value: 1 }, connect: () => undefined, disconnect: () => undefined };
    this.gains.push(gain);
    return gain as unknown as GainNode;
  }

  public createBuffer(_channels: number, length: number): AudioBuffer {
    const channel = new Float32Array(length);
    return { getChannelData: () => channel } as unknown as AudioBuffer;
  }

  public createBufferSource(): AudioBufferSourceNode {
    const source = new FakeSource();
    this.sources.push(source);
    return source as unknown as AudioBufferSourceNode;
  }

  public async resume(): Promise<void> {
    this.state = 'running';
  }

  public async suspend(): Promise<void> {
    this.suspended += 1;
    this.state = 'suspended';
  }

  public async close(): Promise<void> {
    this.closed += 1;
    this.state = 'closed';
  }
}

class FakeLifecycleWindow extends EventTarget {
  public emit(type: 'pagehide' | 'beforeunload'): void {
    this.dispatchEvent(new Event(type));
  }
}

class FakeLifecycleDocument extends EventTarget {
  public visibilityState: DocumentVisibilityState = 'visible';

  public emitVisibility(state: DocumentVisibilityState): void {
    this.visibilityState = state;
    this.dispatchEvent(new Event('visibilitychange'));
  }
}

const definition = parseAudioDefinition(
  JSON.parse(readFileSync('apps/web/public/assets/audio/mk006d-audio.json', 'utf8')),
) as AudioDefinition;

describe('AudioEngine', () => {
  it('requires gesture unlock, applies settings, and deduplicates authoritative identities', async () => {
    const context = new FakeContext();
    const engine = new AudioEngine(definition, () => context as unknown as AudioContext);
    expect(engine.play('impact.light', 'event:1')).toBe(false);
    expect(engine.telemetry.droppedLocked).toBe(1);
    expect(await engine.unlock()).toBe(true);
    engine.setSettings({ master: 0.5, music: 0.2, sfx: 0.7, muted: false });
    expect(context.gains.map((gain) => gain.gain.value)).toEqual([0.5, 0.2, 0.7]);
    expect(engine.play('impact.light', 'event:2')).toBe(true);
    expect(engine.play('impact.light', 'event:2')).toBe(false);
    expect(engine.telemetry.played).toBe(1);
    expect(engine.telemetry.suppressedDuplicates).toBe(1);
    engine.setSettings({ master: 0.5, music: 0.2, sfx: 0.7, muted: true });
    expect(context.gains[0]!.gain.value).toBe(0);
    void engine.dispose();
    expect(engine.state).toBe('disposed');
  });

  it('caps per-cue voices and falls back safely when initialization fails', async () => {
    const context = new FakeContext();
    const engine = new AudioEngine(definition, () => context as unknown as AudioContext);
    expect(await engine.unlock()).toBe(true);
    expect(engine.play('ui.navigate', 'nav:1')).toBe(true);
    expect(engine.play('ui.navigate', 'nav:2')).toBe(true);
    expect(engine.play('ui.navigate', 'nav:3')).toBe(false);
    expect(engine.telemetry.activeVoices).toBe(2);

    const failed = new AudioEngine(definition, () => {
      throw new Error('context denied');
    });
    expect(await failed.unlock()).toBe(false);
    expect(failed.state).toBe('failed');
    expect(failed.telemetry.error).toBe('context denied');
  });

  it('uses explicit silence for ambience and records start/pause/resume/stop/dispose lifecycle', async () => {
    const context = new FakeContext();
    const engine = new AudioEngine(definition, () => context as unknown as AudioContext);
    expect(await engine.unlock()).toBe(true);
    expect(engine.startAmbient('first-match')).toBe(true);
    expect(engine.telemetry).toMatchObject({
      ambientState: 'silent',
      ambientStarts: 1,
      activeAmbientSources: 0,
      duplicateAmbientStarts: 0,
      lastLifecycleEvent: 'start',
      lastLifecycleReason: 'first-match',
    });
    expect(engine.startAmbient('duplicate-match')).toBe(false);
    expect(engine.telemetry.duplicateAmbientStarts).toBe(1);
    expect(engine.pauseAmbient('visibility-hidden')).toBe(true);
    expect(engine.telemetry).toMatchObject({
      state: 'suspended',
      ambientState: 'paused',
      ambientPauses: 1,
    });
    expect(await engine.unlock()).toBe(true);
    expect(engine.resumeAmbient('return-user-gesture')).toBe(true);
    expect(engine.telemetry).toMatchObject({
      ambientState: 'silent',
      ambientResumes: 1,
      activeAmbientSources: 0,
    });
    expect(engine.stopAmbient('return-to-lobby')).toBe(true);
    expect(engine.telemetry).toMatchObject({
      ambientState: 'stopped',
      ambientStops: 1,
      activeVoices: 0,
      lastLifecycleEvent: 'stop',
      lastLifecycleReason: 'return-to-lobby',
    });
    await engine.dispose('app-unmount');
    expect(context.closed).toBe(1);
    expect(engine.telemetry).toMatchObject({
      state: 'disposed',
      ambientState: 'disposed',
      disposals: 1,
      activeVoices: 0,
      lastLifecycleEvent: 'dispose',
      lastLifecycleReason: 'app-unmount',
    });
  });

  it('stops and disconnects every audible source without duplicating an ambient loop', async () => {
    const audibleDefinition = structuredClone(definition) as AudioDefinition;
    const ambient = audibleDefinition.cues.find((cue) => cue.id === 'arena.ambient') as {
      gain: number;
      loop: boolean;
    };
    ambient.gain = 0.08;
    ambient.loop = true;
    const context = new FakeContext();
    const engine = new AudioEngine(audibleDefinition, () => context as unknown as AudioContext);
    expect(await engine.unlock()).toBe(true);
    expect(engine.startAmbient('match-1')).toBe(true);
    expect(engine.startAmbient('match-1-duplicate')).toBe(false);
    expect(engine.play('impact.light', 'event:1')).toBe(true);
    expect(engine.telemetry).toMatchObject({
      activeVoices: 2,
      activeAmbientSources: 1,
      duplicateAmbientStarts: 1,
    });
    engine.stopAll('disconnect');
    expect(engine.telemetry).toMatchObject({
      ambientState: 'stopped',
      activeVoices: 0,
      activeAmbientSources: 0,
      ambientStops: 1,
    });
    expect(context.sources.every((source) => source.stopped === 1)).toBe(true);
    expect(context.sources.every((source) => source.disconnected === 1)).toBe(true);
    await engine.dispose('pagehide');
    await engine.dispose('beforeunload');
    expect(context.closed).toBe(1);
    expect(engine.telemetry.disposals).toBe(1);
  });

  it('binds and removes pagehide, beforeunload, and visibility lifecycle listeners', async () => {
    const context = new FakeContext();
    const engine = new AudioEngine(definition, () => context as unknown as AudioContext);
    const windowTarget = new FakeLifecycleWindow();
    const documentTarget = new FakeLifecycleDocument();
    const remove = installAudioPageLifecycle(() => engine, windowTarget, documentTarget);
    expect(await engine.unlock()).toBe(true);
    expect(engine.startAmbient()).toBe(true);
    documentTarget.emitVisibility('hidden');
    expect(engine.telemetry).toMatchObject({ ambientState: 'paused', ambientPauses: 1 });
    expect(await engine.unlock()).toBe(true);
    expect(engine.resumeAmbient()).toBe(true);
    windowTarget.emit('pagehide');
    await engine.dispose();
    expect(engine.telemetry).toMatchObject({ state: 'disposed', disposals: 1, activeVoices: 0 });
    expect(context.closed).toBe(1);
    remove();
    windowTarget.emit('beforeunload');
    documentTarget.emitVisibility('hidden');
    expect(engine.telemetry.disposals).toBe(1);
    expect(engine.telemetry.ambientPauses).toBe(1);
  });
});
