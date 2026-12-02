import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowDown, Check, Download, Sun, Moon, Palette, Circle, Type, Grid2X2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { branding, createLogoSvg, type ConceptId, type LogoFinish, type LogoLayout } from '@/data/branding';
import { Logo } from '@/components/branding/Logo';
import { downloadLogo } from '@/components/branding/exports';
import { LoaderPreview } from '@/components/branding/LoaderPreview';

const title = 'Sion Thomas Samuel — Personal Brand Identity Studio';
const description = 'Four original vector logo directions for Sion Thomas Samuel, with interactive colour studies, portfolio applications and downloadable brand assets.';
export const Route = createFileRoute('/brand-preview')({
  head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }], links: [{ rel: 'icon', type: 'image/svg+xml', href: '/brand-favicon.svg' }] }),
  component: BrandPreview,
});

function BrandPreview() {
  const [concept, setConcept] = useState<ConceptId>(branding.defaultConcept);
  const [light, setLight] = useState(false);
  const [finish, setFinish] = useState<LogoFinish>('colour');
  const [layout, setLayout] = useState<LogoLayout>('full');
  const [exportError, setExportError] = useState('');
  const selected = branding.concepts.find(item => item.id === concept) ?? branding.concepts[0];
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!icon) return;
    const original = icon.href;
    const url = URL.createObjectURL(new Blob([createLogoSvg(concept, 'symbol')], { type: 'image/svg+xml' }));
    icon.href = url;
    return () => { icon.href = original; URL.revokeObjectURL(url); };
  }, [concept]);
  const download = async (variant: LogoLayout, mono = false, png = false) => {
    setExportError('');
    try { await downloadLogo(concept, variant, mono ? 'mono' : finish, light, png); }
    catch (error) { setExportError(error instanceof Error ? error.message : 'Download failed. Please try again.'); }
  };
  if (!selected) return null;
  return <div className="brand-studio min-h-screen bg-background text-foreground">
    <header className="border-b border-border"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8"><Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Portfolio</Link></Button><span className="font-mono text-[10px] tracking-[0.15em] text-muted-foreground">STS / IDENTITY STUDIO</span><span className="hidden items-center gap-2 font-mono text-[10px] text-primary sm:flex"><span className="size-1.5 rounded-full bg-primary" />EXPLORATION 01</span></div></header>
    <main className="mx-auto max-w-7xl px-5 sm:px-8">
      <section className="brand-intro relative border-b border-border py-14 md:py-20">
        <p className="brand-eyebrow">PERSONAL BRAND IDENTITY</p>
        <div className="mt-6 grid items-end gap-8 md:grid-cols-[1.4fr_1fr]"><div><h1 className="text-4xl font-bold leading-[1.08] sm:text-6xl">SION THOMAS<br /><span className="text-primary">SAMUEL.</span></h1><p className="mt-7 font-display text-xl sm:text-2xl">Four directions. One identity.</p></div><div><p className="max-w-md text-base leading-relaxed text-muted-foreground">Technology, strategy, leadership and achievement. Four original directions for a personal identity that grows beyond any one discipline.</p><Button asChild variant="link" className="mt-5 px-0"><a href="#directions">Discover the directions <ArrowDown /></a></Button></div></div>
        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 font-mono text-[10px] text-faint"><span>01 TECHNOLOGY</span><span>02 STRATEGY</span><span>03 LEADERSHIP</span><span>04 ACHIEVEMENT</span></div>
      </section>
      <section id="directions" className="brand-section" aria-labelledby="directions-title"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="brand-eyebrow">01 / THE DIRECTIONS</p><h2 id="directions-title" className="mt-3 text-3xl font-semibold">A study in identity.</h2></div><p className="font-mono text-[11px] text-muted-foreground">{concept} / {selected.name}</p></div>
        <div className="grid gap-5 md:grid-cols-2">{branding.concepts.map(item => <article key={item.id} className={`brand-concept rounded-lg border ${concept === item.id ? 'border-primary' : 'border-border'}`}>
          <div className="flex items-center justify-between px-6 pt-5"><span className="font-mono text-[11px] text-muted-foreground">DIRECTION {item.id}</span><Button aria-label={`Select Concept ${item.id}`} aria-pressed={concept === item.id} variant={concept === item.id ? 'default' : 'outline'} size="sm" onClick={() => setConcept(item.id)}>{concept === item.id ? <Check /> : <Circle />}{concept === item.id ? 'Selected' : 'Select'}</Button></div>
          <div className="flex h-64 items-center justify-center px-8 sm:h-72"><Logo concept={item.id} layout={item.id === 'D' ? 'full' : 'symbol'} className={item.id === 'D' ? 'w-full max-w-80' : 'w-36'} /></div>
          {item.id !== 'D' && <div className="mx-6 mb-7"><Logo concept={item.id} layout="wordmark" className="mx-auto w-full max-w-72" /></div>}
          <div className="grid grid-cols-3 border-y border-border"><div className="flex h-20 items-center justify-center bg-surface"><Logo concept={item.id} layout="symbol" finish="mono" className="w-10" /></div><div className="brand-paper flex h-20 items-center justify-center"><Logo concept={item.id} layout="symbol" light className="w-10" /></div><div className="flex h-20 items-center justify-center"><Logo concept={item.id} layout="symbol" className="w-6" /></div></div>
          <div className="p-6"><div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-semibold">{item.name}</h3><p className="mt-1 font-mono text-[10px] text-primary">{item.category}</p></div><div className="flex gap-1.5" aria-label={`${item.accent}, silver and near-black palette`}><span className={`size-3 rounded-full bg-${item.accent}`} /><span className="size-3 rounded-full bg-foreground" /><span className="size-3 rounded-full border border-border bg-background" /></div></div><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{item.rationale}</p><p className="mt-4 text-xs text-faint">{item.detail}</p></div>
        </article>)}</div>
      </section>
      <section className="brand-section border-t border-border" aria-labelledby="study-title"><div className="mb-7"><p className="brand-eyebrow">THE SELECTED IDENTITY</p><h2 id="study-title" className="mt-3 text-3xl font-semibold">{selected.name}<span className="text-primary"> / {concept}</span></h2></div>
        <div className="flex flex-wrap justify-between gap-4 border-y border-border py-4"><div className="flex flex-wrap gap-2"><Button variant={!light ? 'secondary' : 'ghost'} aria-pressed={!light} onClick={() => setLight(false)}><Moon />Dark</Button><Button variant={light ? 'secondary' : 'ghost'} aria-pressed={light} onClick={() => setLight(true)}><Sun />Light</Button></div><div className="flex flex-wrap gap-2">{(['colour', 'mono', 'green', 'grey'] as const).map(value => <Button key={value} size="sm" variant={finish === value ? 'secondary' : 'ghost'} aria-pressed={finish === value} onClick={() => setFinish(value)}>{value === 'colour' && <Palette />}{value === 'colour' ? 'Full colour' : value === 'mono' ? 'Monochrome' : value === 'green' ? 'Green' : 'Grey'}</Button>)}</div><div className="flex gap-2">{(['full', 'symbol', 'wordmark'] as const).map(value => <Button key={value} aria-label={`${value} layout`} title={`${value} layout`} size="icon" variant={layout === value ? 'secondary' : 'ghost'} aria-pressed={layout === value} onClick={() => setLayout(value)}>{value === 'full' ? <Grid2X2 /> : value === 'symbol' ? <Circle /> : <Type />}</Button>)}</div></div>
        <div data-testid="selected-logo" className={`brand-selected flex min-h-80 items-center justify-center px-6 py-12 sm:min-h-96 ${light ? 'brand-paper' : 'bg-surface'}`}><Logo concept={concept} layout={layout} finish={finish} light={light} className={layout === 'symbol' ? 'w-40 sm:w-52' : 'w-full max-w-3xl'} /></div>
        <div className="flex flex-wrap items-center gap-2 border-b border-border py-5"><span className="mr-3 font-mono text-[10px] text-muted-foreground">DOWNLOAD</span><Button variant="outline" size="sm" onClick={() => download(layout)}><Download />Selected SVG</Button><Button variant="ghost" size="sm" onClick={() => download('symbol')}>Symbol SVG</Button><Button variant="ghost" size="sm" onClick={() => download('wordmark')}>Wordmark SVG</Button><Button variant="ghost" size="sm" onClick={() => download(layout, true)}>Monochrome SVG</Button><Button variant="ghost" size="sm" onClick={() => download(layout, false, true)}>PNG</Button></div>{exportError && <p role="alert" className="mt-3 text-destructive">{exportError}</p>}
      </section>
      <LoaderPreview concept={concept} />
      <section className="brand-section border-t border-border" aria-labelledby="applications-title"><p className="brand-eyebrow">03 / IN THE REAL WORLD</p><h2 id="applications-title" className="mb-9 mt-3 text-3xl font-semibold">One identity. Every touchpoint.</h2>
        <div className="grid gap-6 md:grid-cols-[0.85fr_1.15fr]">
          <div><h3 className="brand-caption">01 — PORTFOLIO SIDEBAR</h3><div className="brand-sidebar border border-border bg-surface p-7"><div className="flex items-center gap-3"><Logo concept={concept} layout="symbol" className="w-10 shrink-0" /><p className="font-display text-sm font-semibold leading-snug">SION THOMAS<br />SAMUEL</p></div><div className="mt-10 space-y-6 text-sm text-muted-foreground">{['Home', 'About', 'Achievements', 'Olympiads', 'Chess', 'Leadership', 'Beyond Academics', 'Future Projects'].map((name, i) => <p key={name} className={i === 0 ? 'text-primary' : ''}><span className="mr-4 font-mono text-[10px] text-faint">0{i + 1}</span>{name}</p>)}</div><p className="mt-10 font-mono text-[9px] text-faint">{branding.tagline}</p></div></div>
          <div className="flex flex-col gap-6"><div><h3 className="brand-caption">02 — PROJECT PRESENTATION</h3><div className="brand-cover relative flex min-h-72 flex-col justify-between overflow-hidden border border-border bg-surface p-7 sm:p-10"><Logo concept={concept} layout="symbol" className="w-14" /><div className="relative z-10"><p className="font-mono text-[10px] text-primary">{branding.tagline}</p><p className="mt-4 font-display text-3xl font-semibold">Ideas into impact.</p><p className="mt-3 text-sm text-muted-foreground">{branding.name}</p></div><div className="brand-cover-lines" aria-hidden /></div></div>
            <div><h3 className="brand-caption">03 — SOCIAL PROFILE & FAVICON</h3><div className="flex min-h-48 flex-wrap items-center justify-between gap-7 border border-border p-7"><div className="grid size-24 shrink-0 place-items-center rounded-full border border-border bg-surface"><Logo concept={concept} layout="symbol" className="w-14" /></div><div className="flex flex-wrap items-end gap-5">{[16, 32, 48, 64].map(size => <div key={size} className="text-center"><Logo concept={concept} layout="symbol" className={`favicon-${size} mx-auto`} /><p className="mt-4 font-mono text-[9px] text-faint">{size} × {size}</p></div>)}</div></div></div>
          </div>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2"><div><h3 className="brand-caption">04 — ACHIEVEMENT PRESENTATION</h3><div className="brand-paper flex min-h-80 flex-col justify-between p-7 sm:p-10"><Logo concept={concept} layout="symbol" finish="mono" light className="w-12" /><div><p className="font-mono text-[10px]">PERSONAL ACHIEVEMENTS</p><p className="mt-4 font-display text-3xl font-semibold">A record of<br />progress.</p></div><div className="flex flex-wrap justify-between gap-3 border-t border-current/20 pt-5 text-xs"><span>{branding.name}</span><span>BUILD • COMPETE • LEAD</span></div></div></div><div><h3 className="brand-caption">05 — LIGHT-BACKGROUND APPLICATION</h3><div className="brand-paper flex min-h-80 flex-col justify-between p-7 sm:p-10"><Logo concept={concept} light className="w-full max-w-80" /><div><p className="font-display text-3xl font-semibold">Technology.<br />Strategy. Leadership.</p><p className="mt-5 text-xs">Sion Thomas Samuel / Competition portfolio</p></div><div className="h-1 w-12 bg-primary" /></div></div></div>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-6 border-t border-border py-9"><Logo concept={concept} layout="symbol" className="w-9" /><p className="font-mono text-[10px] text-muted-foreground">{branding.tagline}</p><Button asChild variant="ghost"><Link to="/">Back to portfolio <ArrowLeft /></Link></Button></footer>
    </main>
  </div>;
}
