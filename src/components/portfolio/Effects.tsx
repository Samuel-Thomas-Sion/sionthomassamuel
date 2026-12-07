import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { usePortfolioMotion } from "@/components/experience/MotionProvider";

/**
 * Global pointer, custom magnetic cursor, card spotlight/tilt, click ripple,
 * and 1.5px brushed champagne-gold scroll progress hairline — zero per-frame React re-renders.
 */
export function Effects() {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const [showTop, setShowTop] = useState(false);
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => {
    const reduce = paused || reduced;
    const fine =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(pointer: fine)").matches;

    let raf = 0;
    let pointerFrame = 0;
    let springFrame = 0;
    let cursorFrame = 0;
    let lastSpringTime = 0;
    let lastTiltCard: HTMLElement | null = null;
    let lastMagnetic: HTMLElement | null = null;

    // Hardware-accelerated custom magnetic cursor state (mutated directly in rAF)
    const cursor = {
      tx: -100,
      ty: -100,
      rx: -100,
      ry: -100,
      visible: false,
      label: "",
      pressed: false,
    };

    const resolveCursorLabel = (target: HTMLElement | null): string => {
      if (!target) return "";
      const explicit = target.closest<HTMLElement>("[data-cursor]");
      if (explicit?.dataset["cursor"]) return explicit.dataset["cursor"];
      const extLink = target.closest<HTMLAnchorElement>('a[target="_blank"]');
      if (extLink) return "OPEN";
      return "";
    };

    const syncCursorDOM = () => {
      const dot = cursorDotRef.current;
      const ring = cursorRingRef.current;
      const labelEl = cursorLabelRef.current;
      if (!dot || !ring || !labelEl) return;

      const scale = cursor.pressed ? 0.88 : 1;
      dot.style.transform = `translate3d(${cursor.tx}px, ${cursor.ty}px, 0) scale(${cursor.label ? 0 : scale})`;
      dot.style.opacity = cursor.visible ? "1" : "0";

      ring.style.transform = `translate3d(${cursor.rx}px, ${cursor.ry}px, 0) scale(${scale})`;
      ring.style.opacity = cursor.visible ? "1" : "0";
      ring.dataset["mode"] = cursor.label ? "pill" : "ring";
      if (labelEl.textContent !== cursor.label) {
        labelEl.textContent = cursor.label;
      }
    };

    const tickCursor = () => {
      cursorFrame = 0;
      if (reduce || !fine || document.hidden || !cursor.visible) return;

      const dx = cursor.tx - cursor.rx;
      const dy = cursor.ty - cursor.ry;
      cursor.rx += dx * 0.18;
      cursor.ry += dy * 0.18;

      syncCursorDOM();

      if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        cursorFrame = requestAnimationFrame(tickCursor);
      }
    };

    const ensureCursorLoop = () => {
      if (!cursorFrame && !reduce && fine && !document.hidden && cursor.visible) {
        cursorFrame = requestAnimationFrame(tickCursor);
      }
    };

    const hideCursor = () => {
      cursor.visible = false;
      cursor.label = "";
      cursor.pressed = false;
      syncCursorDOM();
      cancelAnimationFrame(cursorFrame);
      cursorFrame = 0;
    };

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
      delete el.dataset["tilting"];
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

        el.dataset["tilting"] = "true";
        el.style.setProperty("--rx", `${s.rx.toFixed(3)}deg`);
        el.style.setProperty("--ry", `${s.ry.toFixed(3)}deg`);
        el.style.setProperty("--sx", `${s.sx.toFixed(2)}%`);
        el.style.setProperty("--sy", `${s.sy.toFixed(2)}%`);
        el.style.setProperty("--sheen", s.sheen.toFixed(3));

        const settled =
          !s.active &&
          Math.abs(s.rx) < 0.02 &&
          Math.abs(s.ry) < 0.02 &&
          Math.abs(s.vx) < 0.02 &&
          Math.abs(s.vy) < 0.02 &&
          s.sheen < 0.01;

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
      if (lastMagnetic) {
        lastMagnetic.style.transform = "";
        lastMagnetic = null;
      }
      hideCursor();
      ensureSpringLoop();
    };

    const animatedNodes = document.querySelectorAll<HTMLElement>(".grade-explorer, .milestone-flow");
    const visibility =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) =>
            entries.forEach((entry) => {
              (entry.target as HTMLElement).dataset["visible"] = String(entry.isIntersecting);
            }),
          )
        : null;
    animatedNodes.forEach((node) => visibility?.observe(node));

    const hidden = () => {
      document.documentElement.dataset["tabHidden"] = String(document.hidden);
      if (document.hidden) {
        cancelAnimationFrame(springFrame);
        cancelAnimationFrame(cursorFrame);
        springFrame = 0;
        cursorFrame = 0;
        lastSpringTime = 0;
        springs.forEach((_, el) => clearTiltProps(el));
        springs.clear();
        lastTiltCard = null;
      }
    };
    hidden();
    document.addEventListener("visibilitychange", hidden);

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
      if (e.pointerType !== "mouse") {
        hideCursor();
        return;
      }

      const t = e.target as HTMLElement | null;
      const card =
        t?.closest<HTMLElement>(".glass-card, .bento-spotlight, .lift, .showcase-panel, .chess-board-shell, .monolith-wall") ?? null;
      const tiltCard = !reduce && fine ? (t?.closest<HTMLElement>(".tilt-specular") ?? null) : null;
      const mag = !reduce && fine ? (t?.closest<HTMLElement>(".magnetic") ?? null) : null;

      // Batch all DOM layout reads first to prevent forced synchronous reflows
      const cardRect = card ? card.getBoundingClientRect() : null;
      const tiltRect = tiltCard ? (tiltCard === card ? cardRect : tiltCard.getBoundingClientRect()) : null;
      const magRect = mag ? mag.getBoundingClientRect() : null;

      // Custom magnetic cursor update (desktop fine pointer only)
      if (!reduce && fine) {
        if (!cursor.visible) {
          cursor.rx = e.clientX;
          cursor.ry = e.clientY;
          cursor.visible = true;
        }
        cursor.tx = e.clientX;
        cursor.ty = e.clientY;
        cursor.label = resolveCursorLabel(t);
        syncCursorDOM();
        ensureCursorLoop();
      }

      // Now perform all DOM style writes in a single write phase
      if (glow.current && fine && !reduce) {
        glow.current.style.opacity = "1";
        glow.current.style.transform = `translate3d(${e.clientX - 340}px, ${e.clientY - 340}px, 0)`;
      }
      if (card && cardRect) {
        card.style.setProperty("--mx", `${e.clientX - cardRect.left}px`);
        card.style.setProperty("--my", `${e.clientY - cardRect.top}px`);
      }
      if (reduce) return;

      // Damped spring 3D perspective tilt + specular golden light sheen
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
      if (tiltCard && tiltRect && fine && tiltRect.width > 0 && tiltRect.height > 0) {
        const nx = Math.max(0, Math.min(1, (e.clientX - tiltRect.left) / tiltRect.width));
        const ny = Math.max(0, Math.min(1, (e.clientY - tiltRect.top) / tiltRect.height));
        const maxTilt = Number(tiltCard.dataset["tiltMax"] ?? 5);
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
      } else if (springs.size > 0) {
        ensureSpringLoop();
      }

      if (lastMagnetic && lastMagnetic !== mag) lastMagnetic.style.transform = "";
      lastMagnetic = mag;
      if (mag && magRect) {
        const pullX = (e.clientX - magRect.left - magRect.width / 2) * 0.22;
        const pullY = (e.clientY - magRect.top - magRect.height / 2) * 0.3;
        mag.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
      }
    };

    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => drawPointer(event));
    };

    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      if (e.pointerType === "mouse" && fine && cursor.visible) {
        cursor.pressed = true;
        syncCursorDOM();
      }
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

    const onUp = () => {
      if (!cursor.pressed) return;
      cursor.pressed = false;
      syncCursorDOM();
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", releaseAllTilts, { passive: true });
    window.addEventListener("blur", releaseAllTilts);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(springFrame);
      cancelAnimationFrame(cursorFrame);
      visibility?.disconnect();
      scrollObserver?.disconnect();
      window.removeEventListener("resize", updateScrollMetrics);
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("pointerleave", releaseAllTilts);
      window.removeEventListener("blur", releaseAllTilts);
      delete document.documentElement.dataset["tabHidden"];
      springs.forEach((_, el) => clearTiltProps(el));
      springs.clear();
      if (lastMagnetic) lastMagnetic.style.transform = "";
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [paused, reduced]);

  return (
    <>
      {/* 1.5px Brushed Champagne-Gold Scroll Progress Hairline */}
      <div
        ref={bar}
        className="scroll-hairline fixed inset-x-0 top-0 z-[70] h-[1.5px] origin-left scale-x-0"
        aria-hidden="true"
      />

      {/* Ambient Desktop Cursor Halo */}
      <div
        ref={glow}
        className="cursor-glow pointer-events-none fixed left-0 top-0 z-[1] hidden size-[680px] rounded-full opacity-0 lg:block"
        aria-hidden="true"
      />

      {/* Custom Hardware-Accelerated Magnetic Cursor Follower (Desktop Fine Pointer Only) */}
      <div ref={cursorRingRef} className="magnetic-cursor-ring" data-mode="ring" aria-hidden="true">
        <span ref={cursorLabelRef} className="magnetic-cursor-label" />
      </div>
      <div ref={cursorDotRef} className="magnetic-cursor-dot" aria-hidden="true" />

      {/* Back to Top Floating Button */}
      <a
        href="#home"
        aria-label="Back to top"
        data-cursor="EXPLORE"
        className={`glass-card ripple magnetic fixed bottom-6 right-6 z-40 grid size-12 place-items-center rounded-full text-primary shadow-lg transition-all duration-500 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_0_24px_rgba(226,192,125,0.32)] ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <ArrowUp className="size-5" />
      </a>
    </>
  );
}
