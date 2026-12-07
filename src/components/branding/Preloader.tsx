import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { INTRO_DURATION_MS, INTRO_EXIT_MS } from "@/components/experience/motion";
import { profile } from "@/data/portfolio";
import { BrandMark } from "./BrandMark";

const DIAL_TICKS = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2 - Math.PI / 2;
  const major = i % 9 === 0;
  const mid = i % 3 === 0;
  const rOuter = 94;
  const rInner = major ? 83 : mid ? 88 : 91;
  return {
    i,
    major,
    mid,
    x1: (100 + Math.cos(angle) * rInner).toFixed(2),
    y1: (100 + Math.sin(angle) * rInner).toFixed(2),
    x2: (100 + Math.cos(angle) * rOuter).toFixed(2),
    y2: (100 + Math.sin(angle) * rOuter).toFixed(2),
  };
});

/**
 * Fast 1.0s architectural preloader (non-blocking) featuring an ultra-thin
 * brushed champagne-gold hairline counter (00 -> 100), monogram crest reveal,
 * and smooth upward slide-up curtain exit chaining into the Hero typography reveal.
 */
export function Preloader({
  onComplete,
  onRevealStart,
}: {
  onComplete?: () => void;
  onRevealStart?: () => void;
}) {
  const [phase, setPhase] = useState<"loading" | "leaving" | "done">("loading");
  const skip = useRef<HTMLButtonElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const complete = useRef(onComplete);
  const revealStart = useRef(onRevealStart);
  const notified = useRef(false);
  const exiting = useRef(false);

  useEffect(() => {
    complete.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    revealStart.current = onRevealStart;
  }, [onRevealStart]);

  const triggerExit = () => {
    if (exiting.current) return;
    exiting.current = true;
    if (counterRef.current) counterRef.current.textContent = "100";
    if (progressRef.current) progressRef.current.style.transform = "scaleX(1)";
    revealStart.current?.();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(reduced ? "done" : "leaving");
  };

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (window.location.hash && window.location.hash !== "#home") {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") triggerExit();
    };
    document.addEventListener("keydown", onKeyDown);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (counterRef.current) counterRef.current.textContent = "100";
      if (progressRef.current) progressRef.current.style.transform = "scaleX(1)";
    }

    // Smooth 00 -> 100 counter updated directly on DOM in rAF (zero React re-renders)
    let rafId = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      if (exiting.current) return;
      const linear = Math.min(1, Math.max(0, (now - startedAt) / INTRO_DURATION_MS));
      // Architectural ease-out-quart feel for tactile horological counter deceleration
      const eased = 1 - Math.pow(1 - linear, 2.4);
      const count = Math.min(100, Math.round(eased * 100));
      if (counterRef.current) {
        counterRef.current.textContent = String(count).padStart(2, "0");
      }
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${eased})`;
      }
      if (linear < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    const end = setTimeout(triggerExit, INTRO_DURATION_MS);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", onKeyDown);
      clearTimeout(end);
    };
  }, []);

  useEffect(() => {
    if (phase !== "leaving") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const end = setTimeout(() => setPhase("done"), reduced ? 0 : INTRO_EXIT_MS);
    return () => clearTimeout(end);
  }, [phase]);

  useEffect(() => {
    if (phase !== "done" || notified.current) return;
    notified.current = true;
    const snapTop = () => {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    };
    snapTop();
    complete.current?.();
    const frame = requestAnimationFrame(() => {
      snapTop();
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      className={`portfolio-preloader ${phase === "leaving" ? "is-leaving" : ""}`}
      role="status"
      aria-label="Loading Sion Thomas Samuel's portfolio"
    >
      {/* Subtle Obsidian Ambient Halo & Architectural Corner Crosshairs */}
      <div className="preloader-aura" aria-hidden="true" />
      <div className="preloader-vignette" aria-hidden="true" />
      <span className="preloader-crosshair preloader-crosshair-tl" aria-hidden="true">+</span>
      <span className="preloader-crosshair preloader-crosshair-tr" aria-hidden="true">+</span>
      <span className="preloader-crosshair preloader-crosshair-bl" aria-hidden="true">+</span>
      <span className="preloader-crosshair preloader-crosshair-br" aria-hidden="true">+</span>

      {/* Quiet Editorial Top Bar */}
      <div className="preloader-top" aria-hidden="true">
        <span>{profile.city}</span>
        <span>Edition · 01–08</span>
      </div>

      {/* Centerpiece — Minimal Haute-Horlogerie Monogram Crest & Hairline Counter */}
      <div className="preloader-content">
        <div className="preloader-crest" aria-hidden="true">
          <svg className="preloader-dial" viewBox="0 0 200 200" fill="none">
            <circle cx="100" cy="100" r="94" stroke="rgba(226, 192, 125, 0.16)" strokeWidth="0.75" />
            {DIAL_TICKS.map((t) => (
              <line
                key={t.i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.major ? "#E2C07D" : t.mid ? "rgba(226, 192, 125, 0.45)" : "rgba(250, 250, 250, 0.18)"}
                strokeWidth={t.major ? 1.4 : 0.8}
              />
            ))}
          </svg>
          <div className="preloader-medallion">
            <BrandMark decorative className="preloader-brand-svg" />
          </div>
        </div>

        <p className="preloader-title">{profile.name}</p>

        {/* Ultra-Thin Champagne-Gold Hairline Progress + 00 -> 100 Counter */}
        <div className="preloader-meter" aria-hidden="true">
          <div className="preloader-track">
            <span ref={progressRef} />
          </div>
          <div className="mt-3 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
            <span>Calibrating</span>
            <span className="font-serif text-2xl font-semibold leading-none tabular-nums tracking-[-0.02em] text-primary">
              <span ref={counterRef}>00</span>
              <span className="ml-0.5 font-mono text-[10px] tracking-[0.18em] text-primary/70">%</span>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Bar with Non-Blocking Skip Action */}
      <div className="preloader-bottom">
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-faint" aria-hidden="true">
          Obsidian · Champagne
        </span>
        <button
          ref={skip}
          type="button"
          onClick={triggerExit}
          className="preloader-skip group inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-full px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground transition-all duration-300"
        >
          <span>Skip to site</span>
          <ArrowRight className="size-3 text-primary transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}