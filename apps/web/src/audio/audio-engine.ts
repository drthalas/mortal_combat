import type {
  AudioCueDefinition,
  AudioCueId,
  AudioDefinition,
  AudioSettings,
} from './audio-definition.js';
import { defaultAudioSettings, parseAudioSettings } from './audio-definition.js';
import { synthesizeCanonicalPcm } from './audio-synthesis.js';

export type AudioEngineState = 'locked' | 'ready' | 'suspended' | 'failed' | 'disposed';
export type AmbientPlaybackState = 'stopped' | 'playing' | 'paused' | 'silent' | 'disposed';
export type AudioLifecycleEvent = 'start' | 'pause' | 'resume' | 'stop' | 'dispose';

export interface AudioEngineTelemetry {
  readonly state: AudioEngineState;
  readonly unlockAttempts: number;
  readonly played: number;
  readonly suppressedDuplicates: number;
  readonly droppedLocked: number;
  readonly failedCues: number;
  readonly activeVoices: number;
  readonly activeAmbientSources: number;
  readonly ambientState: AmbientPlaybackState;
  readonly ambientStarts: number;
  readonly ambientPauses: number;
  readonly ambientResumes: number;
  readonly ambientStops: number;
  readonly disposals: number;
  readonly duplicateAmbientStarts: number;
  readonly lastLifecycleEvent?: AudioLifecycleEvent;
  readonly lastLifecycleReason?: string;
  readonly cuesPlayed: readonly string[];
  readonly error?: string;
}

type AudioContextFactory = () => AudioContext;

interface ActiveVoice {
  readonly cueId: AudioCueId;
  readonly source: AudioBufferSourceNode;
  readonly gain: GainNode;
  readonly onEnded: () => void;
  released: boolean;
}

export class AudioEngine {
  private context: AudioContext | undefined;
  private masterGain: GainNode | undefined;
  private musicGain: GainNode | undefined;
  private sfxGain: GainNode | undefined;
  private readonly buffers = new Map<AudioCueId, AudioBuffer>();
  private readonly identities = new Set<string>();
  private readonly active = new Map<AudioCueId, Set<ActiveVoice>>();
  private settings: AudioSettings = defaultAudioSettings;
  private stateValue: AudioEngineState = 'locked';
  private ambientStateValue: AmbientPlaybackState = 'stopped';
  private unlockCount = 0;
  private playCount = 0;
  private duplicateCount = 0;
  private lockedCount = 0;
  private failureCount = 0;
  private ambientStartCount = 0;
  private ambientPauseCount = 0;
  private ambientResumeCount = 0;
  private ambientStopCount = 0;
  private disposalCount = 0;
  private duplicateAmbientCount = 0;
  private lastLifecycleEvent: AudioLifecycleEvent | undefined;
  private lastLifecycleReason: string | undefined;
  private readonly playedIds = new Set<string>();
  private error: string | undefined;
  private disposePromise: Promise<void> | undefined;

  public constructor(
    private readonly definition: AudioDefinition,
    private readonly contextFactory: AudioContextFactory = () => new AudioContext(),
  ) {}

  public get state(): AudioEngineState {
    return this.stateValue;
  }

  public get telemetry(): AudioEngineTelemetry {
    const activeVoices = [...this.active.values()].reduce(
      (total, voices) => total + voices.size,
      0,
    );
    return {
      state: this.stateValue,
      unlockAttempts: this.unlockCount,
      played: this.playCount,
      suppressedDuplicates: this.duplicateCount,
      droppedLocked: this.lockedCount,
      failedCues: this.failureCount,
      activeVoices,
      activeAmbientSources: this.active.get('arena.ambient')?.size ?? 0,
      ambientState: this.ambientStateValue,
      ambientStarts: this.ambientStartCount,
      ambientPauses: this.ambientPauseCount,
      ambientResumes: this.ambientResumeCount,
      ambientStops: this.ambientStopCount,
      disposals: this.disposalCount,
      duplicateAmbientStarts: this.duplicateAmbientCount,
      ...(this.lastLifecycleEvent === undefined
        ? {}
        : { lastLifecycleEvent: this.lastLifecycleEvent }),
      ...(this.lastLifecycleReason === undefined
        ? {}
        : { lastLifecycleReason: this.lastLifecycleReason }),
      cuesPlayed: [...this.playedIds].sort(),
      ...(this.error === undefined ? {} : { error: this.error }),
    };
  }

  public setSettings(settings: AudioSettings): void {
    this.settings = parseAudioSettings(settings);
    this.applySettings();
  }

