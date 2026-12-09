import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ArrowRight } from "lucide-react";
import { leadership } from "@/data/portfolio";
import { inertialScrollTo } from "@/lib/scrollPhysics";
import { sound } from "@/lib/sound";
import { SectionHeading, Typewriter, toneStyle, toneVar } from "./shared";

/**
 * Section 06 — Centered 4-Faced Solid 3D Obsidian Architectural Cube with Active-Theory-style
 * scroll-pinned progression. Scrolling the wheel smoothly rotates through all 4 faces
 * (01 -> 04) before releasing to Section 07; arrow keys work automatically whenever the
 * section is in view without needing to click the cube first.
 */
export const LeadershipCube = memo(function LeadershipCube() {
  const total = leadership.length;
  const maxIdx = Math.max(0, total - 1);

  const [activeIndex, setActiveIndex] = useState(0);
  const [flashTick, setFlashTick] = useState(0);
  const [dragging, setDragging] = useState(false);

  const runwayRef = useRef<HTMLDivElement>(null);
  const cubeRef = useRef<HTMLDivElement>(null);
  const turntableRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const activeIdxRef = useRef(0);
  const floatIdxRef = useRef(0);
  const dragStartX = useRef<number | null>(null);
  const dragDegRef = useRef(0);
  const hoverTiltRef = useRef({ rx: -4.5, ry: 0 });
  const draggingRef = useRef(false);
  const programmaticScrollUntil = useRef(0);
  const rafRef = useRef(0);

  activeIdxRef.current = activeIndex;

  const syncCubeTransforms = useCallback(
    (progressIdx = floatIdxRef.current) => {
      const drag = dragDegRef.current;
      const isDrag = draggingRef.current;
      const tilt = hoverTiltRef.current;
      const yaw = -progressIdx * 90 + drag + (isDrag ? 0 : tilt.ry);
      const pitch = isDrag ? -5.5 : tilt.rx;

      if (cubeRef.current) {
        cubeRef.current.style.setProperty("--cube-yaw", `${yaw}deg`);
        cubeRef.current.style.setProperty("--cube-pitch", `${pitch}deg`);
      }
      if (turntableRef.current) {
        turntableRef.current.style.setProperty("--turntable-rot", `${progressIdx * 90 - drag}deg`);
      }
      if (progressBarRef.current && maxIdx > 0) {
        const clamped = Math.max(0, Math.min(1, progressIdx / maxIdx));
        progressBarRef.current.style.transform = `scaleX(${clamped})`;
      }
    },
    [maxIdx],
  );

  const scrollRunwayToIndex = useCallback(
    (targetIdx: number) => {
      const runway = runwayRef.current;
      if (!runway || maxIdx <= 0) return;
      const vh = window.innerHeight || 0;
      const scrollable = runway.offsetHeight - vh;
      if (scrollable <= 20) return;
      const rect = runway.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const targetY = runwayTop + (targetIdx / maxIdx) * scrollable;
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      programmaticScrollUntil.current = performance.now() + (prefersReduced ? 80 : 650);
      if (prefersReduced) {
        window.scrollTo({ top: targetY, behavior: "auto" });
      } else {
        inertialScrollTo(targetY);
      }
    },
    [maxIdx],
  );

  const goToFace = useCallback(
    (nextIdx: number, syncScroll = true) => {
      if (total === 0) return;
      const clamped = Math.max(0, Math.min(maxIdx, nextIdx));
      floatIdxRef.current = clamped;
      if (clamped !== activeIdxRef.current) {
        activeIdxRef.current = clamped;
        setActiveIndex(clamped);
        setFlashTick((t) => t + 1);
      }
      syncCubeTransforms(clamped);
      if (syncScroll) scrollRunwayToIndex(clamped);
    },
    [maxIdx, scrollRunwayToIndex, syncCubeTransforms, total],
  );

  const spinBy = useCallback(
    (delta: number, wrap = true) => {
      if (delta === 0 || total === 0) return;
      const cur = activeIdxRef.current;
      const next = wrap ? ((cur + delta) % total + total) % total : Math.max(0, Math.min(maxIdx, cur + delta));
      goToFace(next, true);
    },
    [goToFace, maxIdx, total],
  );

  useEffect(() => {
    if (!draggingRef.current) {
      floatIdxRef.current = activeIndex;
      syncCubeTransforms(activeIndex);
    }
  }, [activeIndex, syncCubeTransforms]);

  // Active-Theory-style continuous scroll-pinned 3D cube rotation (zero React re-renders per scroll frame, paused when off-screen)
  useEffect(() => {
    if (total <= 1) return;
    let scrollRaf = 0;
    let inRange = true;
    let cachedVh = window.innerHeight || 0;
    let cachedRunwayH = runwayRef.current?.offsetHeight ?? 0;

    const measure = () => {
      cachedVh = window.innerHeight || 0;
      cachedRunwayH = runwayRef.current?.offsetHeight ?? 0;
    };
    measure();

    const io =
      typeof IntersectionObserver !== "undefined" && runwayRef.current
        ? new IntersectionObserver(
            ([entry]) => {
              inRange = Boolean(entry?.isIntersecting);
              if (inRange && !scrollRaf) {
                scrollRaf = requestAnimationFrame(updateFromScroll);
              }
            },
            { rootMargin: "320px 0px" },
          )
        : null;
    if (io && runwayRef.current) io.observe(runwayRef.current);

    const updateFromScroll = () => {
      scrollRaf = 0;
      if (draggingRef.current || !inRange) return;
      const runway = runwayRef.current;
      if (!runway) return;
      const scrollable = cachedRunwayH - cachedVh;
      if (scrollable <= 20) return;

      const rect = runway.getBoundingClientRect();
      if (rect.bottom < -cachedVh * 0.5 || rect.top > cachedVh * 1.5) return;

      const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const floatIdx = rawProgress * maxIdx;
      const nearest = Math.round(floatIdx);

      floatIdxRef.current = floatIdx;
      syncCubeTransforms(floatIdx);

      if (nearest !== activeIdxRef.current && performance.now() > programmaticScrollUntil.current) {
        const dir: 1 | -1 = nearest > activeIdxRef.current ? 1 : -1;
        activeIdxRef.current = nearest;
        setActiveIndex(nearest);
        setFlashTick((t) => t + 1);
        sound.scrollDetent(dir);
      }
    };

    const onScroll = () => {
      if (!inRange) return;
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(updateFromScroll);
      }
    };

    const onResize = () => {
      measure();
      onScroll();
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      io?.disconnect();
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [maxIdx, syncCubeTransforms, total]);

  // Zero-click Arrow key support whenever Section 06 is pinned or in viewport
  useEffect(() => {
    if (total === 0) return;
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (
        event.key !== "ArrowRight" &&
        event.key !== "ArrowLeft" &&
        event.key !== "ArrowDown" &&
        event.key !== "ArrowUp"
      ) {
        return;
      }
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest(".drum-stage") ||
          target.closest(".deck-stage") ||
          target.closest(".monogram-surface"))
      ) {
        return;
      }
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const isFocusedInside = runway.contains(document.activeElement);
      const vh = window.innerHeight || 800;
      const isPinnedOrInView =
        rect.height > 0 && rect.top <= vh * 0.45 && rect.bottom >= vh * 0.55;
      if (!isFocusedInside && !isPinnedOrInView) return;

      const dir = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      const next = activeIdxRef.current + dir;
      if (!isFocusedInside && (next < 0 || next > maxIdx)) return;

      event.preventDefault();
      if (next >= 0 && next <= maxIdx) {
        goToFace(next, true);
      }
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [goToFace, maxIdx, total]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const handleCubeKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        event.stopPropagation();
        spinBy(1, true);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        event.stopPropagation();
        spinBy(-1, true);
      } else if (event.key === "Home") {
        event.preventDefault();
        goToFace(0, true);
      } else if (event.key === "End") {
        event.preventDefault();
        goToFace(maxIdx, true);
      }
    },
    [goToFace, maxIdx, spinBy],
  );

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    dragStartX.current = event.clientX;
    dragDegRef.current = 0;
    draggingRef.current = true;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (dragStartX.current !== null) {
        const dx = event.clientX - dragStartX.current;
        dragDegRef.current = Math.max(-68, Math.min(68, dx * 0.28));
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => syncCubeTransforms(floatIdxRef.current));
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        hoverTiltRef.current.rx = -4.5 - ny * 6.5;
        hoverTiltRef.current.ry = nx * 8;
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => syncCubeTransforms(floatIdxRef.current));
      }
    },
    [syncCubeTransforms],
  );

  const finishCubeDrag = useCallback(() => {
    if (dragStartX.current === null) return;
    const settled = dragDegRef.current;
    dragStartX.current = null;
    dragDegRef.current = 0;
    draggingRef.current = false;
    cancelAnimationFrame(rafRef.current);
    setDragging(false);
    if (settled < -16) spinBy(1, false);
    else if (settled > 16) spinBy(-1, false);
    else syncCubeTransforms(floatIdxRef.current);
  }, [spinBy, syncCubeTransforms]);

  const handlePointerLeave = useCallback(() => {
    if (draggingRef.current) return;
    hoverTiltRef.current.rx = -4.5;
    hoverTiltRef.current.ry = 0;
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => syncCubeTransforms(floatIdxRef.current));
  }, [syncCubeTransforms]);

  if (total === 0) return null;

  return (
    <div ref={runwayRef} className="scroll-runway scroll-runway-leadership">
      <div className="scroll-sticky-stage">
        <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col">
          <div className="sticky-section-header">
            <SectionHeading
              id="leadership"
              index="06"
              eyebrow="Leadership"
              tone="gold"
              title="Bringing people together, at scale."
              intro="Scroll through every face of the cube — communities, leagues, and debate."
            />
          </div>

          {/* Sleek Compact Milestone Progress Strip (Fits 100svh Sticky Stage Cleanly) */}
          <div
            role="tablist"
            aria-label="Select leadership milestone"
            className="mx-auto mb-5 grid w-full max-w-[min(100%,860px)] grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3"
          >
            {leadership.map((item, idx) => {
              const selected = activeIndex === idx;
              return (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`${item.no} ${item.name} — ${item.metric} ${item.metricLabel}`}
                  data-cursor="VIEW"
                  onClick={() => goToFace(idx, true)}
                  style={{ "--i": idx, "--stagger-base": "100ms", "--stagger-step": "65ms" } as CSSProperties}
                  className={`stagger-child tactile-surface ripple group relative flex items-center justify-between gap-2 overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 active:scale-95 ${
                    selected
                      ? "border-primary/65 bg-gradient-to-b from-[#E5C17B]/18 via-[#16151c]/94 to-[#0d0d12]/96 shadow-[0_12px_26px_-14px_rgba(212,175,55,0.55)]"
                      : "border-white/[0.08] bg-[#0e0e13]/75 hover:border-primary/40 hover:bg-[#14141b]/88"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-200 ${
                      selected ? "opacity-100" : "opacity-0 group-hover:opacity-75"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-primary">{item.no}</p>
                    <p className="mt-0.5 truncate font-sans text-xs font-medium text-foreground/95 transition-colors group-hover:text-primary">
                      {item.name}
                    </p>
                  </div>
                  <span className="shrink-0 font-serif text-lg font-semibold tabular-nums text-primary transition-transform duration-200 group-hover:scale-110 sm:text-xl">
                    {item.metric}
                  </span>
                </button>
              );
            })}
          </div>

          {/* True 4-Faced Solid 3D Obsidian Architectural Cube on a Luminous 3D Turntable */}
            <div
              role="region"
              aria-label="Leadership 3D rotating cube"
              tabIndex={0}
              data-cursor="EXPLORE"
              onKeyDown={handleCubeKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishCubeDrag}
              onPointerCancel={finishCubeDrag}
              onPointerLeave={handlePointerLeave}
              className={`monolith-cube-stage relative mx-auto flex flex-col items-center justify-center focus-visible:outline-none ${
                dragging ? "cursor-grabbing" : "cursor-grab"
              }`}
            >
            <div
              ref={cubeRef}
              className={`monolith-cube is-scroll-driven relative ${dragging ? "is-dragging" : ""}`}
              style={
                {
                  "--cube-yaw": `${-activeIndex * 90}deg`,
                  "--cube-pitch": "-4.5deg",
                } as CSSProperties
              }
            >
              {/* Architectural Brushed-Gold Etched Top Roof & Bottom Cap */}
              <div className="monolith-cap monolith-cap-top pointer-events-none" aria-hidden="true" />
              <div className="monolith-cap monolith-cap-bottom pointer-events-none" aria-hidden="true" />

              {leadership.map((l, idx) => {
                const isFront = idx === activeIndex;
                return (
                  <div
                    key={l.name}
                    style={{ "--face-yaw": `${idx * 90}deg` } as CSSProperties}
                    className={`monolith-face absolute inset-0 ${isFront ? "is-front" : ""}`}
                  >
                    <article
                      style={toneStyle(l.tone)}
                      className={`monolith-wall luxury-frame relative grid h-full content-center gap-5 overflow-hidden rounded-2xl p-6 sm:p-8 md:grid-cols-[1.4fr_1fr] md:gap-8 md:p-9 ${
                        isFront ? "card-spotlight-active luxury-pulse-border" : ""
                      }`}
                    >
                      {isFront && <span key={flashTick} className="flash-sweep" aria-hidden="true" />}
                      <div className="flex flex-col justify-center">
                        <p className="mb-2.5 font-mono text-[11px] tracking-[0.18em] text-faint">
                          Face {l.no} ·{" "}
                          <span style={{ color: toneVar(l.tone) }}>
                            <Typewriter
                              text={l.role}
                              active={isFront}
                              triggerKey={`${idx}-${flashTick}`}
                              speed={24}
                              delay={90}
                              caret={true}
                            />
                          </span>
                        </p>
                        <h3
                          key={isFront ? `cube-h-${flashTick}` : "cube-h-idle"}
                          style={{ "--i": 0 } as CSSProperties}
                          className={`font-serif text-3xl font-semibold text-foreground md:text-4xl ${
                            isFront ? "kinetic-pop" : ""
                          }`}
                        >
                          {l.name}
                        </h3>
                        <p
                          key={isFront ? `cube-b-${flashTick}` : "cube-b-idle"}
                          style={{ "--i": 1 } as CSSProperties}
                          className={`mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base ${
                            isFront ? "kinetic-pop" : ""
                          }`}
                        >
                          {l.body}
                        </p>
                      </div>
                      <div
                        key={isFront ? `cube-m-${flashTick}` : "cube-m-idle"}
                        style={{ "--i": 2 } as CSSProperties}
                        className={`flex flex-col justify-center border-t border-white/[0.08] pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0 md:text-right ${
                          isFront ? "kinetic-pop" : ""
                        }`}
                      >
                        <p className="font-serif text-[clamp(2.5rem,4.6vw,4.1rem)] font-semibold leading-none tabular-nums text-primary">
                          {l.metric}
                        </p>
                        <p className="mt-2 text-sm text-faint">{l.metricLabel}</p>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {/* Synchronized Tilted 3D Compass Turntable Ring Underneath the Cube */}
            <div className="turntable-floor pointer-events-none" aria-hidden="true">
              <div
                ref={turntableRef}
                className="turntable-ring is-scroll-driven"
                style={{ "--turntable-rot": `${activeIndex * 90}deg` } as CSSProperties}
              >
                <span className="turntable-mark turntable-mark-0">I</span>
                <span className="turntable-mark turntable-mark-90">II</span>
                <span className="turntable-mark turntable-mark-180">III</span>
                <span className="turntable-mark turntable-mark-270">IV</span>
              </div>
            </div>
          </div>

          {/* Architectural Cube Turntable Control — Scroll Progress + Clean Next Face Action */}
          <div className="mx-auto mt-3 flex w-full max-w-[min(100%,680px)] flex-col items-center gap-2.5">
            <div className="h-[2px] w-48 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden="true">
              <div
                ref={progressBarRef}
                className="progress-shimmer h-full w-full origin-left bg-gradient-to-r from-[#B89867] via-[#E5C17B] to-[#F7E7C4]"
                style={{ transform: `scaleX(${maxIdx > 0 ? activeIndex / maxIdx : 1})` }}
              />
            </div>
            <div className="flex items-center justify-center gap-4">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.2em] text-muted-foreground">
                <span className="text-primary">0{activeIndex + 1}</span> / 0{total}
              </span>
              <button
                type="button"
                data-cursor="EXPLORE"
                onClick={() => spinBy(1, true)}
                className="btn-gold-glass ripple magnetic group inline-flex h-10 items-center gap-2.5 whitespace-nowrap rounded-full px-5 font-mono text-xs tracking-[0.16em]"
              >
                <span>Next Face</span>
                <ArrowRight
                  className="size-4 text-primary transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Scroll to rotate cube · ← / → optional · or click Next Face
            </p>
          </div>
        </div>
      </div>
    </div>
  );
});

export default LeadershipCube;
