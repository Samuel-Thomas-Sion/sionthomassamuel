import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { INTRO_DURATION_MS, INTRO_EXIT_MS } from '@/components/experience/motion';
import { branding } from '@/data/branding';
import { BrandMark } from './BrandMark';

/** A complete six-second sequence, independent of asset readiness. */
export function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = setTimeout(() => setStage(1), 2000);
    const second = setTimeout(() => setStage(2), 4000);
    const end = setTimeout(() => setPhase('leaving'), INTRO_DURATION_MS);
    return () => { document.body.style.overflow = original; clearTimeout(first); clearTimeout(second); clearTimeout(end); };
  }, []);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const end = setTimeout(() => setPhase('done'), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : INTRO_EXIT_MS);
    return () => clearTimeout(end);
  }, [phase]);
  useEffect(() => { if (phase === 'done') { document.body.style.overflow = ''; onComplete?.(); } }, [phase, onComplete]);

  if (phase === 'done') return null;
  return <div
    className={`portfolio-preloader ${phase === 'leaving' ? 'is-leaving' : ''}`}
    role="status"
    aria-label="Loading Sion Thomas Samuel's portfolio"
  >
    <div className="intro-coordinate intro-coordinate-top" aria-hidden>STS / PERSONAL PORTFOLIO <span>01 — 03</span></div>
    <div className="intro-terrain" aria-hidden />
    <div className="preloader-content">
      <div className="intro-gyroscope" aria-hidden>
        <div className="gimbal gimbal-one" /><div className="gimbal gimbal-two" /><div className="gimbal gimbal-three" />
        <div className="intro-logo-depth">{Array.from({ length: 8 }, (_, i) => <BrandMark key={i} decorative className={`depth-layer depth-layer-${i}`} />)}<BrandMark className="preloader-mark" decorative /><div className="intro-scan" /></div>
        <div className="intro-particles">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ '--particle': i } as React.CSSProperties} />)}</div>
      </div>
      <p className="preloader-name">{branding.name}</p>
      <p className="preloader-tagline">{branding.tagline}</p>
      <p className="intro-stage" aria-hidden>{['01 / BUILD', '02 / COMPETE', '03 / LEAD'][stage]}</p>
      <div className="preloader-track" aria-hidden="true"><span /></div>
    </div>
    <div className="intro-bottom"><span className="font-mono text-xs text-faint">SION / {String(stage + 1).padStart(2, '0')}</span><Button variant="ghost" onClick={() => setPhase('leaving')}>Skip to site <ArrowRight className="size-4" /></Button></div>
  </div>;
}