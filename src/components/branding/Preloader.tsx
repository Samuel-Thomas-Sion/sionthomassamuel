import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { INTRO_DURATION_MS, INTRO_EXIT_MS } from '@/components/experience/motion';
import { branding } from '@/data/branding';
import { BrandMark } from './BrandMark';

/** A complete six-second sequence, independent of asset readiness. */
export function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');
  const [stage, setStage] = useState(0);
  const skip = useRef<HTMLButtonElement>(null);
  const complete = useRef(onComplete);
  const notified = useRef(false);
  const originalOverflow = useRef('');
  const progress = useRef<HTMLSpanElement>(null);
  useEffect(() => { complete.current = onComplete; }, [onComplete]);

  useEffect(() => {
    const original = document.body.style.overflow;
    originalOverflow.current = original;
    document.body.style.overflow = 'hidden';
    skip.current?.focus({ preventScroll: true });
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') setPhase('leaving'); };
    document.addEventListener('keydown', key);
    // The CSS sequence can start before hydration; do not restart its clock.
    const animationTime = progress.current?.getAnimations?.()[0]?.currentTime;
    const elapsed = typeof animationTime === 'number' ? Math.max(0, animationTime) : 0;
    const first = setTimeout(() => setStage(1), Math.max(0, 2000 - elapsed));
    const second = setTimeout(() => setStage(2), Math.max(0, 4000 - elapsed));
    const end = setTimeout(() => setPhase('leaving'), Math.max(0, INTRO_DURATION_MS - elapsed));
    return () => { document.body.style.overflow = original; document.removeEventListener('keydown', key); clearTimeout(first); clearTimeout(second); clearTimeout(end); };
  }, []);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const end = setTimeout(() => setPhase('done'), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : INTRO_EXIT_MS);
    return () => clearTimeout(end);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'done' || notified.current) return;
    notified.current = true;
    document.body.style.overflow = originalOverflow.current;
    complete.current?.();
    const frame = requestAnimationFrame(() => document.getElementById('home-h')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [phase]);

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
      <div className="preloader-track" aria-hidden="true"><span ref={progress} /></div>
    </div>
    <div className="intro-bottom"><span className="font-mono text-xs text-faint">SION / {String(stage + 1).padStart(2, '0')}</span><Button ref={skip} variant="ghost" onClick={() => setPhase('leaving')}>Skip to site <ArrowRight className="size-4" /></Button></div>
  </div>;
}