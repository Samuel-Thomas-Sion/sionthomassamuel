import { branding } from '@/data/branding';

/** Production identity uses the owner's original asset, never a concept SVG. */
export function BrandMark({ className = '', decorative = false }: { className?: string; decorative?: boolean }) {
  return <img
    src={branding.logo.url}
    alt={decorative ? '' : `${branding.name} brand mark`}
    aria-hidden={decorative || undefined}
    width={131}
    height={138}
    decoding="async"
    className={`official-brand-mark ${className}`}
  />;
}