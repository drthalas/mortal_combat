import { NullEngine } from '@babylonjs/core/Engines/nullEngine';
import { Scene } from '@babylonjs/core/scene';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  BoundedCameraShake,
  FighterPresentationSystem,
  PresentationCueLedger,
  presentationInstruction,
} from '../src/game/fighter-presentation.js';
import type { FighterAnimationController } from '../src/game/fighter-animation-controller.js';
import type { FighterAssetManifest } from '../src/game/fighter-definition.js';
import { parsePresentationDefinition } from '../src/game/presentation-definition.js';
import type { RenderParticipant } from '../src/net/replica/client-replica.js';

const presentation = {
  maxHitStopMs: 70,
  maxCameraShakeMeters: 0.08,
  maxCameraShakeMs: 90,
  effectLifetimeMs: 180,
  audioHooks: {
    light: 'impact.light',
    heavy: 'impact.heavy',
    blocked: 'impact.blocked',
  },
} satisfies FighterAssetManifest['presentation'];

describe('fighter presentation bounds', () => {
  it('deduplicates each authoritative event sequence while allowing lifecycle reset', () => {
    const ledger = new PresentationCueLedger();
    expect(ledger.accept('target', { semantic: 'hitLeft', eventSequence: 4 })).toBe(true);
    expect(ledger.accept('target', { semantic: 'hitLeft', eventSequence: 4 })).toBe(false);
    expect(ledger.accept('target', { semantic: 'blockedHit', eventSequence: 3 })).toBe(false);
    expect(ledger.accept('target', { semantic: 'hitRight', eventSequence: 5 })).toBe(true);
    expect(ledger.accept('target', { semantic: 'reset', eventSequence: 5 })).toBe(true);
    expect(ledger.accept('target', { semantic: 'hitRight', eventSequence: 5 })).toBe(false);
    expect(ledger.duplicateCount).toBe(3);
  });

  it('maps light/heavy/block cues to compact visual and future-audio hooks only', () => {
    expect(presentationInstruction({ semantic: 'hitLeft', attack: 'light' }, presentation)).toEqual(
      {
        effect: 'hit-spark',
        hitStopMs: 45,
        shakeMeters: 0.04,
        shakeMs: 60,
        audioCueId: 'impact.light',
      },
    );
    expect(
      presentationInstruction({ semantic: 'hitRight', attack: 'heavy' }, presentation),
    ).toEqual({
      effect: 'hit-spark',
      hitStopMs: 70,
      shakeMeters: 0.08,
      shakeMs: 90,
      audioCueId: 'impact.heavy',
    });
    expect(
      presentationInstruction({ semantic: 'blockedHit', attack: 'heavy' }, presentation),
    ).toEqual({
      effect: 'block-ring',
      hitStopMs: 45,
      shakeMeters: 0.04,
      shakeMs: 60,
      audioCueId: 'impact.blocked',
    });
    expect(presentationInstruction({ semantic: 'reset' }, presentation)).toBeUndefined();
    expect(presentationInstruction({ semantic: 'guardBreakHit' }, presentation)).toEqual({
      effect: 'guard-break',
      hitStopMs: 58,
      shakeMeters: 0.06,
      shakeMs: 80,
      audioCueId: 'impact.guard-break',
    });
  });

  it('caps, decays, does not stack, and fully disables camera shake', () => {
    const shake = new BoundedCameraShake(0.08, 90, true);
    shake.trigger(0.06, 80, 1_000, 4);
    shake.trigger(0.08, 90, 1_010, 5);
    expect(shake.maximumTriggeredMeters).toBe(0.08);
    expect(Math.hypot(...Object.values(shake.sample(1_020)))).toBeLessThanOrEqual(0.08);
    expect(shake.sample(1_101)).toEqual({ x: 0, y: 0, z: 0 });

    shake.setEnabled(false);
    shake.trigger(0.08, 90, 2_000, 6);
    expect(shake.sample(2_010)).toEqual({ x: 0, y: 0, z: 0 });
    expect(shake.maximumDisabledOffsetMeters).toBe(0);
  });

  it('fans one authoritative identity out to bounded VFX/audio and suppresses repeats', () => {
    const engine = new NullEngine();
    const scene = new Scene(engine);
    const definition = parsePresentationDefinition(
      JSON.parse(
        readFileSync('apps/web/public/assets/presentation/mk006d-presentation.json', 'utf8'),
      ),
    );
    const audio: string[] = [];
    const system = new FighterPresentationSystem(
      scene,
      presentation,
      true,
      definition,
      (cueId: string, identity) => audio.push(`${cueId}:${identity.key}`),
    );
    const target = {
      participantId: 'target',
      fighterId: 'kestrel-vale',
      position: { x: 1, z: 0 },
    } as RenderParticipant;
    const actor = {
      participantId: 'actor',
      fighterId: 'aster-rime',
      position: { x: -1, z: 0 },
    } as RenderParticipant;
    const controller = { holdVisuals: () => undefined } as unknown as FighterAnimationController;
    const identity = {
      key: 'room:event:12:impact-heavy',
      role: 'impact-heavy' as const,
      source: 'event' as const,
      subjectParticipantId: 'target',
      actorParticipantId: 'actor',
      accent: 'frost' as const,
    };
    system.processIdentity(
      identity,
      new Map([
        ['target', target],
        ['actor', actor],
      ]),
      new Map([['target', controller]]),
      1_000,
    );
    system.processIdentity(
      identity,
      new Map([
        ['target', target],
        ['actor', actor],
      ]),
      new Map([['target', controller]]),
      1_010,
    );
    expect(system.telemetry.emittedCues).toBe(1);
    expect(system.telemetry.authoritativeCueIds).toEqual([identity.key]);
    expect(system.telemetry.activeEffects).toBe(1);
    expect(system.telemetry.maxConcurrentEffects).toBeLessThanOrEqual(8);
    expect(audio).toEqual([`impact.heavy:${identity.key}`]);
    system.update(1_500);
    expect(system.telemetry.activeEffects).toBe(0);
    system.dispose();
    scene.dispose();
    engine.dispose();
  });
});
