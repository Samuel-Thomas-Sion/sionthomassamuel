import { describe, expect, it } from 'vitest';
import { INTRO_DURATION_MS, containsPoint, damp, introProgress } from './motion';

describe('cinematic motion rules', () => {
  it('uses the 1.0-second architectural preloader duration', () => {
    expect(INTRO_DURATION_MS).toBe(1000);
    expect(introProgress(500)).toBe(0.5);
    expect(introProgress(1000)).toBe(1);
    expect(introProgress(2000)).toBe(1);
  });
  it('keeps logo holes distinct from the front silhouette', () => {
    const rectangle = [[0, 0], [2, 0], [2, 2], [0, 2]] as const;
    expect(containsPoint(rectangle, [1, 1])).toBe(true);
    expect(containsPoint(rectangle, [3, 1])).toBe(false);
  });
  it('clamps large frame deltas and approaches without overshooting', () => {
    expect(damp(0, 1, 1)).toBeCloseTo(damp(0, 1, .05));
    expect(damp(0, 1, .016)).toBeGreaterThan(0);
    expect(damp(0, 1, .016)).toBeLessThan(1);
  });
});