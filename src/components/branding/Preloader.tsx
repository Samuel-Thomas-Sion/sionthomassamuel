import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { INTRO_DURATION_MS, INTRO_EXIT_MS } from '@/components/experience/motion';
import { profile } from '@/data/portfolio';
import { BrandMark } from './BrandMark';

const ACTS = ['Build', 'Compete', 'Lead'] as const;
const LIGHTNING_DURATION_MS = 1050;

// Sculpted high-voltage jagged lightning paths (viewBox 0 0 1440 900)
const BOLT_MAIN =
  'M 756 -10 L 722 92 L 774 166 L 704 274 L 748 342 L 682 456 L 732 528 L 656 668 L 702 746 L 642 910';
const BOLT_MAIN_BRANCH_L =
  'M 704 274 L 618 332 L 574 398 L 492 468';
const BOLT_MAIN_BRANCH_R =
  'M 748 342 L 844 404 L 892 478 L 976 544';
const BOLT_FORK_A =
  'M 1068 -10 L 994 114 L 1032 182 L 908 296 L 836 376 L 724 446 L 614 532 L 542 634 L 418 742 L 328 910';
const BOLT_FORK_A_SUB =
  'M 908 296 L 986 354 L 1062 436';
const BOLT_FORK_B =
  'M 326 -10 L 408 128 L 382 194 L 512 308 L 598 378 L 720 448 L 834 568 L 928 692 L 1018 910';
const BOLT_FORK_B_SUB =
  'M 512 308 L 424 374 L 336 458';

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
export function Preloader({ onComplete, onRevealStart }: { onComplete?: () => void; onRevealStart?: () => void }) {
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'done'>('loading');
  const [strikeActive, setStrikeActive] = useState(false);
  const [stage, setStage] = useState(0);
  const skip = useRef<HTMLButtonElement>(null);
  const complete = useRef(onComplete);
  const revealStart = useRef(onRevealStart);
  const notified = useRef(false);
  const originalOverflow = useRef('');
  const progress = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    revealStart.current = onRevealStart;
  }, [onRevealStart]);

  const triggerExit = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
      setStrikeActive(true);
    }
    revealStart.current?.();
    setPhase('leaving');
  };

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
      if (event.key === 'Escape') triggerExit();
    };
    document.addEventListener('keydown', key);

    // The CSS sequence can start before hydration; do not restart its clock.
    const animationTime = progress.current?.getAnimations?.()[0]?.currentTime;
    const elapsed = typeof animationTime === 'number' ? Math.max(0, animationTime) : 0;
    const first = setTimeout(() => setStage(1), Math.max(0, 2000 - elapsed));
    const second = setTimeout(() => setStage(2), Math.max(0, 4000 - elapsed));
    const end = setTimeout(triggerExit, Math.max(0, INTRO_DURATION_MS - elapsed));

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const end = setTimeout(() => setPhase('done'), reduced ? 0 : INTRO_EXIT_MS);
    return () => clearTimeout(end);
  }, [phase]);

  useEffect(() => {
    if (!strikeActive) return;
    const clear = setTimeout(() => setStrikeActive(false), LIGHTNING_DURATION_MS);
    return () => clearTimeout(clear);
  }, [strikeActive]);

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

  if (phase === 'done' && !strikeActive) return null;

  return (
    <>
      {phase !== 'done' && (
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
              onClick={triggerExit}
              className="preloader-skip group inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-5 font-mono text-[11px] tracking-[0.16em] text-foreground transition-all duration-300"
            >
              <span>Skip to site</span>
              <ArrowRight className="size-3.5 text-primary transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Golden Lightning Strike Transition Flash — erupts as loading completes into Page 01 */}
      {strikeActive && (
        <div className="lightning-transition" aria-hidden="true">
          <div className="lightning-flash-veil" />
          <div className="lightning-bloom" />
          <div className="lightning-shockwave" />
          <svg
            className="lightning-bolts"
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Primary Vertical Golden Lightning Strike */}
            <g className="lightning-bolt-main" strokeLinecap="round" strokeLinejoin="round">
              <path d={BOLT_MAIN} stroke="#D4AF37" strokeWidth="22" opacity="0.28" />
              <path d={BOLT_MAIN_BRANCH_L} stroke="#D4AF37" strokeWidth="14" opacity="0.24" />
              <path d={BOLT_MAIN_BRANCH_R} stroke="#D4AF37" strokeWidth="14" opacity="0.24" />
              <path d={BOLT_MAIN} stroke="#F3DFB3" strokeWidth="7" opacity="0.78" />
              <path d={BOLT_MAIN_BRANCH_L} stroke="#F3DFB3" strokeWidth="4.5" opacity="0.7" />
              <path d={BOLT_MAIN_BRANCH_R} stroke="#F3DFB3" strokeWidth="4.5" opacity="0.7" />
              <path d={BOLT_MAIN} stroke="#FFFDF5" strokeWidth="2.4" />
              <path d={BOLT_MAIN_BRANCH_L} stroke="#FFFDF5" strokeWidth="1.6" />
              <path d={BOLT_MAIN_BRANCH_R} stroke="#FFFDF5" strokeWidth="1.6" />
            </g>

            {/* Secondary Cross-Strike Lightning Arc */}
            <g className="lightning-bolt-fork-a" strokeLinecap="round" strokeLinejoin="round">
              <path d={BOLT_FORK_A} stroke="#D4AF37" strokeWidth="18" opacity="0.26" />
              <path d={BOLT_FORK_A_SUB} stroke="#D4AF37" strokeWidth="11" opacity="0.2" />
              <path d={BOLT_FORK_A} stroke="#E5C17B" strokeWidth="5.5" opacity="0.74" />
              <path d={BOLT_FORK_A_SUB} stroke="#E5C17B" strokeWidth="3.5" opacity="0.65" />
              <path d={BOLT_FORK_A} stroke="#FFFDF5" strokeWidth="1.9" />
              <path d={BOLT_FORK_A_SUB} stroke="#FFFDF5" strokeWidth="1.3" />
            </g>

            {/* Tertiary Crackle Lightning Arc */}
            <g className="lightning-bolt-fork-b" strokeLinecap="round" strokeLinejoin="round">
              <path d={BOLT_FORK_B} stroke="#D4AF37" strokeWidth="15" opacity="0.24" />
              <path d={BOLT_FORK_B_SUB} stroke="#D4AF37" strokeWidth="10" opacity="0.18" />
              <path d={BOLT_FORK_B} stroke="#F3DFB3" strokeWidth="4.8" opacity="0.7" />
              <path d={BOLT_FORK_B_SUB} stroke="#F3DFB3" strokeWidth="3" opacity="0.6" />
              <path d={BOLT_FORK_B} stroke="#FFFDF5" strokeWidth="1.6" />
              <path d={BOLT_FORK_B_SUB} stroke="#FFFDF5" strokeWidth="1.1" />
            </g>
          </svg>
        </div>
      )}
    </>
  );
}