import type { AudioCueDefinition, AudioRecipe } from './audio-definition.js';

function waveform(kind: AudioRecipe['waveform'], phase: number): number {
  switch (kind) {
    case 'sine':
      return Math.sin(phase);
    case 'triangle':
      return (2 / Math.PI) * Math.asin(Math.sin(phase));
    case 'square':
      return Math.sin(phase) >= 0 ? 1 : -1;
  }
}

function nextNoise(state: number): readonly [number, number] {
  const next = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
  return [next, (next / 0xffff_ffff) * 2 - 1];
}

export function synthesizeCanonicalPcm(cue: AudioCueDefinition): Int16Array {
  const output = new Int16Array(cue.frames);
  const recipe = cue.recipe;
  let noiseState = recipe.seed >>> 0;
  for (let frame = 0; frame < output.length; frame += 1) {
    const seconds = frame / cue.sampleRate;
    const elapsedMs = seconds * 1_000;
    const remainingMs = recipe.durationMs - elapsedMs;
    const attack = recipe.attackMs === 0 ? 1 : Math.min(1, elapsedMs / recipe.attackMs);
    const release = recipe.releaseMs === 0 ? 1 : Math.min(1, remainingMs / recipe.releaseMs);
    const envelope = Math.max(0, Math.min(attack, release));
    const modulation =
      recipe.modulationHz === 0
        ? 1
        : 0.82 + Math.sin(seconds * Math.PI * 2 * recipe.modulationHz) * 0.18;
    let tonal = 0;
    for (const frequency of recipe.frequencies) {
      tonal += waveform(recipe.waveform, seconds * Math.PI * 2 * frequency);
    }
    tonal /= recipe.frequencies.length;
    const noiseResult = nextNoise(noiseState);
    noiseState = noiseResult[0];
    const sample =
      (tonal * (1 - recipe.noiseMix) + noiseResult[1] * recipe.noiseMix) *
      envelope *
      modulation *
      0.86;
    output[frame] = Math.round(Math.min(1, Math.max(-1, sample)) * 32_767);
  }
  return output;
}

export function canonicalPcmBytes(pcm: Int16Array): Uint8Array {
  const bytes = new Uint8Array(pcm.length * 2);
  const view = new DataView(bytes.buffer);
  for (let index = 0; index < pcm.length; index += 1) {
    view.setInt16(index * 2, pcm[index] ?? 0, true);
  }
  return bytes;
}

export async function canonicalPcmSha256(pcm: Int16Array): Promise<string> {
  const bytes = canonicalPcmBytes(pcm);
  const stableBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(stableBuffer).set(bytes);
  const digest = await crypto.subtle.digest('SHA-256', stableBuffer);
  return [...new Uint8Array(digest)].map((value) => value.toString(16).padStart(2, '0')).join('');
}