  public async unlock(): Promise<boolean> {
    if (this.stateValue === 'disposed') return false;
    this.unlockCount += 1;
    try {
      this.ensureContext();
      await this.context?.resume();
      this.stateValue = this.context?.state === 'running' ? 'ready' : 'suspended';
      this.applySettings();
      return this.stateValue === 'ready';
    } catch (error) {
      this.stateValue = 'failed';
      this.error = error instanceof Error ? error.message : 'Audio initialization failed';
      return false;
    }
  }

  public play(cueId: AudioCueId, identity: string): boolean {
    if (cueId === 'arena.ambient') return this.startAmbient(identity);
    if (this.identities.has(identity)) {
      this.duplicateCount += 1;
      return false;
    }
    this.identities.add(identity);
    if (this.stateValue !== 'ready' || this.context === undefined) {
      this.lockedCount += 1;
      return false;
    }
    const cue = this.cue(cueId);
    const buffer = this.buffers.get(cueId);
    if (cue === undefined || buffer === undefined) {
      this.failureCount += 1;
      return false;
    }
    const voices = this.active.get(cueId);
    if ((voices?.size ?? 0) >= cue.maxVoices) return false;
    const totalSfx = [...this.active.values()].reduce(
      (total, active) =>
        total + [...active].filter((voice) => this.cue(voice.cueId)?.bus === 'sfx').length,
      0,
    );
    if (cue.bus === 'sfx' && totalSfx >= this.definition.budgets.maxConcurrentSfx) return false;
    if (!this.createVoice(cue, buffer)) return false;
    this.playCount += 1;
    this.playedIds.add(cueId);
    return true;
  }

  public startAmbient(reason = 'match-user-gesture'): boolean {
    if (this.ambientStateValue === 'playing' || this.ambientStateValue === 'silent') {
      this.duplicateAmbientCount += 1;
      return false;
    }
    if (this.stateValue !== 'ready' || this.context === undefined) {
      this.lockedCount += 1;
      return false;
    }
    const cue = this.cue('arena.ambient');
    if (cue === undefined) {
      this.failureCount += 1;
      return false;
    }
    this.ambientStartCount += 1;
    this.recordLifecycle('start', reason);
    if (cue.gain === 0 || cue.loop === false) {
      this.ambientStateValue = 'silent';
      return true;
    }
    const buffer = this.buffers.get(cue.id);
    if (buffer === undefined || !this.createVoice(cue, buffer)) {
      this.failureCount += 1;
      this.ambientStateValue = 'stopped';
      return false;
    }
    this.ambientStateValue = 'playing';
    this.playCount += 1;
    this.playedIds.add(cue.id);
    return true;
  }

  public pauseAmbient(reason = 'visibility-hidden'): boolean {
    if (this.ambientStateValue !== 'playing' && this.ambientStateValue !== 'silent') return false;
    this.stopCue('arena.ambient');
    this.ambientStateValue = 'paused';
    this.ambientPauseCount += 1;
    this.recordLifecycle('pause', reason);
    if (this.context !== undefined && this.context.state === 'running') {
      this.stateValue = 'suspended';
      void this.context.suspend().catch(() => {
        this.failureCount += 1;
      });
    }
    return true;
  }

  public resumeAmbient(reason = 'user-gesture-resume'): boolean {
    if (this.ambientStateValue !== 'paused' || this.stateValue !== 'ready') return false;
    const cue = this.cue('arena.ambient');
    if (cue === undefined) {
      this.failureCount += 1;
      return false;
    }
    this.ambientResumeCount += 1;
    this.recordLifecycle('resume', reason);
    if (cue.gain === 0 || cue.loop === false) {
      this.ambientStateValue = 'silent';
      return true;
    }
    const buffer = this.buffers.get(cue.id);
    if (buffer === undefined || !this.createVoice(cue, buffer)) {
      this.failureCount += 1;
      this.ambientStateValue = 'stopped';
      return false;
    }
    this.ambientStateValue = 'playing';
    this.playCount += 1;
    this.playedIds.add(cue.id);
    return true;
  }

  public stopAmbient(reason = 'match-exit'): boolean {
    if (this.ambientStateValue === 'stopped' || this.ambientStateValue === 'disposed') {
      return false;
    }
    this.stopCue('arena.ambient');
    this.ambientStateValue = 'stopped';
    this.ambientStopCount += 1;
    this.recordLifecycle('stop', reason);
    return true;
  }

