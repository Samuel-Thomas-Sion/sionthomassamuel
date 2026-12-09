import { useEffect, useRef, useState } from "react";
import { ArrowUp, Volume2, VolumeX } from "lucide-react";
import { usePortfolioMotion } from "@/components/experience/MotionProvider";
import { sound } from "@/lib/sound";

/** Every card surface across the site gets the kinetic tilt + spotlight wrapper. */
export const KINETIC_CARD_SELECTOR =
  ".tilt-specular, .glass-card:not(.fixed), .spatial-card, .lift, .bento-spotlight, .showcase-panel, .milestone-card, .tactile-surface, .kinetic-card";

/** Lazily injects the cursor-tracking champagne border + specular spotlight layer. */
function ensureKinetic(el: HTMLElement) {
  if (el.dataset["kinetic"]) return;
  el.dataset["kinetic"] = "true";
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const spot = document.createElement("span");
  spot.className = "kinetic-spot";
  spot.setAttribute("aria-hidden", "true");
  el.appendChild(spot);
}

/**
 * Global pointer, compositor-only custom magnetic cursor, cached-rect card spotlight/tilt,
 * click ripple, and 1.5px brushed champagne-gold scroll progress hairline — zero per-frame React re-renders.
 */
export function Effects() {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorPillRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => sound.subscribe(setSoundOn), []);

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
    let lastCursorTime = 0;
    let lastTiltCard: HTMLElement | null = null;
    let lastMoveTime = 0;
    let lastMagnetic: HTMLElement | null = null;
    let lastHoverTarget: HTMLElement | null = null;

    // Cache element rects between scrolls/resizes so mousemove never triggers repeated layout reads
    let rectCacheVersion = 0;
    let cachedCardEl: HTMLElement | null = null;
    let cachedCardRect: DOMRect | null = null;
    let cachedCardVersion = -1;
    let cachedMagEl: HTMLElement | null = null;
    let cachedMagRect: DOMRect | null = null;
    let cachedMagVersion = -1;

    const invalidateRects = () => {
      rectCacheVersion += 1;
    };

    const getCardRect = (el: HTMLElement): DOMRect => {
      if (el === cachedCardEl && cachedCardRect && cachedCardVersion === rectCacheVersion) {
        return cachedCardRect;
      }
      cachedCardEl = el;
      cachedCardRect = el.getBoundingClientRect();
      cachedCardVersion = rectCacheVersion;
      return cachedCardRect;
    };

    const getMagRect = (el: HTMLElement): DOMRect => {
      if (el === cachedMagEl && cachedMagRect && cachedMagVersion === rectCacheVersion) {
        return cachedMagRect;
      }
      cachedMagEl = el;
      cachedMagRect = el.getBoundingClientRect();
      cachedMagVersion = rectCacheVersion;
      return cachedMagRect;
    };

    // Hardware-accelerated custom magnetic cursor state (100% compositor-only transform/opacity)
    const cursor = {
      vx: 0,
      vy: 0,
      mx: 0,
      my: 0,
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
      if (target.closest(".chess-board-shell, .chess-board, [data-chess]")) return "PLAY";
      if (target.closest("[draggable='true'], .monogram-surface, .artifact-king, .artifact-medals, [data-drag]")) return "DRAG";
      if (target.closest('a[target="_blank"], a[href^="http"]')) return "OPEN";
      if (target.closest(`[role="tab"], ${KINETIC_CARD_SELECTOR}`)) return "VIEW";
      return "";
    };

    const syncCursorDOM = () => {
      const dot = cursorDotRef.current;
      const ring = cursorRingRef.current;
      const pill = cursorPillRef.current;
      const labelEl = cursorLabelRef.current;
      if (!dot || !ring || !pill || !labelEl) return;

      const scale = cursor.pressed ? 0.88 : 1;
      const hasLabel = cursor.label.length > 0;

      dot.style.transform = `translate3d(${cursor.tx}px, ${cursor.ty}px, 0) scale(${hasLabel ? 0 : scale})`;
      dot.style.opacity = cursor.visible ? "1" : "0";

      const speed = Math.min(1, Math.hypot(cursor.vx, cursor.vy) / 2600);
      const angle = Math.atan2(cursor.vy, cursor.vx);
      const stretch = hasLabel ? 0.65 : scale;
      ring.style.transform = `translate3d(${(cursor.rx + cursor.mx).toFixed(2)}px, ${(cursor.ry + cursor.my).toFixed(2)}px, 0) rotate(${angle.toFixed(3)}rad) scale(${(stretch * (1 + speed * 0.75)).toFixed(3)}, ${(stretch * (1 - speed * 0.35)).toFixed(3)})`;
      ring.style.opacity = cursor.visible && !hasLabel ? "1" : "0";

      pill.style.transform = `translate3d(${(cursor.rx + cursor.mx).toFixed(2)}px, ${(cursor.ry + cursor.my).toFixed(2)}px, 0) scale(${hasLabel ? scale : 0.82})`;
      pill.style.opacity = cursor.visible && hasLabel ? "1" : "0";

      if (hasLabel && labelEl.textContent !== cursor.label) {
        labelEl.textContent = cursor.label;
      }
    };

    const tickCursor = (now: number) => {
      cursorFrame = 0;
      if (reduce || !fine || document.hidden || !cursor.visible) return;

      const dt = lastCursorTime > 0 ? Math.min((now - lastCursorTime) / 1000, 0.05) : 0.016;
      lastCursorTime = now;

      // Frame-rate-independent tight exponential damping (identical crisp feel on 60Hz & 120Hz+)
      const alpha = 1 - Math.exp(-22 * dt);
      const dx = cursor.tx - cursor.rx;
      const dy = cursor.ty - cursor.ry;
      cursor.rx += dx * alpha;
      cursor.ry += dy * alpha;
      const decay = Math.exp(-9 * dt);
      cursor.vx *= decay;
      cursor.vy *= decay;

      // 8-node decaying golden ribbon: each node lerps toward its predecessor
      let px = cursor.tx;
      let py = cursor.ty;
      let trailMoving = false;
      for (let i = 0; i < trail.length; i += 1) {
        const node = trail[i];
        if (!node) continue;
        const k = 1 - Math.exp(-(34 - i * 3) * dt);
        node.x += (px - node.x) * k;
        node.y += (py - node.y) * k;
        if (Math.abs(px - node.x) > 0.3 || Math.abs(py - node.y) > 0.3) trailMoving = true;
        px = node.x;
        py = node.y;
      }
      drawTrail();

      syncCursorDOM();

      if (Math.abs(dx) > 0.12 || Math.abs(dy) > 0.12 || trailMoving || Math.hypot(cursor.vx, cursor.vy) > 20) {
        cursorFrame = requestAnimationFrame(tickCursor);
      } else {
        cursor.rx = cursor.tx;
        cursor.ry = cursor.ty;
        syncCursorDOM();
        lastCursorTime = 0;
      }
    };

    const trailCanvas = trailRef.current;
    const trailCtx = trailCanvas?.getContext("2d") ?? null;
    const trail = Array.from({ length: 8 }, () => ({ x: -100, y: -100 }));
    let trailDpr = 1;
    const sizeTrail = () => {
      if (!trailCanvas) return;
      trailDpr = Math.min(2, window.devicePixelRatio || 1);
      trailCanvas.width = Math.round(window.innerWidth * trailDpr);
      trailCanvas.height = Math.round(window.innerHeight * trailDpr);
    };
    sizeTrail();
    window.addEventListener("resize", sizeTrail, { passive: true });
    const drawTrail = () => {
      if (!trailCtx || !trailCanvas) return;
      trailCtx.setTransform(trailDpr, 0, 0, trailDpr, 0, 0);
      trailCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (!cursor.visible) return;
      trailCtx.lineCap = "round";
      let ax = cursor.tx;
      let ay = cursor.ty;
      for (let i = 0; i < trail.length; i += 1) {
        const node = trail[i];
        if (!node) continue;
        const f = 1 - i / trail.length;
        trailCtx.strokeStyle = `rgba(232, 200, 136, ${(0.34 * f).toFixed(3)})`;
        trailCtx.lineWidth = 3.2 * f + 0.4;
        trailCtx.beginPath();
        trailCtx.moveTo(ax, ay);
        trailCtx.lineTo(node.x, node.y);
        trailCtx.stroke();
        ax = node.x;
        ay = node.y;
      }
    };

    const ensureCursorLoop = () => {
      if (!cursorFrame && !reduce && fine && !document.hidden && cursor.visible) {
        lastCursorTime = performance.now();
        cursorFrame = requestAnimationFrame(tickCursor);
      }
    };

    const hideCursor = () => {
      cursor.visible = false;
      cursor.vx = 0;
      cursor.vy = 0;
      cursor.mx = 0;
      cursor.my = 0;
      trailCtx?.clearRect(0, 0, trailCanvas?.width ?? 0, trailCanvas?.height ?? 0);
      cursor.label = "";
      cursor.pressed = false;
      syncCursorDOM();
      cancelAnimationFrame(cursorFrame);
      cursorFrame = 0;
      lastCursorTime = 0;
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
    const STIFFNESS = 220;
    const DAMPING = 24;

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
      const blend = 1 - Math.exp(-15 * dt);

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
        lastCursorTime = 0;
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
      invalidateRects();
    };
    const scrollObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollMetrics) : null;
    scrollObserver?.observe(document.documentElement);
    window.addEventListener("resize", updateScrollMetrics, { passive: true });

    const onScroll = () => {
      invalidateRects();
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const p = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / cachedMaxScroll)) : 0;
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        setShowTop(window.scrollY > 800);
      });
    };

    let activeTouchedEl: HTMLElement | null = null;
    let touchReleaseTimer = 0;

    const releaseTouchHighlight = () => {
      if (touchReleaseTimer) {
        window.clearTimeout(touchReleaseTimer);
        touchReleaseTimer = 0;
      }
      if (activeTouchedEl) {
        delete activeTouchedEl.dataset["touched"];
        activeTouchedEl = null;
      }
    };

    const spawnTapBurst = (x: number, y: number) => {
      const ring = document.createElement("span");
      ring.className = "click-shockwave-ring";
      ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      document.body.appendChild(ring);
      const removeRing = () => {
        if (ring.isConnected) ring.remove();
      };
      ring.addEventListener("animationend", removeRing, { once: true });
      window.setTimeout(removeRing, 600);

      const burst = document.createElement("span");
      burst.className = "tap-spark-burst";
      burst.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      for (let i = 0; i < 6; i += 1) {
        const spark = document.createElement("i");
        const angle = (i / 6) * 360 + (i % 2 === 0 ? 12 : -10);
        spark.style.setProperty("--sa", `${angle}deg`);
        burst.appendChild(spark);
      }
      document.body.appendChild(burst);
      window.setTimeout(() => {
        if (burst.isConnected) burst.remove();
      }, 500);
    };

    const drawPointer = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      const card =
        t?.closest<HTMLElement>(
          ".glass-card, .bento-spotlight, .lift, .showcase-panel, .chess-board-shell, .monolith-wall, .tactile-surface",
        ) ?? null;

      if (e.pointerType !== "mouse") {
        hideCursor();
        if (card) {
          const cardRect = getCardRect(card);
          card.style.setProperty("--mx", `${(e.clientX - cardRect.left).toFixed(1)}px`);
          card.style.setProperty("--my", `${(e.clientY - cardRect.top).toFixed(1)}px`);
        }
        return;
      }

      const tiltCard = !reduce && fine ? (t?.closest<HTMLElement>(KINETIC_CARD_SELECTOR) ?? null) : null;
      if (tiltCard) ensureKinetic(tiltCard);
      const mag = !reduce && fine ? (t?.closest<HTMLElement>(".magnetic") ?? null) : null;

      // Read cached rects (refreshed only when element changes or page scrolls/resizes)
      const cardRect = card ? getCardRect(card) : null;
      const tiltRect = tiltCard ? (tiltCard === card ? cardRect : getCardRect(tiltCard)) : null;
      const magRect = mag ? getMagRect(mag) : null;

      // Custom magnetic cursor update (desktop fine pointer only)
      if (!reduce && fine) {
        const now = performance.now();
        if (!cursor.visible) {
          cursor.rx = e.clientX;
          cursor.ry = e.clientY;
          cursor.visible = true;
          trail.forEach((n) => { n.x = e.clientX; n.y = e.clientY; });
        } else if (lastMoveTime > 0) {
          const mdt = Math.max(8, now - lastMoveTime) / 1000;
          cursor.vx = cursor.vx * 0.5 + ((e.clientX - cursor.tx) / mdt) * 0.5;
          cursor.vy = cursor.vy * 0.5 + ((e.clientY - cursor.ty) / mdt) * 0.5;
        }
        lastMoveTime = now;
        cursor.tx = e.clientX;
        cursor.ty = e.clientY;
        // Magnetic reticle pull toward the centre of interactive targets
        const magTarget = t?.closest<HTMLElement>(".magnetic, button, [role='tab'], a") ?? null;
        if (magTarget) {
          const r = getMagRect(magTarget);
          if (r.width < 420 && r.height < 200) {
            cursor.mx = (r.left + r.width / 2 - e.clientX) * 0.32;
            cursor.my = (r.top + r.height / 2 - e.clientY) * 0.32;
          } else { cursor.mx = 0; cursor.my = 0; }
        } else { cursor.mx = 0; cursor.my = 0; }
        cursor.label = resolveCursorLabel(t);
        const hoverTarget = t?.closest<HTMLElement>("a, button, [role='tab'], .interactive-chip") ?? null;
        if (hoverTarget && hoverTarget !== lastHoverTarget) {
          sound.hover();
        }
        lastHoverTarget = hoverTarget;
        syncCursorDOM();
        ensureCursorLoop();
      }

      // Single style write phase
      if (glow.current && fine && !reduce) {
        glow.current.style.opacity = "1";
        glow.current.style.transform = `translate3d(${e.clientX - 340}px, ${e.clientY - 340}px, 0)`;
      }
      if (card && cardRect) {
        card.style.setProperty("--mx", `${(e.clientX - cardRect.left).toFixed(1)}px`);
        card.style.setProperty("--my", `${(e.clientY - cardRect.top).toFixed(1)}px`);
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
        const pullX = (e.clientX - magRect.left - magRect.width / 2) * 0.2;
        const pullY = (e.clientY - magRect.top - magRect.height / 2) * 0.26;
        mag.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
      }
    };

    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => drawPointer(event));
    };

    const onDown = (e: PointerEvent) => {
      if (reduce) return;
      sound.click();
      if (e.pointerType === "mouse" && fine && cursor.visible) {
        cursor.pressed = true;
        syncCursorDOM();
      }

      // Tactile touch/click spotlight glow on cards & interactive surfaces
      const t = e.target as HTMLElement | null;
      const touchCard =
        t?.closest<HTMLElement>(
          ".glass-card, .bento-spotlight, .lift, .showcase-panel, .chess-board-shell, .monolith-wall, .tactile-surface, .interactive-chip",
        ) ?? null;
      if (touchCard) {
        releaseTouchHighlight();
        const rect = touchCard.getBoundingClientRect();
        touchCard.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
        touchCard.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
        touchCard.dataset["touched"] = "true";
        activeTouchedEl = touchCard;
      }

      // Champagne shockwave ring + 6-spark burst for BOTH mouse clicks and touch taps
      spawnTapBurst(e.clientX, e.clientY);

      const el = t?.closest<HTMLElement>(".ripple");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2;
      const dot = document.createElement("span");
      dot.className = "ripple-dot";
      dot.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
      el.appendChild(dot);
      const removeDot = () => {
        if (dot.isConnected) dot.remove();
      };
      dot.addEventListener("animationend", removeDot, { once: true });
      window.setTimeout(removeDot, 700);
    };

    const onUp = () => {
      if (cursor.pressed) {
        cursor.pressed = false;
        syncCursorDOM();
      }
      if (activeTouchedEl) {
        if (touchReleaseTimer) window.clearTimeout(touchReleaseTimer);
        touchReleaseTimer = window.setTimeout(releaseTouchHighlight, 340);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", releaseAllTilts, { passive: true });
    window.addEventListener("blur", releaseAllTilts);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(springFrame);
      cancelAnimationFrame(cursorFrame);
      releaseTouchHighlight();
      visibility?.disconnect();
      scrollObserver?.disconnect();
      window.removeEventListener("resize", updateScrollMetrics);
      window.removeEventListener("resize", sizeTrail);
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
      window.removeEventListener("pointercancel", onUp);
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

      {/* Custom Hardware-Accelerated Magnetic Cursor Follower (100% Compositor-Only Ring + Pill) */}
      <canvas ref={trailRef} className="cursor-trail-canvas" aria-hidden="true" />
      <div ref={cursorRingRef} className="magnetic-cursor-ring" aria-hidden="true" />
      <div ref={cursorPillRef} className="magnetic-cursor-pill" aria-hidden="true">
        <span ref={cursorLabelRef} className="magnetic-cursor-label" />
      </div>
      <div ref={cursorDotRef} className="magnetic-cursor-dot" aria-hidden="true" />

      {/* Sound Design Toggle (fully synthesized audio, off by default) */}
      <button
        type="button"
        onClick={() => sound.toggle()}
        aria-pressed={soundOn}
        aria-label={soundOn ? "Mute interface sounds" : "Enable interface sounds"}
        data-cursor={soundOn ? "MUTE" : "SOUND"}
        className="glass-card ripple magnetic fixed bottom-6 left-6 z-40 grid size-11 place-items-center rounded-full text-primary transition-[transform,opacity,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[0_0_20px_rgba(226,192,125,0.34)]"
      >
        {soundOn ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
      </button>

      {/* Back to Top Floating Button */}
      <a
        href="#home"
        aria-label="Back to top"
        data-cursor="EXPLORE"
        className={`glass-card ripple magnetic fixed bottom-6 right-6 z-40 grid size-11 place-items-center rounded-full text-primary transition-[transform,opacity,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[0_0_20px_rgba(226,192,125,0.34)] ${
          showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <ArrowUp className="size-4" />
      </a>
    </>
  );
}
