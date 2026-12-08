import { useEffect, useRef } from "react";
import { usePortfolioMotion } from "./MotionProvider";

const CHAPTERS = ["home", "about", "achievements", "olympiads", "chess", "leadership", "beyond", "projects"];

/**
 * Secondary atmosphere: gold/bronze dust motes reacting to scroll velocity and cursor,
 * parallax hairline grid, HUD calibration ticks, edge telemetry and chapter light sweeps.
 * Layers on top of the existing terrain — never replaces it. Canvas DPR capped at 2.
 */
export function AtmosphereLayers() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const velRef = useRef<HTMLSpanElement>(null);
  const posRef = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef<HTMLSpanElement>(null);
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const calm = paused || reduced;
    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    };
    resize();
    const count = w < 768 ? 60 : 150;
    const motes = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      z: 0.25 + Math.random() * 0.75,
      a: Math.random() * Math.PI * 2,
      gold: i % 3 !== 0,
    }));
    let lastY = window.scrollY, scrollVel = 0, px = w / 2, py = h / 2, pvx = 0, pvy = 0;
    let raf = 0, last = performance.now(), hud = 0, visible = !document.hidden;

    const onMove = (e: PointerEvent) => { pvx += (e.clientX - px) * 0.04; pvy += (e.clientY - py) * 0.04; px = e.clientX; py = e.clientY; };
    const onVis = () => { visible = !document.hidden; if (visible && !raf && !calm) raf = requestAnimationFrame(frame); };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        const r = m.z * 1.4;
        ctx.fillStyle = m.gold ? `rgba(236, 208, 150, ${0.12 + m.z * 0.38})` : `rgba(168, 118, 72, ${0.1 + m.z * 0.3})`;
        ctx.fillRect(m.x, m.y, r, r);
      }
    };

    function frame(now: number) {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const y = window.scrollY;
      scrollVel += ((y - lastY) / Math.max(dt, 0.008) - scrollVel) * 0.15; lastY = y;
      pvx *= 0.92; pvy *= 0.92;
      const boost = Math.min(6, Math.abs(scrollVel) / 400);
      for (const m of motes) {
        m.a += dt * (0.25 + boost * 0.6) * m.z;
        m.x += (Math.cos(m.a) * 8 + pvx * 6 * m.z) * dt;
        m.y += (Math.sin(m.a) * 6 - scrollVel * 0.12 * m.z) * dt;
        const dx = m.x - px, dy = m.y - py, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (1 - d2 / 14000) * 40 * dt; m.x += dx * f * 0.05; m.y += dy * f * 0.05; }
        if (m.x < -4) m.x = w + 4; else if (m.x > w + 4) m.x = -4;
        if (m.y < -4) m.y = h + 4; else if (m.y > h + 4) m.y = -4;
      }
      draw();
      if (gridRef.current) gridRef.current.style.transform = `translate3d(0, ${(-(y * 0.08) % 80).toFixed(2)}px, 0)`;
      if (now - hud > 100) {
        hud = now;
        if (velRef.current) velRef.current.textContent = `${scrollVel >= 0 ? "+" : "-"}${Math.abs(scrollVel).toFixed(0).padStart(4, "0")} PX/S`;
        if (posRef.current) posRef.current.textContent = `X ${String(Math.round(px)).padStart(4, "0")} · Y ${String(Math.round(y)).padStart(5, "0")}`;
      }
      raf = requestAnimationFrame(frame);
    }

    // Chapter transitions: dramatic champagne sweep + readout
    let currentChapter = "";
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        if (id === currentChapter) continue;
        currentChapter = id;
        const n = CHAPTERS.indexOf(id) + 1;
        if (chapterRef.current) chapterRef.current.textContent = `CH ${String(Math.max(n, 1)).padStart(2, "0")} / 08 · ${id.toUpperCase()}`;
        const sweep = sweepRef.current;
        if (sweep && !calm) { sweep.classList.remove("is-sweeping"); void sweep.offsetWidth; sweep.classList.add("is-sweeping"); }
      }
    }, { rootMargin: "-45% 0px -45% 0px" }) : null;
    CHAPTERS.forEach((id) => { const el = document.getElementById(id); if (el) io?.observe(el); });

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    if (calm) draw(); else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [paused, reduced]);

  return (
    <div className="atmo-layers" aria-hidden="true">
      <div className="atmo-grid-wrap"><div ref={gridRef} className="atmo-grid" /></div>
      <canvas ref={canvasRef} className="atmo-dust" />
      <div ref={sweepRef} className="atmo-sweep" />
      <div className="atmo-ticks atmo-ticks-left" />
      <div className="atmo-ticks atmo-ticks-right" />
      <div className="atmo-telemetry atmo-telemetry-bl"><span ref={chapterRef}>CH 01 / 08 · HOME</span></div>
      <div className="atmo-telemetry atmo-telemetry-br"><span ref={velRef}>+0000 PX/S</span><span ref={posRef}>X 0000 · Y 00000</span></div>
    </div>
  );
}
