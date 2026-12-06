import { profile } from './portfolio';
import officialLogo from '@/assets/sion-official-logo.png.asset.json';

export type ConceptId = 'A' | 'B' | 'C' | 'D';
export type LogoLayout = 'full' | 'symbol' | 'wordmark';
export type LogoFinish = 'colour' | 'mono' | 'green' | 'grey';
export const branding = {
  name: profile.name.toUpperCase(),
  tagline: 'BUILD • COMPETE • LEAD',
  logo: {
    ...officialLogo,
    url: '/sion-official-logo.svg',
  },
  defaultConcept: 'A' as ConceptId,
  concepts: [
    { id: 'A' as const, name: 'The Signature', category: 'Interconnected STS monogram', rationale: 'Two folded S forms share a central T. One connected silhouette, built for a life across disciplines.', detail: 'Precise. Personal. Versatile.', accent: 'green' },
    { id: 'B' as const, name: 'The Nexus', category: 'Connected systems emblem', rationale: 'Four paths converge around an open centre. A network of ideas, people and forward movement.', detail: 'Connected. Open. Progressive.', accent: 'cyan' },
    { id: 'C' as const, name: 'The Orbit', category: 'Orbital monogram', rationale: 'An angular STS core meets a single elliptical trajectory. Ambition in motion, with a grounded centre.', detail: 'Curious. Dynamic. Focused.', accent: 'purple' },
    { id: 'D' as const, name: 'The Editorial', category: 'Typography-led identity', rationale: 'The full name leads. Refined stacked typography and a small framing signature create an unmistakably personal identity.', detail: 'Confident. Refined. Enduring.', accent: 'green' },
  ],
};

// Literal export colours mirror the CSS brand tokens; exported SVGs must be standalone.
export const exportPalette = { green: '#00FF88', lightGreen: '#007A42', cyan: '#00E5FF', lightCyan: '#007887', purple: '#B864FF', lightPurple: '#7835B0', white: '#F0F0F5', black: '#030307', grey: '#8B8B9A' };
export function logoGeometry(concept: ConceptId, primary: string, secondary: string) {
  if (concept === 'A') return `<path fill="${primary}" d="M18 18h38v12H30v12h26v40H18V70h26V54H18z"/><path fill="${secondary}" d="M62 18h38v12H74v12h26v40H62V70h26V54H62z"/><path fill="${primary}" d="M42 6h34v10H64v78H54V16H42z"/>`;
  if (concept === 'B') return `<g fill="none" stroke="${primary}" stroke-width="8" stroke-linejoin="miter"><path d="M60 12 102 54 60 96 18 54z"/><path d="M18 12 60 54 102 12M18 96 60 54 102 96"/></g><g fill="${secondary}"><rect x="12" y="6" width="12" height="12"/><rect x="96" y="6" width="12" height="12"/><rect x="12" y="90" width="12" height="12"/><rect x="96" y="90" width="12" height="12"/></g>`;
  if (concept === 'C') return `<g fill="none" stroke="${primary}" stroke-width="8" stroke-linejoin="bevel"><path d="M45 28H27v24h18v24H27M48 28h24M60 28v48M93 28H75v24h18v24H75"/></g><ellipse cx="60" cy="54" rx="56" ry="31" transform="rotate(-25 60 54)" fill="none" stroke="${secondary}" stroke-width="2.5"/><circle cx="109" cy="30" r="4" fill="${secondary}"/>`;
  return `<path d="M28 24H16v60h12M92 24h12v60H92" fill="none" stroke="${primary}" stroke-width="4"/><text x="60" y="69" text-anchor="middle" font-family="Arial,sans-serif" font-size="37" font-weight="700" fill="${secondary}">S</text><path d="M43 80h34" stroke="${primary}" stroke-width="4"/>`;
}
export function createLogoSvg(concept: ConceptId, layout: LogoLayout = 'full', finish: LogoFinish = 'colour', light = false) {
  const mono = light ? exportPalette.black : exportPalette.white;
  const primary = finish === 'mono' ? mono : finish === 'grey' ? exportPalette.grey : light ? exportPalette.lightGreen : exportPalette.green;
  const secondary = finish !== 'colour' ? primary : concept === 'B' ? light ? exportPalette.lightCyan : exportPalette.cyan : concept === 'C' ? light ? exportPalette.lightPurple : exportPalette.purple : mono;
  const isSymbol = layout === 'symbol';
  const isEditorial = concept === 'D' && layout === 'full';
  const width = isSymbol ? 120 : isEditorial ? 620 : layout === 'wordmark' ? 530 : 680;
  const height = isSymbol ? 108 : isEditorial ? 230 : 120;
  const symbol = layout === 'wordmark' ? '' : `<g transform="translate(${isEditorial ? 480 : 0} ${isSymbol ? 0 : 6})">${logoGeometry(concept, primary, secondary)}</g>`;
  const text = isSymbol ? '' : isEditorial
    ? `<g fill="${secondary}" font-family="Arial,sans-serif" font-weight="700" font-size="60"><text x="0" y="65">SION</text><text x="0" y="135">THOMAS</text><text x="0" y="205">SAMUEL<tspan fill="${primary}">.</tspan></text></g>`
    : `<g font-family="Arial,sans-serif" fill="${secondary}"><text x="${layout === 'wordmark' ? 4 : 148}" y="59" font-size="30" font-weight="700" textLength="514" lengthAdjust="spacing">${branding.name}</text><text x="${layout === 'wordmark' ? 4 : 148}" y="88" font-size="12" letter-spacing="3" fill="${primary}">${branding.tagline}</text></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${branding.name} ${concept} logo"><title>${branding.name} — Concept ${concept}</title>${symbol}${text}</svg>`;
}
