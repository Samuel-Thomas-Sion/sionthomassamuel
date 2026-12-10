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
  const rInner = major ? 82 : mid ? 87 : 91;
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

// Unit octahedron vertices & edges for real-time 3D perspective wireframe projection on 2D Canvas
const OCTA_VERTS: readonly [number, number, number][] = [
  [0, 1.38, 0],
  [0, -1.38, 0],
  [1.18, 0, 0],
  [-1.18, 0, 0],
  [0, 0, 1.18],
  [0, 0, -1.18],
];

const OCTA_EDGES: readonly [number, number][] = [
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [1, 2],
  [1, 3],
  [1, 4],
  [1, 5],
  [2, 4],
  [4, 3],
  [3, 5],
  [5, 2],
];

type WarpStar = {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  size: number;
  gold: boolean;
};

function createWarpStars(count: number): WarpStar[] {
  const stars: WarpStar[] = [];
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399963229728653; // Golden angle distribution
    const radius = 0.14 + Math.sqrt((i + 0.5) / count) * 1.45;
    const z = 120 + ((i * 73.13) % 780);
    stars.push({
      x: Math.cos(angle) * radius * 520,
      y: Math.sin(angle) * radius * 380,
      z,
      prevZ: z + 26,
      size: 0.75 + ((i * 19.7) % 1.45),
      gold: i % 3 !== 0,
    });
  }
  return stars;
}

function drawLightningSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displacement: number,
  seed: number,
) {
  const steps = 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const env = Math.sin(t * Math.PI);
    const jitter = Math.sin(seed * 17.3 + s * 9.7) * displacement * env;
    ctx.lineTo(x1 + dx * t + nx * jitter, y1 + dy * t + ny * jitter);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/**
 * Post-preloader lighting & champagne lightning flash that fires right as the
 * 3D loading stage parts, bathing the Hero in a warm optical strobe bloom,
 * anamorphic horizon flare, lightning arcs, and expanding golden shockwave ring.
 */
export function RevealFlash({ active }: { active: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!active) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 920);
    return () => window.clearTimeout(timer);
  }, [active]);

  if (!visible) return null;

  return (
    <div className="reveal-flash-layer" aria-hidden="true">
      <div className="reveal-flash-bloom" />
      <div className="reveal-flash-beam" />
      <div className="reveal-flash-ring" />
      <svg
        className="reveal-flash-bolts"
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="flash-bolt-grad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#E2C07D" stopOpacity="0" />
            <stop offset="32%" stopColor="#F5E5C2" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="68%" stopColor="#E2C07D" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#B59460" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Primary horizontal lightning discharge across center horizon */}
        <path
          className="reveal-bolt-main"
          d="M 80 370 L 245 348 L 320 364 L 455 338 L 535 358 L 600 342 L 668 362 L 758 336 L 885 362 L 995 344 L 1120 360"
          stroke="url(#flash-bolt-grad)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Secondary upper-left & lower-right sympathetic arc branches */}
        <path
          className="reveal-bolt-branch"
          d="M 600 342 L 542 276 L 490 250 L 420 194"
          stroke="url(#flash-bolt-grad)"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          className="reveal-bolt-branch"
          d="M 600 342 L 666 412 L 728 438 L 804 504"
          stroke="url(#flash-bolt-grad)"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * 3D Haute-Horlogerie Gyroscope & Perspective Warp Preloader (6.0s non-blocking):
 * - Real-time 3D perspective starfield warp + rotating faceted 3D octahedron + electric gold arcs on 2D Canvas
 * - Multi-axis CSS 3D gyroscope gimbal rings, depth tunnel frames, orbiting prism shards & extruded BrandMark core
 * - Locks in at 100% and punches through in 3D Z-space into the RevealFlash lighting burst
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gyroStageRef = useRef<HTMLDivElement>(null);
  const complete = useRef(onComplete);
  const revealStart = useRef(onRevealStart);
  const notified = useRef(false);
  const exiting = useRef(false);
  const doneRef = useRef(false);
  const teardownRef = useRef<(() => void) | null>(null);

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

    // Pointer-driven 3D camera parallax (stored in refs, zero React re-renders)
    let targetTiltX = 0;
    let targetTiltY = 0;
    let curTiltX = 0;
    let curTiltY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetTiltY = nx * 16;
      targetTiltX = -ny * 12;
    };
    if (!reduced) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    // 2D Canvas real-time 3D perspective warp tunnel, octahedron wireframe & champagne lightning arcs
    const canvas = canvasRef.current;
    let ctx: CanvasRenderingContext2D | null = null;
    if (canvas && !reduced) {
      try {
        ctx = canvas.getContext("2d");
      } catch {
        ctx = null;
      }
    }

    let width = 0;
    let height = 0;
    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    if (ctx) {
      resizeCanvas();
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    const stars = createWarpStars(130);
    let rafId = 0;
    const startedAt = performance.now();
    let lastFrame = startedAt;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;
      const elapsedSec = (now - startedAt) / 1000;
      const linear = Math.min(1, Math.max(0, (now - startedAt) / INTRO_DURATION_MS));
      const eased = 1 - Math.pow(1 - linear, 2.35);

      if (!exiting.current) {
        const count = Math.min(100, Math.round(eased * 100));
        if (counterRef.current) {
          counterRef.current.textContent = String(count).padStart(2, "0");
        }
        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${eased})`;
        }
      }

      // Smooth frame-rate-independent 3D tilt damping
      const dampFactor = 1 - Math.exp(-10 * dt);
      curTiltX += (targetTiltX - curTiltX) * dampFactor;
      curTiltY += (targetTiltY - curTiltY) * dampFactor;
      if (gyroStageRef.current && !exiting.current) {
        gyroStageRef.current.style.setProperty("--gyro-rx", `${curTiltX.toFixed(2)}deg`);
        gyroStageRef.current.style.setProperty("--gyro-ry", `${curTiltY.toFixed(2)}deg`);
      }

      // Render 3D perspective warp tunnel, rotating faceted octahedron & electric gold arcs
      if (ctx && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
        const cx = width * 0.5 + curTiltY * 1.4;
        const cy = height * 0.46 - curTiltX * 1.4;
        const fov = Math.min(width, height) * 0.72;
        const speed = 340 + eased * 1450 + (exiting.current ? 1900 : 0);

        // 1. 3D Warp Stars streaking forward in Z-space
        ctx.lineCap = "round";
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i]!;
          s.prevZ = s.z;
          s.z -= speed * dt;
          if (s.z < 18) {
            s.z = 860;
            s.prevZ = 885;
          }
          const k1 = fov / s.z;
          const k2 = fov / (s.prevZ + 12 + eased * 42);
          const x1 = cx + s.x * k1;
          const y1 = cy + s.y * k1;
          const x2 = cx + s.x * k2;
          const y2 = cy + s.y * k2;
          const depthAlpha = Math.max(0, Math.min(1, 1 - s.z / 860));
          const alpha = depthAlpha * (0.28 + eased * 0.56);
          ctx.strokeStyle = s.gold
            ? `rgba(226, 192, 125, ${alpha.toFixed(3)})`
            : `rgba(250, 245, 232, ${(alpha * 0.92).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.65, s.size * depthAlpha * 1.9);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }

        // 2. Rotating 3D Perspective Octahedron Cage surrounding the center crest
        const rotY = elapsedSec * 1.55 + curTiltY * 0.03;
        const rotX = elapsedSec * 0.95 + curTiltX * 0.03 + 0.35;
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);
        const cageScale = Math.min(width, height) * (0.175 + eased * 0.035 + (exiting.current ? 0.18 : 0));

        const projected: Array<[number, number, number]> = OCTA_VERTS.map(([vx, vy, vz]) => {
          const x1 = vx * cosY - vz * sinY;
          const z1 = vx * sinY + vz * cosY;
          const y2 = vy * cosX - z1 * sinX;
          const z2 = vy * sinX + z1 * cosX;
          const depth = 4.2 + z2;
          const p = (cageScale * 3.1) / Math.max(depth, 1.2);
          return [cx + x1 * p, cy + y2 * p, z2];
        });

        ctx.strokeStyle = `rgba(226, 192, 125, ${(0.22 + eased * 0.34).toFixed(3)})`;
        ctx.lineWidth = 1.15;
        for (let i = 0; i < OCTA_EDGES.length; i++) {
          const [aIdx, bIdx] = OCTA_EDGES[i]!;
          const a = projected[aIdx]!;
          const b = projected[bIdx]!;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }

        // Specular vertex nodes on the 3D octahedron
        for (let i = 0; i < projected.length; i++) {
          const [px, py, pz] = projected[i]!;
          const nodeAlpha = 0.45 + (pz + 1.5) * 0.18;
          ctx.fillStyle = `rgba(255, 246, 224, ${Math.min(1, nodeAlpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. Electric Champagne Lightning Arcs charging up past 45% -> 100%
        if (eased > 0.42) {
          const charge = (eased - 0.42) / 0.58;
          ctx.save();
          ctx.shadowColor = "rgba(242, 221, 177, 0.9)";
          ctx.shadowBlur = 12;
          ctx.strokeStyle = `rgba(255, 248, 228, ${(0.35 + charge * 0.6).toFixed(3)})`;
          ctx.lineWidth = 1.2 + charge * 0.9;
          const arcCount = charge > 0.72 ? 3 : 2;
          for (let k = 0; k < arcCount; k++) {
            const edgeIdx = (Math.floor(elapsedSec * 18) + k * 4) % OCTA_EDGES.length;
            const [aIdx, bIdx] = OCTA_EDGES[edgeIdx]!;
            const a = projected[aIdx]!;
            const b = projected[bIdx]!;
            drawLightningSegment(ctx, a[0], a[1], b[0], b[1], 14 + charge * 18, elapsedSec * 12 + k);
          }
          ctx.restore();
        }
      }

      if (!doneRef.current && (linear < 1 || exiting.current)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    const end = setTimeout(triggerExit, INTRO_DURATION_MS);

    const teardown = () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resizeCanvas);
      clearTimeout(end);
    };
    teardownRef.current = teardown;

    return teardown;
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
    doneRef.current = true;
    teardownRef.current?.();
    teardownRef.current = null;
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
      {/* Real-time 3D Perspective Warp Starfield, Rotating Octahedron & Champagne Lightning Canvas */}
      <canvas ref={canvasRef} className="preloader-canvas-3d" aria-hidden="true" />

      {/* Subtle Obsidian Ambient Halo, Depth Tunnel & Architectural Crosshairs */}
      <div className="preloader-aura" aria-hidden="true" />
      <div className="preloader-vignette" aria-hidden="true" />
      <div className="preloader-tunnel" aria-hidden="true">
        <span className="preloader-tunnel-frame preloader-tunnel-1" />
        <span className="preloader-tunnel-frame preloader-tunnel-2" />
        <span className="preloader-tunnel-frame preloader-tunnel-3" />
      </div>
      <span className="preloader-crosshair preloader-crosshair-tl" aria-hidden="true">+</span>
      <span className="preloader-crosshair preloader-crosshair-tr" aria-hidden="true">+</span>
      <span className="preloader-crosshair preloader-crosshair-bl" aria-hidden="true">+</span>
      <span className="preloader-crosshair preloader-crosshair-br" aria-hidden="true">+</span>

      {/* Quiet Editorial Top Bar */}
      <div className="preloader-top" aria-hidden="true">
        <span>{profile.city}</span>
        <span>Edition · 01–08</span>
      </div>

      {/* Centerpiece — 3D Multi-Axis Horological Gyroscope & Extruded Monogram Crest */}
      <div className="preloader-content">
        <div ref={gyroStageRef} className="preloader-stage-3d" aria-hidden="true">
          <div className="preloader-gyro">
            {/* Outer 3D Etched Horological Gimbal Ring */}
            <div className="preloader-gimbal preloader-gimbal-outer">
              <svg className="preloader-dial" viewBox="0 0 200 200" fill="none">
                <circle cx="100" cy="100" r="94" stroke="rgba(226, 192, 125, 0.34)" strokeWidth="0.9" />
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  stroke="rgba(226, 192, 125, 0.16)"
                  strokeWidth="0.6"
                  strokeDasharray="4 6"
                />
                {DIAL_TICKS.map((t) => (
                  <line
                    key={t.i}
                    x1={t.x1}
                    y1={t.y1}
                    x2={t.x2}
                    y2={t.y2}
                    stroke={
                      t.major
                        ? "#F5E5C2"
                        : t.mid
                          ? "rgba(226, 192, 125, 0.58)"
                          : "rgba(250, 250, 250, 0.22)"
                    }
                    strokeWidth={t.major ? 1.5 : 0.85}
                  />
                ))}
              </svg>
            </div>

            {/* Middle Counter-Rotating 3D Champagne/Bronze Orbital Gimbal */}
            <div className="preloader-gimbal preloader-gimbal-mid" />

            {/* Inner Sweeping Vertical 3D Meridian Ring */}
            <div className="preloader-gimbal preloader-gimbal-inner" />

            {/* 4 Orbiting 3D Faceted Gold Micro-Prisms */}
            <span className="preloader-shard preloader-shard-1" />
            <span className="preloader-shard preloader-shard-2" />
            <span className="preloader-shard preloader-shard-3" />
            <span className="preloader-shard preloader-shard-4" />

            {/* Extruded 3D Obsidian Medallion with Floating Official BrandMark */}
            <div className="preloader-medallion-back" />
            <div className="preloader-medallion">
              <span className="preloader-medallion-glint" />
              <div className="preloader-brand-float">
                <BrandMark decorative className="preloader-brand-svg" />
              </div>
            </div>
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
          className="preloader-skip group inline-flex min-h-9 items-center gap-2 whitespace-nowrap rounded-full px-4 font-mono text-[10px] uppercase tracking-[0.2em] text-foreground transition-all duration-200"
        >
          <span>Skip to site</span>
          <ArrowRight className="size-3 text-primary transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}