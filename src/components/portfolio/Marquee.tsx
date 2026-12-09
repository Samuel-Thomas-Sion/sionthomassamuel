import { memo, useEffect, useRef } from "react";
import { registerRafTask } from "@/lib/rafTicker";

const words = ["Technology", "♞", "Strategy", "♛", "Leadership", "♜", "Olympiads", "♝", "Community", "♟"];
const trackItems = [...words, ...words, ...words, ...words];

export const Marquee = memo(function Marquee() {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Subtle scroll-velocity kinetic skew on the unified rAF ticker (GPU transform only, gated when off-screen)
  useEffect(() => {
    const el = wrapRef.current;
    const container = containerRef.current;
    if (!el || !container || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let lastY = window.scrollY;
    let skew = 0;
    let inView = true;

    const task = registerRafTask(
      (dt) => {
        // Frame-rate-independent decay matching 0.84 per 60fps frame
        const decayFactor = Math.pow(0.84, dt * 60);
        skew *= decayFactor;
        if (Math.abs(skew) > 0.08) {
          el.style.transform = `skewX(${skew.toFixed(2)}deg)`;
        } else {
          skew = 0;
          el.style.transform = "";
          task.sleep();
        }
      },
      { priority: 16, startActive: false },
    );

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inView = Boolean(entry?.isIntersecting);
              if (!inView) {
                if (skew !== 0) {
                  skew = 0;
                  el.style.transform = "";
                }
                task.sleep();
              } else {
                lastY = window.scrollY;
              }
            },
            { rootMargin: "160px 0px" },
          )
        : null;
    io?.observe(container);

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (!inView) return;
      skew = Math.max(-7, Math.min(7, skew + delta * 0.055));
      el.style.transform = `skewX(${skew.toFixed(2)}deg)`;
      task.wake();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io?.disconnect();
      task.dispose();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-cursor="EXPLORE"
      className="marquee group relative z-10 overflow-hidden border-y border-[#E2C07D]/[0.16] bg-[#0a0a0e]/92 py-[clamp(1.1rem,2.2vw,1.7rem)]"
      aria-hidden
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E2C07D]/45 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E2C07D]/25 to-transparent" />
      <div ref={wrapRef} className="will-change-transform">
        <div className="marquee-track flex w-max items-center gap-[clamp(2rem,4vw,3.5rem)] font-serif text-[clamp(1.5rem,3vw,2.75rem)] font-medium tracking-[-0.01em]">
          {trackItems.map((w, i) => (
            <span
              key={i}
              className={
                w.length === 1
                  ? "interactive-chip cursor-pointer select-none text-primary drop-shadow-[0_0_14px_rgba(226,192,125,0.55)] transition-transform duration-200 hover:-translate-y-1.5 hover:scale-125 hover:rotate-12 active:scale-95"
                  : i % 4 === 0
                    ? "interactive-chip cursor-pointer select-none italic text-stroke transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:text-primary active:scale-95"
                    : "interactive-chip cursor-pointer select-none text-foreground/92 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:text-primary active:scale-95"
              }
            >
              {w}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});
