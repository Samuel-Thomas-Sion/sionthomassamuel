import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { branding, type ConceptId } from '@/data/branding';
import { Logo } from './Logo';

export function LoaderPreview({ concept }: { concept: ConceptId }) {
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  return <section className="brand-section" aria-labelledby="loader-title">
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="brand-eyebrow">02 / IN MOTION</p><h2 id="loader-title" className="mt-3 text-3xl font-semibold">An entrance, not a wait.</h2></div><Button variant="outline" onClick={() => { setRun(value => value + 1); setPlaying(true); }}>{run ? <RotateCcw /> : <Play />}{run ? 'Replay sequence' : 'Play sequence'}</Button></div>
    <div key={`${concept}-${run}`} className={`brand-loader ${playing ? 'is-playing' : ''}`} onAnimationEnd={event => { if (event.animationName === 'brand-sequence') setPlaying(false); }} aria-label={playing ? 'Loading animation playing' : 'Loading animation ready'}>
      <span className="loader-corner corner-tl" aria-hidden /><span className="loader-corner corner-br" aria-hidden />
      <div className="loader-content"><div className="loader-emblem"><div className="loader-orbit" aria-hidden /><Logo concept={concept} layout="symbol" className="w-28 sm:w-36" /></div><p className="loader-name mt-9 font-display text-lg font-semibold sm:text-2xl">{branding.name}</p><p className="loader-tagline mt-3 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">{branding.tagline}</p><div className="loader-progress mt-9" aria-hidden><span /></div></div>
      <p className="absolute bottom-6 left-6 font-mono text-[9px] text-faint">TECHNOLOGY / STRATEGY / LEADERSHIP / ACHIEVEMENT</p>
    </div>
  </section>;
}
