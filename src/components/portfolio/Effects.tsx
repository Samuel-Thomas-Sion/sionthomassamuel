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
    let springFrame = 0;
    let lastSpringTime = 0;
    let lastSpatial: HTMLElement | null = null;
    let lastTiltCard: HTMLElement | null = null;
    let lastMagnetic: HTMLElement | null = null;

    type TiltSpring = {
      rx: number;
      ry: number;
      vx: number;
      vy: number;
      targetRx: number;
      targetRy: number;
      sx: number;
      sy: number;
      targetSx: number;
      targetSy: number;
      sheen: number;
      targetSheen: number;
      active: boolean;
    };

    const springs = new Map<HTMLElement, TiltSpring>();
    const STIFFNESS = 175;
    const DAMPING = 21;

    const clearTiltProps = (el: HTMLElement) => {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
      el.style.removeProperty("--sx");
      el.style.removeProperty("--sy");
      el.style.removeProperty("--sheen");
    };

    const tickSprings = (now: number) => {
      const dt = lastSpringTime > 0 ? Math.min((now - lastSpringTime) / 1000, 0.05) : 0.016;
      lastSpringTime = now;
      const blend = 1 - Math.exp(-11 * dt);

      springs.forEach((s, el) => {
        if (!el.isConnected) {
          springs.delete(el);
          return;
        }
        const ax = (s.targetRx - s.rx) * STIFFNESS - s.vx * DAMPING;
        const ay = (s.targetRy - s.ry) * STIFFNESS - s.vy * DAMPING;
        s.vx += ax * dt;
        s.vy += ay * dt;
        s.rx += s.vx * dt;
        s.ry += s.vy * dt;
        s.sx += (s.targetSx - s.sx) * blend;
        s.sy += (s.targetSy - s.sy) * blend;
        s.sheen += (s.targetSheen - s.sheen) * blend;

        el.style.setProperty("--rx", `${s.rx.toFixed(3)}deg`);
        el.style.setProperty("--ry", `${s.ry.toFixed(3)}deg`);
        el.style.setProperty("--sx", `${s.sx.toFixed(2)}%`);
        el.style.setProperty("--sy", `${s.sy.toFixed(2)}%`);
        el.style.setProperty("--sheen", s.sheen.toFixed(3));

        const settled =
          !s.active &&
          Math.abs(s.rx) < 0.015 &&
          Math.abs(s.ry) < 0.015 &&
          Math.abs(s.vx) < 0.015 &&
          Math.abs(s.vy) < 0.015 &&
          s.sheen < 0.005;

        if (settled) {
          clearTiltProps(el);
          springs.delete(el);
        }
      });

      if (springs.size > 0 && !document.hidden) {
        springFrame = requestAnimationFrame(tickSprings);
      } else {
        springFrame = 0;
        lastSpringTime = 0;
      }
    };

    const ensureSpringLoop = () => {
      if (!springFrame && springs.size > 0 && !document.hidden) {
        lastSpringTime = performance.now();
        springFrame = requestAnimationFrame(tickSprings);
      }
    };

    const releaseAllTilts = () => {
      springs.forEach((s) => {
        s.targetRx = 0;
        s.targetRy = 0;
        s.targetSheen = 0;
        s.active = false;
      });
      lastTiltCard = null;
      ensureSpringLoop();
    };

    const animatedNodes = document.querySelectorAll<HTMLElement>('.grade-explorer, .milestone-flow');
    const visibility = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(entries => entries.forEach(entry => {
        (entry.target as HTMLElement).dataset['visible'] = String(entry.isIntersecting);
      }))
      : null;
    animatedNodes.forEach(node => visibility?.observe(node));
    const hidden = () => {
      document.documentElement.dataset['tabHidden'] = String(document.hidden);
      if (document.hidden) {
        cancelAnimationFrame(springFrame);
        springFrame = 0;
        lastSpringTime = 0;
        springs.forEach((_, el) => clearTiltProps(el));
        springs.clear();
        lastTiltCard = null;
      }
    };
    hidden();
    document.addEventListener('visibilitychange', hidden);

    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const updateScrollMetrics = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const scrollObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollMetrics) : null;
    scrollObserver?.observe(document.documentElement);
    window.addEventListener("resize", updateScrollMetrics, { passive: true });

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const p = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll)) : 0;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        setShowTop(window.scrollY > 800);
      });
    };

    const drawPointer = (e: PointerEvent) => {
      if (glow.current && fine && !reduce) {
        glow.current.style.opacity = "1";
        glow.current.style.transform = `translate3d(${e.clientX - 340}px, ${e.clientY - 340}px, 0)`;
      }
      const t = e.target as HTMLElement | null;
      const card = t?.closest<HTMLElement>(".glass-card, .lift, .showcase-panel, .chess-board-shell");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      if (reduce) return;

      // Damped spring 3D perspective tilt + specular golden light sheen
      const tiltCard = fine ? t?.closest<HTMLElement>(".tilt-specular") ?? null : null;
      if (lastTiltCard && lastTiltCard !== tiltCard) {
        const prev = springs.get(lastTiltCard);
        if (prev) {
          prev.targetRx = 0;
          prev.targetRy = 0;
          prev.targetSheen = 0;
          prev.active = false;
        }
      }
      lastTiltCard = tiltCard;
      if (tiltCard && fine) {
        const r = tiltCard.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
          const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
          const maxTilt = Number(tiltCard.dataset['tiltMax'] ?? 5);
          const targetRx = (0.5 - ny) * (maxTilt * 2);
          const targetRy = (nx - 0.5) * (maxTilt * 2);
          const existing = springs.get(tiltCard);
          if (existing) {
            existing.targetRx = targetRx;
            existing.targetRy = targetRy;
            existing.targetSx = nx * 100;
            existing.targetSy = ny * 100;
            existing.targetSheen = 1;
            existing.active = true;
          } else {
            springs.set(tiltCard, {
              rx: 0,
              ry: 0,
              vx: 0,
              vy: 0,
              targetRx,
              targetRy,
              sx: nx * 100,
              sy: ny * 100,
              targetSx: nx * 100,
              targetSy: ny * 100,
              sheen: 0,
              targetSheen: 1,
              active: true,
            });
          }
          ensureSpringLoop();
        }
      } else if (springs.size > 0) {
        ensureSpringLoop();
      }

      const spatial = t?.closest<HTMLElement>('.spatial-card');
      if (lastSpatial && lastSpatial !== spatial) { lastSpatial.style.removeProperty('--rx'); lastSpatial.style.removeProperty('--ry'); }
      lastSpatial = spatial ?? null;
      if (spatial && fine && !spatial.classList.contains('tilt-specular')) {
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
        mag.style.transform = `translate3d(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px, 0)`;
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
    document.addEventListener("pointerleave", releaseAllTilts);
    window.addEventListener("blur", releaseAllTilts);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(springFrame);
      visibility?.disconnect();
      scrollObserver?.disconnect();
      window.removeEventListener("resize", updateScrollMetrics);
      document.removeEventListener('visibilitychange', hidden);
      document.removeEventListener("pointerleave", releaseAllTilts);
      window.removeEventListener("blur", releaseAllTilts);
      delete document.documentElement.dataset['tabHidden'];
      springs.forEach((_, el) => clearTiltProps(el));
      springs.clear();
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
      <div ref={bar} className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left scale-x-0 bg-linear-to-r from-primary/50 via-primary to-[#F6E6C4]" aria-hidden />
      <div ref={glow} className="cursor-glow pointer-events-none fixed left-0 top-0 z-[1] hidden size-[680px] rounded-full opacity-0 lg:block" aria-hidden />
      <a
        href="#home"
        aria-label="Back to top"
        className={`glass-card ripple fixed bottom-6 right-6 z-40 grid size-12 place-items-center rounded-full text-primary shadow-lg transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_0_24px_rgba(226,192,125,0.32)] ${showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}
      >
        <ArrowUp className="size-5" />
      </a>
    </>
  );
}
