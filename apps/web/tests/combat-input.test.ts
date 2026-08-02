import { describe, expect, it } from 'vitest';

import { CombatInputMapper } from '../src/input/combat-input.js';

const active = { captured: true, fighting: true, editable: false } as const;

describe('captured combat input mapper', () => {
  it('maps LMB to light and suppresses a duplicated held press', () => {
    const mapper = new CombatInputMapper();
    expect(mapper.pointerDown(0, active)).toEqual(['light']);
    expect(mapper.pointerDown(0, active)).toEqual([]);
    mapper.pointerUp(0, active);
    expect(mapper.pointerDown(0, active)).toEqual(['light']);
  });

  it('maps RMB hold/release to one block lifecycle and cleanup emits at most one end', () => {
    const mapper = new CombatInputMapper();
    expect(mapper.pointerDown(2, active)).toEqual(['block_start']);
    expect(mapper.pointerDown(2, active)).toEqual([]);
    expect(mapper.pointerUp(2, active)).toEqual(['block_end']);
    expect(mapper.pointerUp(2, active)).toEqual([]);

    expect(mapper.pointerDown(2, active)).toEqual(['block_start']);
    expect(mapper.clear()).toEqual(['block_end']);
    expect(mapper.clear()).toEqual([]);
  });

  it('maps non-repeated E to heavy and rejects free, non-fighting, or editable contexts', () => {
    const mapper = new CombatInputMapper();
    expect(mapper.keyDown('KeyE', false, active)).toEqual(['heavy']);
    expect(mapper.keyDown('KeyE', true, active)).toEqual([]);
    expect(mapper.keyDown('KeyE', false, active)).toEqual([]);
    mapper.keyUp('KeyE');
    expect(mapper.keyDown('KeyE', false, { ...active, captured: false })).toEqual([]);
    expect(mapper.keyDown('KeyE', false, { ...active, fighting: false })).toEqual([]);
    expect(mapper.keyDown('KeyE', false, { ...active, editable: true })).toEqual([]);
  });
});