  public stopAll(reason = 'audio-stop'): void {
    const hadAmbient =
      this.ambientStateValue !== 'stopped' && this.ambientStateValue !== 'disposed';
    for (const voices of [...this.active.values()]) {
      for (const voice of [...voices]) this.releaseVoice(voice, true);
    }
    if (hadAmbient) {
      this.ambientStateValue = 'stopped';
      this.ambientStopCount += 1;
      this.recordLifecycle('stop', reason);
    }
  }

  public dispose(reason = 'app-dispose'): Promise<void> {
    if (this.disposePromise !== undefined) return this.disposePromise;
    this.stopAll(reason);
    this.disposalCount += 1;
    this.recordLifecycle('dispose', reason);
    this.ambientStateValue = 'disposed';
    this.stateValue = 'disposed';
    this.buffers.clear();
    this.identities.clear();
    this.musicGain?.disconnect();
    this.sfxGain?.disconnect();
    this.masterGain?.disconnect();
    this.musicGain = undefined;
    this.sfxGain = undefined;
    this.masterGain = undefined;
    const context = this.context;
    this.context = undefined;
    this.disposePromise = Promise.resolve(context?.close()).catch(() => {
      this.failureCount += 1;
    });
    return this.disposePromise;
  }

  private cue(cueId: AudioCueId): AudioCueDefinition | undefined {
    return this.definition.cues.find((candidate) => candidate.id === cueId);
  }

  private createVoice(cue: AudioCueDefinition, buffer: AudioBuffer): boolean {
    if (this.context === undefined) return false;
    try {
      const source = this.context.createBufferSource();
      const gain = this.context.createGain();
      const voices = this.active.get(cue.id) ?? new Set<ActiveVoice>();
      const voice: ActiveVoice = {
        cueId: cue.id,
        source,
        gain,
        released: false,
        onEnded: () => this.releaseVoice(voice, false),
      };
      source.buffer = buffer;
      source.loop = cue.loop;
      gain.gain.value = cue.gain;
      source.connect(gain);
      gain.connect(cue.bus === 'music' ? this.musicGain! : this.sfxGain!);
      voices.add(voice);
      this.active.set(cue.id, voices);
      source.addEventListener('ended', voice.onEnded);
      source.start();
      return true;
    } catch {
      this.failureCount += 1;
      return false;
    }
  }

  private stopCue(cueId: AudioCueId): void {
    const voices = this.active.get(cueId);
    if (voices === undefined) return;
    for (const voice of [...voices]) this.releaseVoice(voice, true);
  }

  private releaseVoice(voice: ActiveVoice, stop: boolean): void {
    if (voice.released) return;
    voice.released = true;
    voice.source.removeEventListener('ended', voice.onEnded);
    if (stop) {
      try {
        voice.source.stop();
      } catch {
        // A naturally ended source can still be disconnected safely.
      }
    }
    voice.source.disconnect();
    voice.gain.disconnect();
    const voices = this.active.get(voice.cueId);
    voices?.delete(voice);
    if (voices?.size === 0) this.active.delete(voice.cueId);
  }

  private recordLifecycle(event: AudioLifecycleEvent, reason: string): void {
    this.lastLifecycleEvent = event;
    this.lastLifecycleReason = reason;
  }

  private ensureContext(): void {
    if (this.context !== undefined) return;
    const context = this.contextFactory();
    const master = context.createGain();
    const music = context.createGain();
    const sfx = context.createGain();
    music.connect(master);
    sfx.connect(master);
    master.connect(context.destination);
    for (const cue of this.definition.cues) {
      this.buffers.set(cue.id, this.createBuffer(context, cue));
    }
    this.context = context;
    this.masterGain = master;
    this.musicGain = music;
    this.sfxGain = sfx;
  }

  private createBuffer(context: AudioContext, cue: AudioCueDefinition): AudioBuffer {
    const pcm = synthesizeCanonicalPcm(cue);
    const buffer = context.createBuffer(1, pcm.length, cue.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < pcm.length; index += 1) {
      channel[index] = (pcm[index] ?? 0) / 32_767;
    }
    return buffer;
  }

  private applySettings(): void {
    if (
      this.masterGain === undefined ||
      this.musicGain === undefined ||
      this.sfxGain === undefined
    ) {
      return;
    }
    this.masterGain.gain.value = this.settings.muted ? 0 : this.settings.master;
    this.musicGain.gain.value = this.settings.music;
    this.sfxGain.gain.value = this.settings.sfx;
  }
}
