import { describe, expect, it } from 'vitest';

import {
  parseGlb,
  requiredBones,
  requiredClips,
  validateAssetPackage,
} from '../../tools/assets/validate-fighter-assets.mjs';

describe('MK-006A fighter asset contract', () => {
  it('validates the complete retained manifest, provenance, source, GLB, and budget package', () => {
    const result = validateAssetPackage();
    expect(result.errors, result.errors.join('\n')).toEqual([]);
    expect(result.facts).toMatchObject({
      assetId: 'prototype-vanguard',
      assetVersion: '1.0.0',
      pipelineVersion: 'mk006a-blender-1',
      decodedTextureBytes: 3 * 512 * 512 * 4,
    });
  });

  it('freezes the required semantic clip and humanoid-bone inventory', () => {
    expect(requiredClips).toEqual({
      idle: 'PV_idle',
      forward: 'PV_locomotion_forward',
      backward: 'PV_locomotion_backward',
      strafeLeft: 'PV_strafe_left',
      strafeRight: 'PV_strafe_right',
      turn: 'PV_turn',
      light: 'PV_attack_light',
      heavy: 'PV_attack_heavy',
      block: 'PV_block_idle',
      blockedHit: 'PV_hit_blocked',
      hit: 'PV_hit_normal',
      knockout: 'PV_knockout',
      reset: 'PV_round_reset',
    });
    expect(requiredBones).toHaveLength(20);
    expect(new Set(requiredBones).size).toBe(requiredBones.length);
  });

  it('rejects malformed GLB bytes before any Babylon runtime path', () => {
    expect(() => parseGlb(Buffer.from('not a GLB'))).toThrow(/shorter than/u);
  });
});
