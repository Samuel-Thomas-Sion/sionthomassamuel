import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { INTRO_DURATION_MS, INTRO_EXIT_MS } from '@/components/experience/motion';
import { profile } from '@/data/portfolio';
import { BrandMark } from './BrandMark';

const ACTS = ['Build', 'Compete', 'Lead'] as const;

const DIAL_TICKS = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2 - Math.PI / 2;
  const major = i % 12 === 0;
  const mid = i % 4 === 0;
  const rOuter = 114;
  const rInner = major ? 102 : mid ? 107 : 110;
  return {
    i,
    major,
    mid,
    x1: (120 + Math.cos(angle) * rInner).toFixed(2),
    y1: (120 + Math.sin(angle) * rInner).toFixed(2),
    x2: (120 + Math.cos(angle) * rOuter).toFixed(2),
    y2: (120 + Math.sin(angle) * rOuter).toFixed(2),
  };
});

/** A complete six-second luxury editorial intro sequence, independent of asset readiness. */
export function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');
  const [stage, setStage] = useState(0);
  const skip = useRef<HTMLButtonElement>(null);
  const complete = useRef(onComplete);
  const notified = useRef(false);
  const originalOverflow = useRef('');
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const original = document.body.style.overflow;
    originalOverflow.current = original;
    document.body.style.overflow = 'hidden';
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    if (window.location.hash && window.location.hash !== '#home') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    skip.current?.focus({ preventScroll: true });

    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPhase('leaving');
    };
    document.addEventListener('keydown', key);

    // The CSS sequence can start before hydration; do not restart its clock.
    const animationTime = progress.current?.getAnimations?.()[0]?.currentTime;
    const elapsed = typeof animationTime === 'number' ? Math.max(0, animationTime) : 0;
    const first = setTimeout(() => setStage(1), Math.max(0, 2000 - elapsed));
    const second = setTimeout(() => setStage(2), Math.max(0, 4000 - elapsed));
    const end = setTimeout(() => setPhase('leaving'), Math.max(0, INTRO_DURATION_MS - elapsed));

    return () => {
      document.body.style.overflow = original;
      document.removeEventListener('keydown', key);
      clearTimeout(first);
      clearTimeout(second);
      clearTimeout(end);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'leaving') return;
    const end = setTimeout(
      () => setPhase('done'),
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : INTRO_EXIT_MS,
    );
    return () => clearTimeout(end);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'done' || notified.current) return;
    notified.current = true;
    document.body.style.overflow = originalOverflow.current;
    const snapTop = () => {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    };
    snapTop();
    complete.current?.();
    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      snapTop();
      document.getElementById('home-h')?.focus({ preventScroll: true });
      frame2 = requestAnimationFrame(snapTop);
    });
    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
    };
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      className={`portfolio-preloader ${phase === 'leaving' ? 'is-leaving' : ''}`}
      role="status"
      aria-label="Loading Sion Thomas Samuel's portfolio"
    >
      {/* Velvet Obsidian Ambient Halo & Architectural Corner Hairlines */}
      <div className="preloader-aura" aria-hidden="true" />
      <div className="preloader-vignette" aria-hidden="true" />
      <div className="preloader-frame-corner preloader-frame-tl" aria-hidden="true" />
      <div className="preloader-frame-corner preloader-frame-tr" aria-hidden="true" />
      <div className="preloader-frame-corner preloader-frame-bl" aria-hidden="true" />
      <div className="preloader-frame-corner preloader-frame-br" aria-hidden="true" />

      {/* Quiet Editorial Top Bar */}
      <div className="preloader-top" aria-hidden="true">
        <span>{profile.city}</span>
        <span>Portfolio</span>
      </div>

      {/* Centerpiece — Haute-Horlogerie Brand Crest & Editorial Lockup */}
      <div className="preloader-content">
        <div className="preloader-crest" aria-hidden="true">
          {/* Rotating Precision Champagne Dial */}
          <svg className="preloader-dial" viewBox="0 0 240 240" fill="none">
            <circle cx="120" cy="120" r="114" stroke="rgba(229, 193, 123, 0.16)" strokeWidth="0.75" />
            <circle
              cx="120"
              cy="120"
              r="92"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="0.75"
              strokeDasharray="2 6"
            />
            {DIAL_TICKS.map((t) => (
              <line
                key={t.i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.major ? '#E5C17B' : t.mid ? 'rgba(229, 193, 123, 0.5)' : 'rgba(248, 248, 250, 0.2)'}
                strokeWidth={t.major ? 1.5 : 0.9}
              />
            ))}
          </svg>

          {/* Counter-Rotating Champagne Arc Ring */}
          <div className="preloader-orbit-ring" />

          {/* Sculpted Obsidian Medallion Holding the Official BrandMark */}
          <div className="preloader-medallion">
            <div className="preloader-glint" />
            <BrandMark decorative className="preloader-brand-svg" />
          </div>
        </div>

        {/* Display Editorial Wordmark */}
        <p className="preloader-title">{profile.name}</p>

        {/* Three-Act Chapter Progression */}
        <div className="preloader-acts" aria-hidden="true">
          {ACTS.map((label, idx) => (
            <span key={label} className={`preloader-act ${idx === stage ? 'is-active' : idx < stage ? 'is-past' : ''}`}>
              {idx > 0 && <i className="preloader-act-sep">·</i>}
              <span>{label}</span>
            </span>
          ))}
        </div>

        {/* Precision Champagne Progress Hairline */}
        <div className="preloader-track" aria-hidden="true">
          <span ref={progress} />
        </div>
      </div>

      {/* Bottom Editorial Bar with Tactile Skip Action */}
      <div className="preloader-bottom">
        <span className="font-mono text-[11px] tabular-nums tracking-[0.22em] text-muted-foreground" aria-hidden="true">
          <span className="text-primary">0{stage + 1}</span> / 03
        </span>
        <button
          ref={skip}
          type="button"
          onClick={() => setPhase('leaving')}
          className="preloader-skip group inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-5 font-mono text-[11px] tracking-[0.16em] text-foreground transition-all duration-300"
        >
          <span>Skip to site</span>
          <ArrowRight className="size-3.5 text-primary transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}