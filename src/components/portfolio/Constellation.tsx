import { useEffect, useRef } from "react";

/** Lightweight drifting constellation; pauses when off-screen or tab hidden. */
export function Constellation() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const green = getComputedStyle(document.documentElement).getPropertyValue("--green").trim() || "oklch(0.88 0.22 155)";
    let w = 0, h = 0, raf = 0, visible = true;
    let dpr = Math.max(1, window.devicePixelRatio || 1);
    let rectLeft = 0, rectTop = 0;
    const pts = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.00035, vy: (Math.random() - 0.5) * 0.00035 }));
    const mouse = { x: -1, y: -1 };
    const syncRect = () => {
      const r = c.getBoundingClientRect();
      rectLeft = r.left;
      rectTop = r.top;
    };
    const resize = () => {
      dpr = Math.max(1, window.devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncRect();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > 1) p.vx *= -1;
        if (p.y < 0 || p.y > 1) p.vy *= -1;
      }
      ctx.strokeStyle = green; ctx.fillStyle = green;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!; const ax = a.x * w, ay = a.y * h;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]!; const d = Math.hypot(ax - b.x * w, ay - b.y * h);
          if (d < 140) { ctx.globalAlpha = (1 - d / 140) * 0.18; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(b.x * w, b.y * h); ctx.stroke(); }
        }
        const md = Math.hypot(ax - mouse.x, ay - mouse.y);
        if (md < 180) { ctx.globalAlpha = (1 - md / 180) * 0.45; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(ax, ay, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX - rectLeft; mouse.y = e.clientY - rectTop; };
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; cancelAnimationFrame(raf); if (visible) { syncRect(); raf = requestAnimationFrame(draw); } });
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && visible) raf = requestAnimationFrame(draw); };
    resize(); io.observe(c);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", syncRect, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); window.removeEventListener("scroll", syncRect); window.removeEventListener("pointermove", onMove); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
