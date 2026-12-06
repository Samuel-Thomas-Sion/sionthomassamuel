import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Surface } from "@/components/experience/Surface";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FlaskConical,
  Landmark,
  Palette,
  Plus,
  Trophy,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/branding/BrandMark";
import { branding } from "@/data/branding";
import {
  achievements,
  beyondActivities,
  chessResults,
  chessStats,
  leadership,
  olympiadTimeline,
  olympiadGrades,
  profile,
  techStack,
  type BeyondActivity,
} from "@/data/portfolio";
import { ChessBoard } from "./ChessBoard";
import { ProjectShowcase } from "./ProjectShowcase";
import { CountUp, Pill, Reveal, Section, SectionHeading, toneStyle, toneVar } from "./shared";

/* ---------- About ---------- */
export function About() {
  return (
    <Section id="about">
      <SectionHeading
        id="about"
        index="02"
        eyebrow="About"
        title={
          <>
            A student who builds, <span className="italic text-muted-foreground">competes and organises.</span>
          </>
        }
      />
      <div className="about-layout grid gap-12">
        <Reveal className="space-y-6 text-base font-light leading-relaxed text-muted-foreground sm:text-lg">
          <p>
            <span className="float-left mr-3 mt-1 font-serif text-6xl font-semibold leading-[0.8] text-primary">I</span>
            ’m {profile.firstName}
            {profile.age ? `, ${profile.age},` : ""} a student at{" "}
            <span className="font-medium text-foreground">{profile.school}</span> in {profile.city}. My work sits where
            three interests meet: writing software, playing competitive chess and bringing people together into
            communities.
          </p>
          <p>
            I led my team to first place at the HridhAi Hackathon 2026 by building its backend and a retrieval-based
            knowledge base. Before that, I built and launched club software for Chess.com that found 18 clients in two
            days.
          </p>
          <p>
            Away from the keyboard I’ve represented my school in chess for five years, competed in science and logic
            olympiads, and served as a bloc leader at Model UN.
          </p>
          <div className="glass-card luxury-frame grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-2xl pt-0 text-center min-[420px]:grid-cols-3 min-[420px]:divide-x min-[420px]:divide-y-0">
            {[
              ["Technology", "Building software", "gold"],
              ["Strategy", "Chess & olympiads", "purple"],
              ["Leadership", "Clubs & leagues", "cyan"],
            ].map(([a, b, t]) => (
              <div key={a} className="stat-cell p-[clamp(0.9rem,1.6vw,1.35rem)]">
                <p className="font-sans text-sm font-semibold sm:text-base" style={{ color: `var(--${t})` }}>
                  {a}
                </p>
                <p className="mt-1 text-xs text-faint">{b}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <div className="about-workbench grid items-start gap-[clamp(1.5rem,3vw,2.5rem)] xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
          <Reveal delay={80}>
            <ProjectShowcase />
          </Reveal>
          <Reveal delay={140}>
            <div className="glass-card luxury-frame about-stack rounded-2xl p-6 sm:p-7">
              <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.25em] text-primary">Stack · by real use</p>
              <div className="space-y-7">
                {techStack.map((g) => (
                  <div key={g.group}>
                    <div className="mb-3 flex items-center gap-3">
                      <span className="size-1.5 rounded-full" style={{ background: toneVar(g.tone) }} />
                      <h3 className="font-sans text-sm font-semibold text-foreground">{g.group}</h3>
                      <span className="h-px flex-1 bg-white/[0.08]" />
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {g.items.map((it) => (
                        <li
                          key={it}
                          className="btn-champagne cursor-default rounded-lg border border-white/[0.08] bg-[#070709]/70 px-3 py-1.5 font-mono text-xs text-foreground/90 hover:-translate-y-0.5 hover:text-primary"
                        >
                          {it}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-7 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-faint">
                Grouped by how each was used, not by claimed expertise.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Achievements (Section 03 — 3D Horological Vertical Cylinder Drum + Stepped Spine) ---------- */
export function Achievements() {
  const total = achievements.length;
  const [rotationStep, setRotationStep] = useState(0);
  const [flashTick, setFlashTick] = useState(0);
  const [dragDeg, setDragDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragStartY = useRef<number | null>(null);
  const sectionHostRef = useRef<HTMLDivElement>(null);

  // Global ArrowUp / ArrowDown support whenever Section 03 is visible in viewport or focused
  useEffect(() => {
    if (total === 0) return;
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest(".monolith-cube-stage") ||
          target.closest(".deck-stage") ||
          target.closest(".monogram-surface"))
      ) {
        return;
      }
      const host = sectionHostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const isFocusedInside = host.contains(document.activeElement);
      const vh = window.innerHeight || 800;
      const isInViewport = rect.height > 0 && rect.top < vh * 0.65 && rect.bottom > vh * 0.35;
      if (!isFocusedInside && !isInViewport) return;

      event.preventDefault();
      setRotationStep((prev) => prev + (event.key === "ArrowDown" ? 1 : -1));
      setFlashTick((t) => t + 1);
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [total]);

  if (total === 0) return null;

  const faceAngle = 360 / total; // 72deg per face for 5 achievements
  const activeIndex = ((rotationStep % total) + total) % total;

  const rotateBy = (delta: number) => {
    if (delta === 0) return;
    setRotationStep((prev) => prev + delta);
    setFlashTick((t) => t + 1);
  };

  const selectIndex = (targetIdx: number) => {
    const current = ((rotationStep % total) + total) % total;
    if (targetIdx === current) return;
    let diff = targetIdx - current;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    rotateBy(diff);
  };

  const handleDrumKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      rotateBy(1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      rotateBy(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      selectIndex(total - 1);
    }
  };

  const handleDrumPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    dragStartY.current = event.clientY;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleDrumPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartY.current === null) return;
    const dy = event.clientY - dragStartY.current;
    setDragDeg(Math.max(-52, Math.min(52, -dy * 0.24)));
  };

  const finishDrumDrag = () => {
    if (dragStartY.current === null) return;
    const settled = dragDeg;
    dragStartY.current = null;
    setDragging(false);
    setDragDeg(0);
    if (settled > 14) rotateBy(1);
    else if (settled < -14) rotateBy(-1);
  };

  const cylinderAngle = rotationStep * faceAngle + dragDeg;

  return (
    <Section id="achievements" className="overflow-x-clip">
      <div ref={sectionHostRef}>
      <SectionHeading
        id="achievements"
        index="03"
        eyebrow="Achievements"
        title="Results across code, competition and community."
        intro="A record of what has been won, built and led, each with its real context."
      />

      <div className="grid items-center gap-[clamp(1.5rem,3vw,2.75rem)] lg:grid-cols-[minmax(250px,clamp(260px,24vw,340px))_minmax(0,1fr)]">
        {/* Left Column — 3D Stepped Architectural Blade Spine */}
        <Reveal className="spine-perspective relative">
          <div className="relative pl-5">
            {/* Vertical Champagne Spine Rail */}
            <span className="pointer-events-none absolute bottom-3 left-1 top-3 w-px bg-white/[0.1]" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[3px] top-3 w-[3px] rounded-full bg-gradient-to-b from-[#F3DFB3] via-[#E5C17B] to-[#D4AF37] shadow-[0_0_16px_rgba(229,193,123,0.7)] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                height: `calc((100% - 24px) / ${total})`,
                transform: `translateY(${activeIndex * 100}%)`,
              }}
            />

            <div
              role="tablist"
              aria-label="Select achievement"
              aria-orientation="vertical"
              onKeyDown={handleDrumKeyDown}
              className="flex flex-col gap-2.5"
            >
              {achievements.map((item, idx) => {
                const selected = idx === activeIndex;
                return (
                  <button
                    key={item.title}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => selectIndex(idx)}
                    className={`spine-blade group relative w-full rounded-xl border px-4 py-3.5 text-left ${
                      selected
                        ? "is-active border-primary/55 bg-gradient-to-r from-[#E5C17B]/16 via-[#16151c]/90 to-[#111116]/90 shadow-[0_14px_30px_-14px_rgba(212,175,55,0.45)]"
                        : "border-white/[0.08] bg-[#0e0e13]/75 hover:border-primary/35 hover:bg-[#14141b]/85"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-primary">0{idx + 1}</span>
                      <span className="truncate font-mono text-[10px] tracking-[0.12em] text-faint">
                        {item.category}
                      </span>
                    </div>
                    <p
                      className={`mt-1 truncate font-sans text-sm font-semibold transition-colors ${
                        selected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-primary/85">{item.result}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vertical Drum Controls */}
          <div className="mt-5 flex items-center justify-between pl-5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Previous achievement"
                onClick={() => rotateBy(-1)}
                className="btn-gold-glass ripple grid size-10 place-items-center rounded-full"
              >
                <ChevronUp className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next achievement"
                onClick={() => rotateBy(1)}
                className="btn-gold-glass ripple grid size-10 place-items-center rounded-full"
              >
                <ChevronDown className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[11px] tabular-nums tracking-[0.18em] text-muted-foreground">
              <span className="text-primary">0{activeIndex + 1}</span> / 0{total} · {activeIndex * 72}°
            </p>
          </div>
        </Reveal>

        {/* Right Column — True 3D Horological Vertical Cylinder Drum (rotateX) */}
        <div
          role="region"
          aria-label="Achievements 3D vertical drum"
          tabIndex={0}
          onKeyDown={handleDrumKeyDown}
          onPointerDown={handleDrumPointerDown}
          onPointerMove={handleDrumPointerMove}
          onPointerUp={finishDrumDrag}
          onPointerCancel={finishDrumDrag}
          className={`drum-stage relative flex h-[clamp(475px,58vh,560px)] w-full items-center justify-center overflow-hidden rounded-3xl border border-white/[0.08] bg-[#09090d]/70 px-[clamp(1rem,3vw,3rem)] focus-visible:outline-none ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        >
          {/* Engraved Horological Brass Degree Rails (Left & Right Drum Edges) */}
          <div className="drum-rail drum-rail-left pointer-events-none" aria-hidden="true" />
          <div className="drum-rail drum-rail-right pointer-events-none" aria-hidden="true" />
          {/* Chamber Depth Vignettes */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-[#070709] via-[#070709]/65 to-transparent"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#070709] via-[#070709]/65 to-transparent"
            aria-hidden="true"
          />

          <div
            className={`drum-cylinder relative h-[clamp(320px,42vh,390px)] w-full max-w-[min(100%,680px)] ${
              dragging ? "is-dragging" : ""
            }`}
            style={{ "--drum-angle": `${cylinderAngle}deg` } as CSSProperties}
          >
            {achievements.map((a, idx) => {
              let signedDiff = idx - activeIndex;
              if (signedDiff > Math.floor(total / 2)) signedDiff -= total;
              if (signedDiff < -Math.floor(total / 2)) signedDiff += total;
              const absDiff = Math.abs(signedDiff);
              const isFront = signedDiff === 0;
              const isNeighbor = absDiff === 1;

              return (
                <div
                  key={a.title}
                  onClick={() => {
                    if (!isFront && isNeighbor) rotateBy(signedDiff);
                  }}
                  style={
                    {
                      "--face-angle": `${-idx * faceAngle}deg`,
                      opacity: isFront ? 1 : isNeighbor ? 0.38 : 0,
                      pointerEvents: isFront || isNeighbor ? "auto" : "none",
                    } as CSSProperties
                  }
                  className={`drum-face absolute inset-0 ${isFront ? "is-front" : "cursor-pointer"}`}
                >
                  <article
                    style={toneStyle(a.tone)}
                    className={`glass-card luxury-frame relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 ${
                      isFront ? "card-spotlight-active luxury-pulse-border" : "border-white/[0.08]"
                    }`}
                  >
                    {isFront && <span key={flashTick} className="flash-sweep" aria-hidden="true" />}
                    {idx === 0 && (
                      <Trophy
                        className="float-y pointer-events-none absolute -right-5 -top-5 size-36 text-primary opacity-[0.06]"
                        aria-hidden
                      />
                    )}
                    <div>
                      <div className="relative flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground">
                        <div className="flex flex-wrap items-center gap-2">
                          <span style={{ color: toneVar(a.tone) }}>{a.category}</span>
                          {a.when && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{a.when}</span>
                            </>
                          )}
                        </div>
                        <span className="tabular-nums text-primary">
                          0{idx + 1} / 0{total}
                        </span>
                      </div>

                      <h3 className="relative mt-4 font-serif text-2xl font-semibold leading-tight tracking-[-0.015em] text-foreground sm:text-4xl">
                        {a.title}
                      </h3>
                      <p className="relative mt-1.5 font-sans text-sm font-medium text-primary sm:text-base">{a.result}</p>
                      <p className="relative mt-0.5 text-xs text-faint">{a.org}</p>
                    </div>

                    <ul className="relative mt-4 grid gap-2.5 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
                      {a.points.map((p) => (
                        <li key={p} className="flex gap-2 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </div>
              );
            })}
          </div>

          <p className="pointer-events-none absolute bottom-3 left-1/2 z-30 w-full -translate-x-1/2 px-4 text-center font-mono text-[10px] tracking-[0.16em] text-faint">
            Use ↑ / ↓ arrow keys, drag vertically, or click blades to spin
          </p>
        </div>
      </div>
      </div>
    </Section>
  );
}

/* ---------- Olympiads ---------- */
function GradeExplorer() {
  const [active, setActive] = useState(0);
  const g = olympiadGrades[active] ?? olympiadGrades[0];
  if (!g) return null;
  const c = toneVar(g.tone);
  return (
    <div className="grade-explorer">
      <Surface mode="medals" focus={active} />
      <div role="tablist" aria-label="Olympiads by grade" className="grade-stage grid grid-cols-3 gap-3 sm:gap-6">
        {olympiadGrades.map((x, i) => {
          const on = i === active;
          return (
            <Button
              variant="ghost"
              key={x.grade}
              id={`grade-tab-${x.grade}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls="grade-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onKeyDown={(event) => {
                if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? olympiadGrades.length - 1
                      : (i + (event.key === "ArrowRight" ? 1 : -1) + olympiadGrades.length) % olympiadGrades.length;
                setActive(next);
                const grade = olympiadGrades[next];
                if (grade) document.getElementById(`grade-tab-${grade.grade}`)?.focus();
              }}
              className={`grade-monolith group ${on ? "is-active" : ""}`}
              style={toneStyle(x.tone)}
            >
              <span className="grade-orbit" aria-hidden>
                <span className="grade-orbit-coin">{x.grade === 5 ? "★" : x.grade === 6 ? "III" : "II"}</span>
              </span>
              <span className="grade-label font-mono text-xs text-faint">GRADE</span>
              <span className="grade-number">{x.grade}</span>
              <span className="grade-subjects font-mono">{x.awards.map((a) => a.name).join(" + ")}</span>
              <span className="grade-pedestal" aria-hidden />
            </Button>
          );
        })}
      </div>
      <div
        id="grade-panel"
        role="tabpanel"
        aria-labelledby={`grade-tab-${g.grade}`}
        tabIndex={0}
        key={g.grade}
        data-tilt-max="3"
        className="glass-card luxury-frame tilt-specular grade-pop grade-details relative overflow-hidden rounded-2xl p-7 md:p-9"
        style={toneStyle(g.tone)}
      >
        <span className="flash-sweep" aria-hidden="true" />
        <p className="relative font-mono text-xs uppercase tracking-[0.28em]" style={{ color: c }}>
          Grade {g.grade} · {g.headline}
        </p>
        <ul className="relative mt-6 grid gap-6 md:grid-cols-2">
          {g.awards.map((a, i) => (
            <li
              key={a.name + a.medal}
              className="grade-pop group border-t border-white/[0.08] pt-5 transition-transform duration-500 hover:-translate-y-0.5"
              style={{ animationDelay: `${120 + i * 120}ms` }}
            >
              <div className="flex items-center gap-4">
                <span
                  className="grade-medal grid size-14 shrink-0 place-items-center rounded-full border-2 text-2xl transition-transform duration-700 group-hover:rotate-[360deg] group-hover:scale-105"
                  style={{ borderColor: c, color: c }}
                  aria-hidden
                >
                  {a.medal.includes("Silver") ? "🥈" : a.medal.includes("Bronze") ? "🥉" : "★"}
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif text-2xl font-semibold text-foreground">{a.name}</h3>
                  <p className="text-xs text-faint">{a.full}</p>
                </div>
              </div>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em]" style={{ color: c }}>
                {a.medal}
              </p>
            </li>
          ))}
        </ul>
        <div className="relative mt-8 flex items-center gap-2" aria-hidden>
          {olympiadGrades.map((x, i) => (
            <span
              key={x.grade}
              className="h-1 flex-1 rounded-full transition-all duration-700"
              style={{ background: i <= active ? toneVar(x.tone) : "rgba(255,255,255,0.08)" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Olympiads() {
  const [activeRound, setActiveRound] = useState(2);
  const lq = olympiadTimeline.find((o) => o.title === "LogiQuids");
  return (
    <Section id="olympiads">
      <SectionHeading id="olympiads" index="04" eyebrow="Olympiads" tone="cyan" title="Grade by grade, medal by medal." />
      <Reveal>
        <GradeExplorer />
      </Reveal>
      {lq?.rounds && (
        <Reveal delay={120} className="mt-14">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h3 className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">
              {lq.title} · {lq.when}
            </h3>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{lq.medal}</span>
          </div>
          <p className="mt-2.5 max-w-2xl text-muted-foreground">{lq.body}</p>
          <div
            data-tilt-max="3"
            className="glass-card luxury-frame tilt-specular mt-5 max-w-2xl overflow-hidden rounded-2xl"
          >
            <div className="grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {lq.rounds.map((r, j) => {
                const isSelected = activeRound === j;
                return (
                  <button
                    key={r.label}
                    type="button"
                    onMouseEnter={() => setActiveRound(j)}
                    onClick={() => setActiveRound(j)}
                    className={`stat-cell relative p-5 text-left transition-colors duration-300 ${
                      isSelected ? "bg-[#E5C17B]/[0.07]" : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-300 ${
                        isSelected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <p
                      className={`font-serif text-3xl font-semibold leading-none tabular-nums transition-colors duration-300 ${
                        isSelected || j === 2 ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {r.value}
                    </p>
                    <p className="mt-2 text-xs text-faint">{r.label}</p>
                  </button>
                );
              })}
            </div>
            <div className="h-[2px] w-full bg-white/[0.06]" aria-hidden="true">
              <div
                className="h-full bg-gradient-to-r from-[#B89867] via-[#E5C17B] to-[#F3DFB3] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ width: `${((activeRound + 1) / lq.rounds.length) * 100}%` }}
              />
            </div>
          </div>
        </Reveal>
      )}
    </Section>
  );
}

/* ---------- Chess ---------- */
export function Chess() {
  const [activeTournament, setActiveTournament] = useState(0);

  return (
    <Section id="chess" className="overflow-hidden">
      <SectionHeading
        id="chess"
        index="05"
        eyebrow="Chess"
        tone="orange"
        title={
          <>
            Sixty-four squares, <span className="italic text-primary">thousands of games.</span>
          </>
        }
        intro="Over-the-board results, a long online record and the communities built around the game."
      />

      <div
        data-tilt-max="3"
        className="glass-card luxury-frame tilt-specular grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4"
      >
        {chessStats.map((s, i) => (
          <Reveal key={s.label} delay={i * 75} className="stat-cell group p-6 md:p-8">
            <p className="font-serif text-[clamp(2.25rem,3.6vw,3.1rem)] font-semibold leading-none tabular-nums text-primary transition-transform duration-500 ease-out group-hover:-translate-y-0.5">
              <CountUp value={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-3 text-sm font-medium text-foreground">{s.label}</p>
            <p className="mt-1 text-xs text-faint">{s.note}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-12 grid items-start gap-[clamp(1.75rem,3.2vw,3rem)] lg:grid-cols-[minmax(0,clamp(380px,42vw,540px))_minmax(0,1fr)]">
        <Reveal className="w-full min-w-0">
          <ChessBoard />
        </Reveal>
        <Reveal delay={120}>
          <div data-tilt-max="3.5" className="glass-card luxury-frame tilt-specular rounded-2xl p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">Tournament results</h3>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
                0{activeTournament + 1} / 0{chessResults.length}
              </span>
            </div>
            <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {chessResults.map((r, idx) => {
                const isSelected = activeTournament === idx;
                return (
                  <li
                    key={r.title + r.result}
                    onMouseEnter={() => setActiveTournament(idx)}
                    onClick={() => setActiveTournament(idx)}
                    className={`group relative grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 transition-all duration-300 ${
                      isSelected ? "bg-[#E5C17B]/[0.05] pl-3.5 pr-2" : "hover:pl-2"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-2 left-0 w-[2px] rounded-full bg-primary transition-opacity duration-300 ${
                        isSelected ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-sans text-base font-semibold text-foreground">{r.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{r.result}</p>
                    </div>
                    <span
                      className={`font-serif text-3xl font-semibold tabular-nums text-primary transition-transform duration-300 ${
                        isSelected ? "scale-110" : "group-hover:scale-105"
                      }`}
                    >
                      {r.count}
                    </span>
                  </li>
                );
              })}
            </ul>
            <blockquote className="mt-7 rounded-xl border border-white/[0.08] bg-[#070709]/65 px-5 py-4 text-base font-light leading-relaxed text-muted-foreground">
              Represented <span className="font-medium text-foreground">{profile.school}</span> on its chess team for
              five consecutive years, from Grade 4 through Grade 8.
            </blockquote>
            <p className="mt-4 text-xs text-faint">
              Online podium finishes are from Chess.com tournaments, not official over-the-board titles.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- Leadership (Section 06 — True 4-Faced 3D Obsidian Architectural Cube + Isometric Metric Pillars) ---------- */
export function Leadership() {
  const total = leadership.length; // 4 milestones -> 4 orthogonal faces of a solid 3D architectural cube
  const [cubeStep, setCubeStep] = useState(0);
  const [flashTick, setFlashTick] = useState(0);
  const [dragDeg, setDragDeg] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hoverTilt, setHoverTilt] = useState({ rx: -4.5, ry: 0 });
  const dragStartX = useRef<number | null>(null);

  if (total === 0) return null;

  const activeIndex = ((cubeStep % total) + total) % total;
  const pillarHeights = [82, 96, 114, 88];

  const spinBy = (delta: number) => {
    if (delta === 0) return;
    setCubeStep((prev) => prev + delta);
    setFlashTick((t) => t + 1);
  };

  const selectMilestone = (targetIdx: number) => {
    const current = ((cubeStep % total) + total) % total;
    if (targetIdx === current) return;
    let diff = targetIdx - current;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    spinBy(diff);
  };

  const handleCubeKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      spinBy(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      spinBy(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectMilestone(0);
    } else if (event.key === "End") {
      event.preventDefault();
      selectMilestone(total - 1);
    }
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    dragStartX.current = event.clientX;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (dragStartX.current !== null) {
      const dx = event.clientX - dragStartX.current;
      setDragDeg(Math.max(-68, Math.min(68, dx * 0.28)));
      return;
    }
    if (rect.width > 0 && rect.height > 0) {
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      setHoverTilt({ rx: -4.5 - ny * 7.5, ry: nx * 9 });
    }
  };

  const finishCubeDrag = () => {
    if (dragStartX.current === null) return;
    const settled = dragDeg;
    dragStartX.current = null;
    setDragging(false);
    setDragDeg(0);
    if (settled < -16) spinBy(1);
    else if (settled > 16) spinBy(-1);
  };

  const cubeYaw = -cubeStep * 90 + dragDeg + (dragging ? 0 : hoverTilt.ry);
  const cubePitch = dragging ? -5.5 : hoverTilt.rx;

  return (
    <Section id="leadership" className="overflow-x-clip">
      <SectionHeading
        id="leadership"
        index="06"
        eyebrow="Leadership"
        tone="gold"
        title="Bringing people together, at scale."
        intro="Starting communities, running leagues and leading a bloc in debate."
      />

      {/* 3D Isometric Four-Pillar Architectural Metric Plinths */}
      <Reveal className="mb-12">
        <div
          role="tablist"
          aria-label="Select leadership milestone"
          className="pillar-skyline grid grid-cols-2 items-end gap-4 sm:grid-cols-4 sm:gap-5"
        >
          {leadership.map((item, idx) => {
            const selected = activeIndex === idx;
            const plinthHeight = pillarHeights[idx] ?? 88;
            return (
              <button
                key={item.name}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectMilestone(idx)}
                style={{ minHeight: `${plinthHeight + 34}px` }}
                className={`pillar-plinth group relative flex flex-col justify-between rounded-xl border p-4 text-left ${
                  selected
                    ? "is-active border-primary/60 bg-gradient-to-b from-[#E5C17B]/16 via-[#16151c]/92 to-[#0d0d12]/95"
                    : "border-white/[0.08] bg-[#0e0e13]/80 hover:border-primary/35"
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em]">
                  <span className="text-primary">{item.no}</span>
                  <span className="truncate text-faint">{item.role}</span>
                </div>
                <div className="mt-3">
                  <p className="font-serif text-2xl font-semibold leading-none tabular-nums text-primary sm:text-3xl">
                    {item.metric}
                  </p>
                  <p className="mt-1.5 truncate font-sans text-xs font-medium text-foreground/90">{item.name}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* True 4-Faced Solid 3D Obsidian Architectural Cube on a Luminous 3D Turntable */}
      <div
        role="region"
        aria-label="Leadership 3D rotating cube"
        tabIndex={0}
        onKeyDown={handleCubeKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishCubeDrag}
        onPointerCancel={finishCubeDrag}
        onPointerLeave={() => {
          if (!dragging) setHoverTilt({ rx: -4.5, ry: 0 });
        }}
        className={`monolith-cube-stage relative mx-auto flex flex-col items-center justify-center focus-visible:outline-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          className={`monolith-cube relative ${dragging ? "is-dragging" : ""}`}
          style={
            {
              "--cube-yaw": `${cubeYaw}deg`,
              "--cube-pitch": `${cubePitch}deg`,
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
                  className={`monolith-wall luxury-frame relative grid h-full content-center gap-6 overflow-hidden rounded-2xl p-6 sm:p-8 md:grid-cols-[1.4fr_1fr] md:gap-8 md:p-10 ${
                    isFront ? "card-spotlight-active luxury-pulse-border" : ""
                  }`}
                >
                  {isFront && <span key={flashTick} className="flash-sweep" aria-hidden="true" />}
                  <div className="flex flex-col justify-center">
                    <p className="mb-3 font-mono text-[11px] tracking-[0.18em] text-faint">
                      Face {l.no} · <span style={{ color: toneVar(l.tone) }}>{l.role}</span>
                    </p>
                    <h3 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">{l.name}</h3>
                    <p className="mt-3.5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {l.body}
                    </p>
                  </div>
                  <div className="flex flex-col justify-center border-t border-white/[0.08] pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0 md:text-right">
                    <p className="font-serif text-[clamp(2.65rem,5vw,4.35rem)] font-semibold leading-none tabular-nums text-primary">
                      {l.metric}
                    </p>
                    <p className="mt-2.5 text-sm text-faint">{l.metricLabel}</p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Synchronized Tilted 3D Compass Turntable Ring Underneath the Cube */}
        <div className="turntable-floor pointer-events-none" aria-hidden="true">
          <div
            className="turntable-ring"
            style={{ "--turntable-rot": `${cubeStep * 90 - dragDeg}deg` } as CSSProperties}
          >
            <span className="turntable-mark turntable-mark-0">I</span>
            <span className="turntable-mark turntable-mark-90">II</span>
            <span className="turntable-mark turntable-mark-180">III</span>
            <span className="turntable-mark turntable-mark-270">IV</span>
          </div>
        </div>
      </div>

      {/* Architectural Cube Turntable Control — Clean Next Face Action */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <div className="flex items-center justify-center gap-4">
          <span className="font-mono text-[11px] tabular-nums tracking-[0.2em] text-muted-foreground">
            <span className="text-primary">0{activeIndex + 1}</span> / 0{total}
          </span>
          <button
            type="button"
            onClick={() => spinBy(1)}
            className="btn-gold-glass ripple magnetic group inline-flex h-11 items-center gap-2.5 whitespace-nowrap rounded-full px-6 font-mono text-xs tracking-[0.16em]"
          >
            <span>Next Face</span>
            <ArrowRight
              className="size-4 text-primary transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
        <p className="font-mono text-[10px] tracking-[0.18em] text-faint">
          Click Next Face, select a pillar, or drag the cube to inspect
        </p>
      </div>
    </Section>
  );
}

/* ---------- Future Projects ---------- */
export function Projects() {
  return (
    <Section id="projects">
      <SectionHeading
        id="projects"
        index="08"
        eyebrow="Future Projects"
        title="What's next is still being built."
        intro="New projects will appear here as they ship."
      />
      <Reveal>
        <div
          data-tilt-max="3"
          className="glass-card luxury-frame tilt-specular group relative grid place-items-center overflow-hidden rounded-2xl border-dashed px-6 py-24 text-center"
        >
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            style={{ background: "radial-gradient(600px circle at 50% 50%, rgba(212, 175, 55, 0.12), transparent 70%)" }}
            aria-hidden
          />
          <span className="pointer-events-none absolute size-52 rounded-full border border-[#E5C17B]/[0.1] transition-transform duration-1000 group-hover:scale-110" aria-hidden />
          <span className="pointer-events-none absolute size-36 rounded-full border border-dashed border-[#E5C17B]/[0.18] spin-slow" aria-hidden />
          <span className="relative grid size-16 place-items-center rounded-full border border-white/[0.12] bg-[#070709]/80 shadow-[0_0_24px_rgba(212,175,55,0.18)] transition-all duration-700 group-hover:rotate-180 group-hover:scale-110 group-hover:border-primary/60">
            <Plus className="size-6 text-primary" aria-hidden />
          </span>
          <p className="relative mt-6 font-serif text-2xl font-semibold text-foreground sm:text-3xl">Coming soon</p>
          <p className="relative mt-2 font-mono text-xs uppercase tracking-[0.22em] text-faint">Empty slot · reserved</p>
        </div>
      </Reveal>
    </Section>
  );
}

/* ---------- Beyond Academics (Section 07 — 3D Fanned Card Deck ONLY, Arrow-Key Controlled) ---------- */
function BeyondIcon({ icon }: { icon: BeyondActivity["icon"] }) {
  const cls = "lift-icon size-6 text-primary";
  switch (icon) {
    case "users":
      return <Users className={cls} aria-hidden />;
    case "trophy":
      return <Trophy className={cls} aria-hidden />;
    case "palette":
      return <Palette className={cls} aria-hidden />;
    case "flask":
      return <FlaskConical className={cls} aria-hidden />;
    case "landmark":
      return <Landmark className={cls} aria-hidden />;
  }
}

export function Beyond() {
  const [deckIndex, setDeckIndex] = useState(0);
  const [flashTick, setFlashTick] = useState(0);
  const sectionHostRef = useRef<HTMLDivElement>(null);
  const total = beyondActivities.length;

  const goToCard = (next: number) => {
    const wrapped = (next + total) % total;
    setDeckIndex(wrapped);
    setFlashTick((t) => t + 1);
  };

  // Global ArrowLeft / ArrowRight support whenever Section 07 is visible in viewport
  useEffect(() => {
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable ||
          target.closest('[role="tablist"]') ||
          target.closest(".drum-stage") ||
          target.closest(".monolith-cube-stage") ||
          target.closest(".monogram-surface"))
      ) {
        return;
      }
      const host = sectionHostRef.current;
      if (!host) return;
      const rect = host.getBoundingClientRect();
      // Only intercept window arrow keys when Section 07 is actively on screen (or deck is focused)
      const isFocusedInside = host.contains(document.activeElement);
      const vh = window.innerHeight || 800;
      const isInViewport = rect.height > 0 && rect.top < vh * 0.72 && rect.bottom > vh * 0.28;
      if (!isFocusedInside && !isInViewport) return;

      event.preventDefault();
      setDeckIndex((prev) => (prev + (event.key === "ArrowRight" ? 1 : -1) + total) % total);
      setFlashTick((t) => t + 1);
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
  }, [total]);

  const handleDeckKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      goToCard(deckIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      goToCard(deckIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      event.stopPropagation();
      goToCard(0);
    } else if (event.key === "End") {
      event.preventDefault();
      event.stopPropagation();
      goToCard(total - 1);
    }
  };

  return (
    <Section id="beyond" className="overflow-x-clip">
      <div ref={sectionHostRef}>
        <SectionHeading
          id="beyond"
          index="07"
          eyebrow="Beyond Academics"
          tone="purple"
          title="Debate tables and basketball courts."
        />

        {/* Interactive 3D Fanned Card Deck (Only layout — Arrow-Key & Click Controlled) */}
        <div
          role="region"
          aria-label="Beyond Academics 3D card deck"
          tabIndex={0}
          onKeyDown={handleDeckKeyDown}
          className="overflow-x-clip py-2 focus-visible:outline-none"
        >
          <div className="deck-stage relative mx-auto flex h-[clamp(395px,46vh,470px)] max-w-5xl items-center justify-center">
            {beyondActivities.map((item, idx) => {
              let offset = idx - deckIndex;
              if (offset > Math.floor(total / 2)) offset -= total;
              if (offset < -Math.floor(total / 2)) offset += total;
              const absOffset = Math.abs(offset);
              const isFront = offset === 0;
              const opacity = absOffset > 2 ? 0 : Math.max(0.3, 1 - absOffset * 0.31);

              return (
                <div
                  key={item.id}
                  onClick={() => goToCard(idx)}
                  style={
                    {
                      "--deck-offset": offset,
                      "--deck-abs": absOffset,
                      opacity,
                      zIndex: 20 - absOffset,
                      pointerEvents: absOffset > 2 ? "none" : "auto",
                    } as CSSProperties
                  }
                  className="deck-slot absolute w-[clamp(272px,82vw,520px)] cursor-pointer"
                >
                  <article
                    style={toneStyle(item.tone)}
                    data-tilt-max={isFront ? "5" : "0"}
                    className={`glass-card luxury-frame relative overflow-hidden rounded-2xl p-7 sm:p-9 ${
                      isFront ? "tilt-specular card-spotlight-active luxury-pulse-border" : "hover:border-primary/40"
                    }`}
                  >
                    {isFront && <span key={flashTick} className="flash-sweep" aria-hidden="true" />}
                    {item.id === "basketball" && (
                      <svg
                        viewBox="0 0 200 200"
                        className="pointer-events-none absolute -bottom-16 -right-16 size-56 text-primary opacity-[0.07]"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        aria-hidden
                      >
                        <circle cx="100" cy="100" r="90" />
                        <path d="M10 100 H190 M100 10 V190" />
                        <path d="M36 36 C70 70 70 130 36 164 M164 36 C130 70 130 130 164 164" />
                      </svg>
                    )}
                    <div className="relative flex items-center justify-between gap-3">
                      <BeyondIcon icon={item.icon} />
                      <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                        0{idx + 1} / 0{total}
                      </span>
                    </div>
                    <h3 className="relative mt-6 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
                      {item.title}
                    </h3>
                    <p className="relative mt-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-primary/90">
                      {item.subtitle}
                    </p>
                    <p className="relative mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base">{item.body}</p>
                    {item.tags && item.tags.length > 0 && (
                      <ul className="relative mt-6 flex flex-wrap gap-2">
                        {item.tags.map((t) => (
                          <li key={t}>
                            <Pill>{t}</Pill>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous Beyond Academics card"
                onClick={() => goToCard(deckIndex - 1)}
                className="btn-gold-glass ripple grid size-10 place-items-center rounded-full"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2" role="tablist" aria-label="Select Beyond Academics card">
                {beyondActivities.map((item, idx) => {
                  const selected = idx === deckIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={item.title}
                      onClick={() => goToCard(idx)}
                      className={`h-2 rounded-full transition-all duration-400 ${
                        selected
                          ? "w-8 bg-primary shadow-[0_0_14px_rgba(229,193,123,0.65)]"
                          : "w-2 bg-white/20 hover:bg-white/45"
                      }`}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="Next Beyond Academics card"
                onClick={() => goToCard(deckIndex + 1)}
                className="btn-gold-glass ripple grid size-10 place-items-center rounded-full"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
              ← / → Arrow keys or click side cards to rotate
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] px-[var(--gutter-x)] py-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="flex items-center gap-5">
          <BrandMark decorative className="w-11 shrink-0" />
          <div>
            <p className="font-serif text-2xl font-semibold text-foreground">{profile.name}</p>
            <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-primary">{branding.tagline}</p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-xs font-mono uppercase tracking-[0.2em] text-faint">
          <span>{profile.city}</span>
          <a href="#home" className="ripple transition-colors hover:text-primary">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
