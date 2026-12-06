import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { usePortfolioMotion } from '@/components/experience/MotionProvider';

/** Global pointer, click and scroll effects, attached once via event delegation. */
export function Effects() {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => {
    const reduce = paused || reduced;
    const fine = window.matchMedia("(pointer: fine)").matches;
    let raf = 0;
    let pointerFrame = 0;
    let lastSpatial: HTMLElement | null = null;
    let lastMagnetic: HTMLElement | null = null;
    const animatedNodes = document.querySelectorAll<HTMLElement>('.grade-explorer, .milestone-flow');
    const visibility = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => entries.forEach(entry => {
        (entry.target as HTMLElement).dataset['visible'] = String(entry.isIntersecting);
      }))
      : null;
    animatedNodes.forEach(node => visibility?.observe(node));
    const hidden = () => document.documentElement.dataset['tabHidden'] = String(document.hidden);
    hidden();
    document.addEventListener('visibilitychange', hidden);

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const p = h > 0 ? window.scrollY / h : 0;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        setShowTop(window.scrollY > 800);
      });
    };

    const drawPointer = (e: PointerEvent) => {
      if (glow.current && fine && !reduce) glow.current.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
      const t = e.target as HTMLElement | null;
      const card = t?.closest<HTMLElement>(".lift");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      if (reduce) return;
      const spatial = t?.closest<HTMLElement>('.spatial-card');
      if (lastSpatial && lastSpatial !== spatial) { lastSpatial.style.removeProperty('--rx'); lastSpatial.style.removeProperty('--ry'); }
      lastSpatial = spatial ?? null;
      if (spatial && fine) {
        const r = spatial.getBoundingClientRect();
        spatial.style.setProperty('--rx', `${-(e.clientY - r.top - r.height / 2) / r.height * 7}deg`);
        spatial.style.setProperty('--ry', `${(e.clientX - r.left - r.width / 2) / r.width * 9}deg`);
        spatial.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spatial.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
      const mag = t?.closest<HTMLElement>(".magnetic");
      if (lastMagnetic && lastMagnetic !== mag) lastMagnetic.style.transform = '';
      lastMagnetic = mag ?? null;
      if (mag) {
        const r = mag.getBoundingClientRect();
        mag.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      }
      const tilt = document.querySelector<HTMLElement>("[data-tilt]");
      if (tilt && fine) {
        const r = tilt.getBoundingClientRect();
        if (e.clientY < r.bottom + 200) {
          const x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
          const y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
          tilt.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
        }
      }
    };
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => drawPointer(event));
    };

    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".ripple");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple-dot";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      el.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pointerFrame);
      visibility?.disconnect();
      document.removeEventListener('visibilitychange', hidden);
      delete document.documentElement.dataset['tabHidden'];
      lastSpatial?.style.removeProperty('--rx');
      lastSpatial?.style.removeProperty('--ry');
      if (lastMagnetic) lastMagnetic.style.transform = '';
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [paused, reduced]);

  return (
    <>
      <div ref={bar} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left scale-x-0 bg-linear-to-r from-green via-cyan to-purple" aria-hidden />
      <div ref={glow} className="cursor-glow pointer-events-none fixed left-0 top-0 z-0 hidden size-[400px] rounded-full lg:block" aria-hidden />
      <a
        href="#home"
        aria-label="Back to top"
        className={`ripple fixed bottom-6 right-6 z-40 grid size-12 place-items-center rounded-full border border-border bg-surface/90 text-primary shadow-lg backdrop-blur-md transition-all duration-500 hover:-translate-y-1 hover:border-primary hover:shadow-[0_0_24px_color-mix(in_oklab,var(--green)_40%,transparent)] ${showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
      >
        <ArrowUp className="size-5" />
      </a>
    </>
  );
}
