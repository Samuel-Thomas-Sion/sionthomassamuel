import { createLogoSvg, type ConceptId, type LogoFinish, type LogoLayout } from '@/data/branding';

export function Logo({ concept, layout = 'full', finish = 'colour', light = false, className = '' }: { concept: ConceptId; layout?: LogoLayout; finish?: LogoFinish; light?: boolean; className?: string }) {
  return <div className={`brand-logo ${className}`} dangerouslySetInnerHTML={{ __html: createLogoSvg(concept, layout, finish, light) }} />;
}
