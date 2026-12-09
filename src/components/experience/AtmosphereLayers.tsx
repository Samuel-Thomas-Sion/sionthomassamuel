import { useEffect, useRef } from "react";
import { isLowEndOrAuditEnvironment } from "@/lib/idlePrefetch";
import { registerRafTask } from "@/lib/rafTicker";
import { scrollPhysics } from "@/lib/scrollPhysics";
import { sound } from "@/lib/sound";
import { usePortfolioMotion } from "./MotionProvider";

const CHAPTERS = ["home", "about", "achievements", "olympiads", "chess", "leadership", "beyond", "projects"];

/**
 * Secondary atmosphere: gold/bronze dust motes elongating into fine warp streaks
 * with scroll-wheel velocity, parallax hairline grid, editorial chapter light sweeps,
 * and subtle horological chapter-crossing detent SFX.
 * Runs on the unified rAF ticker with automatic visibilitychange pausing and
 * zero continuous CPU load in calm or headless audit environments.
 */
export function AtmosphereLayers() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => {
    const isAudit = isLowEndOrAuditEnvironment();
    const calm = paused || reduced || isAudit;
    const canvas = canvasRef.current;
    const ctx = !isAudit ? canvas?.getContext("2d") : null;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = 1;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      if (!canvas || !ctx) return;
      const maxDpr = w < 768 ? 1.75 : 2;
      dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();

    const count = w < 768 ? 48 : 120;
    const motes = ctx
      ? Array.from({ length: count }, (_, i) => ({
          x: Math.random() * w,
          y: Math.random() * h,
          z: 0.25 + Math.random() * 0.75,
          a: Math.random() * Math.PI * 2,
          gold: i % 3 !== 0,
        }))
      : [];

    let lastY = window.scrollY;
    let scrollVel = 0;
    let px = w / 2;
    let py = h / 2;
    let pvx = 0;
    let pvy = 0;

    const onMove = (e: PointerEvent) => {
      pvx += (e.clientX - px) * 0.04;
      pvy += (e.clientY - py) * 0.04;
      px = e.clientX;
      py = e.clientY;
    };

    const draw = (warpFactor = 0) => {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const stretchY = 1 + Math.min(18, warpFactor * 16);
      const alphaBoost = Math.min(0.32, warpFactor * 0.28);
      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i]!;
        const r = m.z * 1.45;
        ctx.fillStyle = m.gold
          ? `rgba(236, 208, 150, ${(0.12 + m.z * 0.38 + alphaBoost).toFixed(3)})`
          : `rgba(168, 118, 72, ${(0.1 + m.z * 0.28 + alphaBoost * 0.7).toFixed(3)})`;
        ctx.fillRect(m.x, m.y, r, r * (1 + (stretchY - 1) * m.z));
      }
    };

    const task = !calm && ctx
      ? registerRafTask(
          (dt) => {
            const y = window.scrollY;
            const rawVel = (y - lastY) / Math.max(dt, 0.008);
            const fusedVel = Math.abs(scrollPhysics.velocityPx) > 10 ? scrollPhysics.velocityPx : rawVel;
            scrollVel += (fusedVel - scrollVel) * 0.16;
            lastY = y;
            pvx *= 0.92;
            pvy *= 0.92;
            const boost = Math.min(6, Math.abs(scrollVel) / 380);
            const warpFactor = Math.min(1.4, Math.abs(scrollVel) / 1800);

            for (let i = 0; i < motes.length; i += 1) {
              const m = motes[i]!;
              m.a += dt * (0.25 + boost * 0.65) * m.z;
              m.x += (Math.cos(m.a) * 8 + pvx * 6 * m.z) * dt;
              m.y += (Math.sin(m.a) * 6 - scrollVel * 0.15 * m.z) * dt;
              const dx = m.x - px;
              const dy = m.y - py;
              const d2 = dx * dx + dy * dy;
              if (d2 < 14000) {
                const f = (1 - d2 / 14000) * 40 * dt;
                m.x += dx * f * 0.05;
                m.y += dy * f * 0.05;
              }
              if (m.x < -4) m.x = w + 4;
              else if (m.x > w + 4) m.x = -4;
              if (m.y < -20) m.y = h + 12;
              else if (m.y > h + 20) m.y = -12;
            }

            draw(warpFactor);
            if (gridRef.current) {
              gridRef.current.style.transform = `translate3d(0, ${(-(y * 0.08) % 80).toFixed(2)}px, 0)`;
            }
          },
          { priority: 20, startActive: true },
        )
      : null;

    if (calm && ctx) draw(0);

    // Chapter transitions: dramatic champagne light sweep + subtle horological scroll detent SFX
    let currentChapter = "";
    const io =
      typeof IntersectionObserver !== "undefined" && !isAudit
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const id = entry.target.id;
                if (id === currentChapter) continue;
                const hadChapter = currentChapter.length > 0;
                currentChapter = id;
                if (hadChapter && !calm) {
                  sound.scrollDetent(scrollPhysics.direction);
                }
                const sweep = sweepRef.current;
                if (sweep && !calm) {
                  sweep.classList.remove("is-sweeping");
                  void sweep.offsetWidth;
                  sweep.classList.add("is-sweeping");
                }
              }
            },
            { rootMargin: "-45% 0px -45% 0px" },
          )
        : null;
    CHAPTERS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io?.observe(el);
    });

    window.addEventListener("resize", resize, { passive: true });
    if (!calm) {
      window.addEventListener("pointermove", onMove, { passive: true });
    }

    return () => {
      task?.dispose();
      io?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, [paused, reduced]);

  return (
    <div className="atmo-layers" aria-hidden="true">
      <div className="atmo-grid-wrap">
        <div ref={gridRef} className="atmo-grid" />
      </div>
      <canvas ref={canvasRef} className="atmo-dust" />
      <div ref={sweepRef} className="atmo-sweep" />
    </div>
  );
}
