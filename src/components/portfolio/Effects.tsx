import { useEffect, useRef, useState } from "react";
import { ArrowUp, Volume2, VolumeX } from "lucide-react";
import { usePortfolioMotion } from "@/components/experience/MotionProvider";
import { isLowEndOrAuditEnvironment } from "@/lib/idlePrefetch";
import { registerRafTask } from "@/lib/rafTicker";
import { inertialScrollTo, mountInertialScroll, scrollPhysics } from "@/lib/scrollPhysics";
import { sound, type SoundState } from "@/lib/sound";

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

type TrailSpark = {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  phase: number;
  bright: boolean;
};

type CanvasPulse = {
  active: boolean;
  x: number;
  y: number;
  age: number;
  duration: number;
};

const TRAIL_NODES = 22;
const MAX_SPARKS = 52;
const MAX_PULSES = 6;
// Pre-allocated mutable Bezier head point (zero per-frame GC allocation)
const _headPoint = { x: 0, y: 0 };

/**
 * Global pointer, Awwwards-grade dual-layer liquid-gold Bezier comet tail + stardust wake,
 * horological precision magnetic cursor reticle, Web Audio cursor foley toggle,
 * cached-rect 3D specular card tilt, click shockwaves, and 1.5px champagne scroll progress hairline.
 * All animation loops run on the single unified rAF ticker with zero React re-renders during interaction.
 */
