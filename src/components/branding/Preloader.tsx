import { useEffect, useState } from 'react';
import { branding } from '@/data/branding';
import { BrandMark } from './BrandMark';

/** Initial hydration only: readiness, not a minimum timer, starts the exit. */
export function Preloader() {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');

  useEffect(() => {
    let disposed = false;
    let frame = 0;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const image = new Image();
    const ready = () => {
      if (disposed) return;
      disposed = true;
      clearTimeout(safetyTimer);
      frame = requestAnimationFrame(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setPhase('done');
          return;
        }
        setPhase('leaving');
        exitTimer = setTimeout(() => setPhase('done'), 300);
      });
    };
    // A stalled or failed logo must never prevent access to the hydrated portfolio.
    const safetyTimer = setTimeout(ready, 1200);
    image.onload = ready;
    image.onerror = ready;
    image.src = branding.logo.url;
    if (image.complete) ready();
    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
      clearTimeout(safetyTimer);
      clearTimeout(exitTimer);
      cancelAnimationFrame(frame);
    };
  }, []);

  if (phase === 'done') return null;
  return <div
    className={`portfolio-preloader ${phase === 'leaving' ? 'is-leaving' : ''}`}
    role="status"
    aria-label="Loading Sion Thomas Samuel's portfolio"
    onAnimationEnd={event => {
      if (event.target === event.currentTarget && event.animationName === 'preloader-exit') setPhase('done');
    }}
  >
    <div className="preloader-content">
      <BrandMark className="preloader-mark" decorative />
      <p className="preloader-name">{branding.name}</p>
      <p className="preloader-tagline">{branding.tagline}</p>
      <div className="preloader-track" aria-hidden="true"><span /></div>
    </div>
  </div>;
}