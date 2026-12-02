import { describe, expect, it } from 'vitest';
import { branding, createLogoSvg } from './branding';

describe('brand identity configuration', () => {
  it('starts with Concept A', () => { expect(branding.defaultConcept).toBe('A'); });
  it('provides all four requested directions', () => { expect(branding.concepts.map(item => item.id)).toEqual(['A', 'B', 'C', 'D']); });
  it('exports distinct standalone geometry for each concept', () => {
    const logos = branding.concepts.map(item => createLogoSvg(item.id, 'symbol'));
    expect(new Set(logos).size).toBe(4);
    for (const svg of logos) expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')).toBeNull();
  });
  it('exports transparent symbols without a full-name text element', () => {
    const svg = new DOMParser().parseFromString(createLogoSvg('A', 'symbol'), 'image/svg+xml');
    expect(svg.querySelector('text')).toBeNull();
    expect(svg.documentElement.getAttribute('viewBox')).toBe('0 0 120 108');
  });
  it('exports a single ink in monochrome on light backgrounds', () => {
    const svg = createLogoSvg('C', 'full', 'mono', true);
    expect(svg).toContain('#030307');
    expect(svg).not.toContain('#00FF88');
    expect(svg).not.toContain('#B864FF');
  });
  it('uses darker green ink for readable colour logos on light surfaces', () => {
    const svg = createLogoSvg('A', 'full', 'colour', true);
    expect(svg).toContain('#007A42');
    expect(svg).not.toContain('#00FF88');
  });
});