export function Effects() {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const topBtnRef = useRef<HTMLAnchorElement>(null);
  const trailRef = useRef<HTMLCanvasElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorPillRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const [audioState, setAudioState] = useState<SoundState>({
    sfxEnabled: true,
    unlocked: false,
    enabled: true,
  });
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => {
    setAudioState(sound.getState());
    return sound.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    const isAudit = isLowEndOrAuditEnvironment();
    const reduce = paused || reduced || isAudit;
    const fine =
      !isAudit &&
      (window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.matchMedia("(pointer: fine)").matches);

    const teardownInertial = mountInertialScroll({ enabled: !reduce && fine });

    let lastTiltCard: HTMLElement | null = null;
    let lastMoveTime = 0;
    let lastMagnetic: HTMLElement | null = null;
    let lastHoverTarget: HTMLElement | null = null;
    let lastMagTarget: HTMLElement | null = null;
    let pendingPointerEvent: PointerEvent | null = null;
    let scrollDirty = true;
    let topVisible = false;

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

    const cursor = {
      vx: 0,
      vy: 0,
      mx: 0,
      my: 0,
      tx: -120,
      ty: -120,
      rx: -120,
      ry: -120,
      rot: 0,
      locked: false,
      visible: false,
      label: "",
      pressed: false,
    };

    const trailCanvas = trailRef.current;
    const trailCtx = !isAudit ? (trailCanvas?.getContext("2d") ?? null) : null;
    const trail = Array.from({ length: TRAIL_NODES }, () => ({ x: -120, y: -120 }));
    const sparks: TrailSpark[] = Array.from({ length: MAX_SPARKS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.5,
      size: 1.5,
      phase: 0,
      bright: true,
    }));
    let sparkCursor = 0;

    const pulses: CanvasPulse[] = Array.from({ length: MAX_PULSES }, () => ({
      active: false,
      x: 0,
      y: 0,
      age: 0,
      duration: 0.45,
    }));
    let pulseCursor = 0;
    let spawnCarry = 0;
    let trailDpr = 1;
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const spawnSpark = (x: number, y: number, vx: number, vy: number, burst = false) => {
      const s = sparks[sparkCursor % MAX_SPARKS];
      sparkCursor += 1;
      if (!s) return;
      const angle = Math.random() * Math.PI * 2;
      const spread = burst ? 45 + Math.random() * 140 : 12 + Math.random() * 38;
      s.active = true;
      s.x = x + (Math.random() - 0.5) * (burst ? 4 : 7);
      s.y = y + (Math.random() - 0.5) * (burst ? 4 : 7);
      s.vx = vx * (burst ? 0.05 : 0.14) + Math.cos(angle) * spread;
      s.vy = vy * (burst ? 0.05 : 0.14) + Math.sin(angle) * spread - (burst ? 10 : 14);
      s.life = 0;
      s.maxLife = burst ? 0.42 + Math.random() * 0.28 : 0.34 + Math.random() * 0.34;
      s.size = burst ? 1.4 + Math.random() * 2.1 : 1.0 + Math.random() * 1.75;
      s.phase = Math.random() * Math.PI * 2;
      s.bright = Math.random() > 0.32;
    };

    const spawnCanvasPulse = (x: number, y: number) => {
      const p = pulses[pulseCursor % MAX_PULSES];
      pulseCursor += 1;
      if (!p) return;
      p.active = true;
      p.x = x;
      p.y = y;
      p.age = 0;
      p.duration = 0.48;
      for (let i = 0; i < 8; i += 1) {
        spawnSpark(x, y, 0, 0, true);
      }
    };

    const sizeTrail = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      if (!trailCanvas || isAudit) return;
      const maxDpr = viewW < 768 ? 1.75 : 2;
      trailDpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      trailCanvas.width = Math.round(viewW * trailDpr);
      trailCanvas.height = Math.round(viewH * trailDpr);
    };
    sizeTrail();
    window.addEventListener("resize", sizeTrail, { passive: true });

    const drawTrail = (dt: number) => {
      if (!trailCtx || !trailCanvas) return false;
      trailCtx.setTransform(trailDpr, 0, 0, trailDpr, 0, 0);
      trailCtx.clearRect(0, 0, viewW, viewH);

      let anyActive = false;

      if (cursor.visible) {
        const speedNorm = Math.min(1, Math.hypot(cursor.vx, cursor.vy) / 2200);
        _headPoint.x = cursor.tx;
        _headPoint.y = cursor.ty;

        trailCtx.save();
        trailCtx.globalCompositeOperation = "lighter";
        trailCtx.lineCap = "round";
        trailCtx.lineJoin = "round";

        for (let i = 0; i < trail.length - 1; i += 1) {
          const p0 = i === 0 ? _headPoint : trail[i - 1]!;
          const p1 = trail[i]!;
          const p2 = trail[i + 1]!;
          const mx1 = (p0.x + p1.x) * 0.5;
          const my1 = (p0.y + p1.y) * 0.5;
          const mx2 = (p1.x + p2.x) * 0.5;
          const my2 = (p1.y + p2.y) * 0.5;

          const segDist = Math.hypot(mx2 - mx1, my2 - my1);
          if (segDist < 0.15) continue;

          const f = 1 - i / (trail.length - 1);
          const f2 = f * f;

          trailCtx.strokeStyle = `rgba(226, 192, 125, ${(0.22 * f2 * (0.65 + speedNorm * 0.55)).toFixed(3)})`;
          trailCtx.lineWidth = (7.2 + speedNorm * 4.5) * f2 + 0.6;
          trailCtx.beginPath();
          trailCtx.moveTo(mx1, my1);
          trailCtx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          trailCtx.stroke();

          trailCtx.strokeStyle = `rgba(255, 245, 218, ${(0.62 * f2 * (0.7 + speedNorm * 0.4)).toFixed(3)})`;
          trailCtx.lineWidth = (2.1 + speedNorm * 1.4) * f2 + 0.35;
          trailCtx.beginPath();
          trailCtx.moveTo(mx1, my1);
          trailCtx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
          trailCtx.stroke();
        }

        if (speedNorm > 0.08) {
          const tipR = 8 + speedNorm * 14;
          const grad = trailCtx.createRadialGradient(_headPoint.x, _headPoint.y, 0, _headPoint.x, _headPoint.y, tipR);
          grad.addColorStop(0, `rgba(255, 248, 228, ${(0.38 * speedNorm).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(226, 192, 125, ${(0.16 * speedNorm).toFixed(3)})`);
          grad.addColorStop(1, "rgba(226, 192, 125, 0)");
          trailCtx.fillStyle = grad;
          trailCtx.beginPath();
          trailCtx.arc(_headPoint.x, _headPoint.y, tipR, 0, Math.PI * 2);
          trailCtx.fill();
        }
        trailCtx.restore();
      }

      trailCtx.save();
      trailCtx.globalCompositeOperation = "lighter";
      const drag = Math.exp(-3.4 * dt);
      for (let i = 0; i < sparks.length; i += 1) {
        const s = sparks[i];
        if (!s || !s.active) continue;
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.active = false;
          continue;
        }
        anyActive = true;
        s.vx *= drag;
        s.vy *= drag;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const t = s.life / s.maxLife;
        const twinkle = 0.65 + 0.35 * Math.sin(s.life * 26 + s.phase);
        const alpha = (1 - t) * (1 - t) * twinkle;
        const r = s.size * (1 - t * 0.55);

        trailCtx.fillStyle = s.bright
          ? `rgba(255, 246, 222, ${(alpha * 0.92).toFixed(3)})`
          : `rgba(226, 192, 125, ${(alpha * 0.78).toFixed(3)})`;
        trailCtx.beginPath();
        trailCtx.arc(s.x, s.y, Math.max(0.4, r), 0, Math.PI * 2);
        trailCtx.fill();

        if (s.bright && r > 1.25) {
          trailCtx.strokeStyle = `rgba(255, 245, 218, ${(alpha * 0.45).toFixed(3)})`;
          trailCtx.lineWidth = 0.7;
          const arm = r * 2.1;
          trailCtx.beginPath();
          trailCtx.moveTo(s.x - arm, s.y);
          trailCtx.lineTo(s.x + arm, s.y);
          trailCtx.moveTo(s.x, s.y - arm);
          trailCtx.lineTo(s.x, s.y + arm);
          trailCtx.stroke();
        }
      }

      for (let i = 0; i < pulses.length; i += 1) {
        const p = pulses[i];
        if (!p || !p.active) continue;
        p.age += dt;
        if (p.age >= p.duration) {
          p.active = false;
          continue;
        }
        anyActive = true;
        const u = p.age / p.duration;
        const ease = 1 - Math.pow(1 - u, 3);
        const radius = 8 + ease * 52;
        const alpha = (1 - u) * 0.65;
        trailCtx.strokeStyle = `rgba(245, 228, 186, ${alpha.toFixed(3)})`;
        trailCtx.lineWidth = 1.6 * (1 - u * 0.6);
        trailCtx.beginPath();
        trailCtx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        trailCtx.stroke();
      }
      trailCtx.restore();

      return anyActive;
    };

    const resolveCursorLabel = (target: HTMLElement | null): string => {
      if (!target) return "";
      const explicit = target.closest<HTMLElement>("[data-cursor]");
      if (explicit?.dataset["cursor"]) return explicit.dataset["cursor"];
      if (target.closest(".chess-board-shell, .chess-board, [data-chess]")) return "PLAY";
      if (target.closest("[draggable='true'], .monogram-surface, .artifact-king, .artifact-medals, [data-drag]"))
        return "DRAG";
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

      const scale = cursor.pressed ? 0.84 : cursor.locked ? 1.16 : 1;
      const hasLabel = cursor.label.length > 0;

      dot.style.transform = `translate3d(${cursor.tx}px, ${cursor.ty}px, 0) scale(${hasLabel ? 0 : cursor.pressed ? 0.72 : 1})`;
      dot.style.opacity = cursor.visible ? "1" : "0";

      const speed = Math.min(1, Math.hypot(cursor.vx, cursor.vy) / 2600);
      const moveAngle = speed > 0.08 ? Math.atan2(cursor.vy, cursor.vx) : cursor.rot;
      const stretch = hasLabel ? 0.62 : scale;
      const sx = stretch * (1 + speed * 0.58);
      const sy = stretch * (1 - speed * 0.26);

      ring.style.transform = `translate3d(${(cursor.rx + cursor.mx).toFixed(2)}px, ${(cursor.ry + cursor.my).toFixed(2)}px, 0) rotate(${moveAngle.toFixed(3)}rad) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      ring.style.opacity = cursor.visible && !hasLabel ? "1" : "0";
      ring.dataset["locked"] = cursor.locked ? "true" : "false";

      pill.style.transform = `translate3d(${(cursor.rx + cursor.mx).toFixed(2)}px, ${(cursor.ry + cursor.my).toFixed(2)}px, 0) scale(${hasLabel ? (cursor.pressed ? 0.92 : 1) : 0.8})`;
      pill.style.opacity = cursor.visible && hasLabel ? "1" : "0";

      if (hasLabel && labelEl.textContent !== cursor.label) {
        labelEl.textContent = cursor.label;
      }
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

    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const updateScrollMetrics = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      invalidateRects();
      scrollDirty = true;
      frameTask.wake();
    };
    const scrollObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollMetrics) : null;
    scrollObserver?.observe(document.documentElement);
    window.addEventListener("resize", updateScrollMetrics, { passive: true });

    const syncScrollHairline = () => {
      const sy = window.scrollY;
      const p = cachedMaxScroll > 0 ? Math.min(1, Math.max(0, sy / cachedMaxScroll)) : 0;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${p})`;
        bar.current.style.setProperty("--scroll-glow", Math.min(1, scrollPhysics.absSpeed * 1.15).toFixed(3));
      }
      const nextTopVisible = sy > 800;
      if (nextTopVisible !== topVisible && topBtnRef.current) {
        topVisible = nextTopVisible;
        const btn = topBtnRef.current;
        btn.dataset["visible"] = nextTopVisible ? "true" : "false";
        btn.setAttribute("aria-hidden", nextTopVisible ? "false" : "true");
        btn.tabIndex = nextTopVisible ? 0 : -1;
      }
    };

    const processPointerEvent = (e: PointerEvent) => {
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

      const cardRect = card ? getCardRect(card) : null;
      const tiltRect = tiltCard ? (tiltCard === card ? cardRect : getCardRect(tiltCard)) : null;
      const magRect = mag ? getMagRect(mag) : null;

      if (!reduce && fine) {
        const now = performance.now();
        const pan = (e.clientX / Math.max(viewW, 1)) * 2 - 1;
        let moveDist = 0;
        if (!cursor.visible) {
          cursor.rx = e.clientX;
          cursor.ry = e.clientY;
          cursor.visible = true;
          trail.forEach((n) => {
            n.x = e.clientX;
            n.y = e.clientY;
          });
        } else if (lastMoveTime > 0) {
          const mdt = Math.max(8, now - lastMoveTime) / 1000;
          const stepDx = e.clientX - cursor.tx;
          const stepDy = e.clientY - cursor.ty;
          moveDist = Math.hypot(stepDx, stepDy);
          cursor.vx = cursor.vx * 0.48 + (stepDx / mdt) * 0.52;
          cursor.vy = cursor.vy * 0.48 + (stepDy / mdt) * 0.52;
          const instSpeed = Math.hypot(cursor.vx, cursor.vy);
          sound.whoosh(instSpeed, pan);
        }
        lastMoveTime = now;
        cursor.tx = e.clientX;
        cursor.ty = e.clientY;

        if (moveDist > 6) {
          spawnCarry += moveDist / 26;
          const toSpawn = Math.min(3, Math.floor(spawnCarry));
          spawnCarry -= toSpawn;
          for (let i = 0; i < toSpawn; i += 1) {
            spawnSpark(e.clientX, e.clientY, cursor.vx, cursor.vy, false);
          }
        }

        const magTarget = t?.closest<HTMLElement>(".magnetic, button, [role='tab'], a") ?? null;
        if (magTarget) {
          const r = getMagRect(magTarget);
          if (r.width < 420 && r.height < 200) {
            cursor.mx = (r.left + r.width / 2 - e.clientX) * 0.34;
            cursor.my = (r.top + r.height / 2 - e.clientY) * 0.34;
            cursor.locked = true;
          } else {
            cursor.mx = 0;
            cursor.my = 0;
            cursor.locked = false;
          }
        } else {
          cursor.mx = 0;
          cursor.my = 0;
          cursor.locked = false;
        }

        let firedSnap = false;
        if (magTarget && magTarget !== lastMagTarget) {
          sound.magneticSnap(pan);
          firedSnap = true;
        }
        lastMagTarget = magTarget;

        cursor.label = resolveCursorLabel(t);
        const hoverTarget =
          t?.closest<HTMLElement>("a, button, [role='tab'], .interactive-chip, .stat-cell") ?? null;
        if (hoverTarget && hoverTarget !== lastHoverTarget && !firedSnap) {
          sound.hover(pan);
        }
        lastHoverTarget = hoverTarget;
        syncCursorDOM();
      }

      if (glow.current && fine && !reduce) {
        glow.current.style.opacity = "1";
        glow.current.style.transform = `translate3d(${e.clientX - 340}px, ${e.clientY - 340}px, 0)`;
      }
      if (card && cardRect) {
        card.style.setProperty("--mx", `${(e.clientX - cardRect.left).toFixed(1)}px`);
        card.style.setProperty("--my", `${(e.clientY - cardRect.top).toFixed(1)}px`);
      }
      if (reduce) return;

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
      }

      if (lastMagnetic && lastMagnetic !== mag) lastMagnetic.style.transform = "";
      lastMagnetic = mag;
      if (mag && magRect) {
        const pullX = (e.clientX - magRect.left - magRect.width / 2) * 0.22;
        const pullY = (e.clientY - magRect.top - magRect.height / 2) * 0.28;
        mag.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
      }
    };

    // Single unified rAF task handling pointer batching, scroll hairline, cursor comet trail, and 3D tilt springs
    const frameTask = registerRafTask(
      (dt) => {
        let keepRunning = false;

        if (pendingPointerEvent) {
          const ev = pendingPointerEvent;
          pendingPointerEvent = null;
          processPointerEvent(ev);
        }

        if (scrollDirty || scrollPhysics.absSpeed > 0.005) {
          scrollDirty = false;
          syncScrollHairline();
          if (scrollPhysics.absSpeed > 0.005) keepRunning = true;
        }

        if (!reduce && fine) {
          const alpha = 1 - Math.exp(-24 * dt);
          const dx = cursor.tx - cursor.rx;
          const dy = cursor.ty - cursor.ry;
          cursor.rx += dx * alpha;
          cursor.ry += dy * alpha;
          const decay = Math.exp(-9.5 * dt);
          cursor.vx *= decay;
          cursor.vy *= decay;
          cursor.rot += dt * (cursor.locked ? 1.45 : 0.42);

          let px = cursor.tx;
          let py = cursor.ty;
          let trailMoving = false;
          for (let i = 0; i < trail.length; i += 1) {
            const node = trail[i];
            if (!node) continue;
            const stiffness = Math.max(12, 42 - i * 1.45);
            const k = 1 - Math.exp(-stiffness * dt);
            node.x += (px - node.x) * k;
            node.y += (py - node.y) * k;
            if (Math.abs(px - node.x) > 0.25 || Math.abs(py - node.y) > 0.25) trailMoving = true;
            px = node.x;
            py = node.y;
          }

          const particlesAlive = drawTrail(dt);
          syncCursorDOM();

          if (
            (cursor.visible &&
              (Math.abs(dx) > 0.12 ||
                Math.abs(dy) > 0.12 ||
                trailMoving ||
                Math.hypot(cursor.vx, cursor.vy) > 18)) ||
            particlesAlive
          ) {
            keepRunning = true;
          } else if (cursor.visible) {
            cursor.rx = cursor.tx;
            cursor.ry = cursor.ty;
            syncCursorDOM();
          }
        }

        if (springs.size > 0) {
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
          if (springs.size > 0) keepRunning = true;
        }

        if (!keepRunning) {
          frameTask.sleep();
        }
      },
      { priority: 10, startActive: false },
    );

    const hideCursor = () => {
      cursor.visible = false;
      cursor.vx = 0;
      cursor.vy = 0;
      cursor.mx = 0;
      cursor.my = 0;
      cursor.locked = false;
      trailCtx?.clearRect(0, 0, trailCanvas?.width ?? 0, trailCanvas?.height ?? 0);
      cursor.label = "";
      cursor.pressed = false;
      syncCursorDOM();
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
      if (springs.size > 0) frameTask.wake();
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
        springs.forEach((_, el) => clearTiltProps(el));
        springs.clear();
        lastTiltCard = null;
        frameTask.sleep();
      }
    };
    hidden();
    document.addEventListener("visibilitychange", hidden);

    const onScroll = () => {
      invalidateRects();
      scrollDirty = true;
      frameTask.wake();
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

    const onMove = (event: PointerEvent) => {
      pendingPointerEvent = event;
      frameTask.wake();
    };

    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      const isAudioControl = Boolean(t?.closest("[data-audio-dock]"));
      if (!isAudioControl) {
        sound.unlockFromGesture();
      }
      if (reduce) return;

      const pan = (e.clientX / Math.max(viewW, 1)) * 2 - 1;
      const isChessSquare = Boolean(t?.closest(".chess-board-shell button"));
      if (t?.closest('[role="tab"], .grade-monolith')) {
        sound.tab(pan);
      } else if (!isAudioControl && !isChessSquare) {
        sound.click(pan);
      }

      if (e.pointerType === "mouse" && fine && cursor.visible) {
        cursor.pressed = true;
        spawnCanvasPulse(e.clientX, e.clientY);
        syncCursorDOM();
        frameTask.wake();
      }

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

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      if ((e.key === "m" || e.key === "M") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        sound.toggle();
      } else if (!sound.unlocked) {
        sound.unlockFromGesture();
      }
    };

    syncScrollHairline();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerleave", releaseAllTilts, { passive: true });
    window.addEventListener("blur", releaseAllTilts);
    return () => {
      teardownInertial();
      frameTask.dispose();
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
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [paused, reduced]);

  const sfxActive = audioState.sfxEnabled;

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

      {/* Awwwards Dual-Layer Liquid-Gold Comet Trail + Horological Precision Magnetic Cursor */}
      <canvas ref={trailRef} className="cursor-trail-canvas" aria-hidden="true" />
      <div ref={cursorRingRef} className="magnetic-cursor-ring" aria-hidden="true">
        <span className="cursor-tick cursor-tick-n" />
        <span className="cursor-tick cursor-tick-s" />
        <span className="cursor-tick cursor-tick-e" />
        <span className="cursor-tick cursor-tick-w" />
      </div>
      <div ref={cursorPillRef} className="magnetic-cursor-pill" aria-hidden="true">
        <span className="magnetic-cursor-dot-mini" />
        <span ref={cursorLabelRef} className="magnetic-cursor-label" />
      </div>
      <div ref={cursorDotRef} className="magnetic-cursor-dot" aria-hidden="true" />

      {/* Cursor & Interface SFX Toggle */}
      <button
        type="button"
        data-audio-dock
        onClick={() => sound.toggleSfx()}
        aria-pressed={sfxActive}
        aria-label={sfxActive ? "Mute cursor sound effects" : "Enable cursor sound effects"}
        title={sfxActive ? "Sound effects on (click or press M to mute)" : "Sound effects off (click or press M to enable)"}
        data-cursor={sfxActive ? "MUTE" : "SFX"}
        className={`ripple magnetic fixed bottom-5 left-5 z-40 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border bg-[#08080C]/92 px-3.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-[transform,color,border-color] duration-200 active:scale-95 sm:bottom-6 sm:left-6 ${
          sfxActive
            ? "border-primary/40 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_14px_32px_-12px_rgba(0,0,0,0.92),0_0_18px_-6px_rgba(226,192,125,0.45)] hover:border-primary/65"
            : "border-white/[0.11] text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_32px_-12px_rgba(0,0,0,0.92)] hover:border-white/25 hover:text-foreground"
        }`}
      >
        {sfxActive ? <Volume2 className="size-3.5" aria-hidden="true" /> : <VolumeX className="size-3.5" aria-hidden="true" />}
        <span className="hidden whitespace-nowrap sm:inline">{sfxActive ? "SFX On" : "SFX Off"}</span>
      </button>

      {/* Back to Top Floating Button — toggled via ref (zero React re-renders on scroll) */}
      <a
        ref={topBtnRef}
        href="#home"
        aria-label="Back to top"
        aria-hidden="true"
        tabIndex={-1}
        data-visible="false"
        data-cursor="EXPLORE"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          inertialScrollTo(0);
        }}
        className="back-to-top-btn glass-card ripple magnetic fixed bottom-5 right-5 z-40 grid size-11 place-items-center rounded-full text-primary transition-[transform,opacity,border-color] duration-200 hover:-translate-y-0.5 hover:border-primary/60 sm:bottom-6 sm:right-6"
      >
        <ArrowUp className="size-4" aria-hidden="true" />
      </a>
    </>
  );
}
