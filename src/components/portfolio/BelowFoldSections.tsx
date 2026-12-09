import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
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
  olympiadTimeline,
  olympiadGrades,
  profile,
  socialLinks,
  type BeyondActivity,
} from "@/data/portfolio";
import { inertialScrollTo } from "@/lib/scrollPhysics";
import {
  Reveal,
  Scramble,
  Section,
  SectionHeading,
  Typewriter,
  toneStyle,
  toneVar,
} from "./shared";

/* ---------- Section 03: Achievements (Clean 5-Card Luxury Bento Grid — Top 5 Flagship Only) ---------- */
export const Achievements = memo(function Achievements() {
  const topFive = achievements.slice(0, 5);

  return (
    <Section id="achievements" className="below-fold-section">
      <SectionHeading
        id="achievements"
        index="03"
        eyebrow="Achievements"
        title="Five flagship results across code, olympiads and chess."
        intro="Selected headline honours only — no repeats from other sections."
      />

      <div
        role="region"
        aria-label="Top 5 flagship achievements"
        className="grid grid-cols-1 gap-5 md:grid-cols-6 lg:gap-6"
      >
        {topFive.map((item, idx) => {
          const isPrimarySpotlight = idx === 0;
          const isSecondarySpotlight = idx === 1;
          const colSpan = isPrimarySpotlight
            ? "md:col-span-6 lg:col-span-4"
            : isSecondarySpotlight
              ? "md:col-span-6 lg:col-span-2"
              : "md:col-span-3 lg:col-span-2";

          return (
            <Reveal key={item.title} variant={idx % 2 === 0 ? "pop" : "flip"} delay={idx * 85} className={colSpan}>
              <article
                data-tilt-max="3.2"
                data-cursor="VIEW"
                style={toneStyle(item.tone)}
                className={`glass-card bento-spotlight luxury-frame tilt-specular ripple group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-1.5 active:scale-[0.99] sm:p-8 ${
                  isPrimarySpotlight
                    ? "luxury-corners border-[#E2C07D]/36 bg-gradient-to-br from-[#19150E]/94 via-[#0F0F13]/92 to-[#0A0A0E]/95"
                    : ""
                }`}
              >
                <span className="flash-sweep" aria-hidden="true" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.2em]">
                    <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                      <span className="text-primary">{item.category}</span>
                      {item.when && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.when}</span>
                        </>
                      )}
                    </div>
                    <Scramble text={`0${idx + 1} / 05`} className="shrink-0 tabular-nums text-faint" />
                  </div>

                  <h3
                    className={`stagger-child mt-5 font-serif font-semibold tracking-[-0.015em] text-foreground transition-colors duration-200 group-hover:text-[#FFF8E8] [text-wrap:balance] ${
                      isPrimarySpotlight ? "text-3xl sm:text-4xl" : "text-2xl sm:text-[1.75rem]"
                    }`}
                    style={{ "--i": 0 } as CSSProperties}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm font-medium text-primary sm:text-base">
                    <Typewriter text={item.result} speed={22} delay={160 + idx * 60} caret={true} />
                  </p>
                  <p className="stagger-child mt-1 text-xs text-faint" style={{ "--i": 1 } as CSSProperties}>
                    {item.org}
                  </p>
                </div>

                <ul
                  className={`relative z-10 mt-6 grid gap-2.5 border-t border-white/[0.08] pt-5 text-sm leading-relaxed text-muted-foreground ${
                    isPrimarySpotlight ? "sm:grid-cols-2 sm:gap-x-6" : "grid-cols-1"
                  }`}
                >
                  {item.points.map((pt, ptIdx) => (
                    <li
                      key={pt}
                      style={{ "--i": ptIdx, "--stagger-base": "140ms", "--stagger-step": "55ms" } as CSSProperties}
                      className="stagger-row interactive-bullet flex items-start gap-2.5 rounded-lg px-1.5 py-0.5 -mx-1.5 transition-[transform,color,background-color] duration-150"
                    >
                      <span
                        aria-hidden="true"
                        className="interactive-bullet-dot mt-2 size-1.5 shrink-0 rounded-full bg-primary/80 transition-transform duration-150"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
});

/* ---------- Section 04: Olympiads ---------- */
const GradeExplorer = memo(function GradeExplorer() {
  const [active, setActive] = useState(0);
  const g = olympiadGrades[active] ?? olympiadGrades[0];
  if (!g) return null;
  const c = toneVar(g.tone);
  return (
    <div className="grade-explorer">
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
              data-cursor="VIEW"
              className={`stagger-child grade-monolith tactile-surface ripple group active:scale-[0.97] ${on ? "is-active" : ""}`}
              style={{ ...toneStyle(x.tone), "--i": i, "--stagger-base": "60ms", "--stagger-step": "85ms" } as CSSProperties}
            >
              <span className="grade-rank font-mono text-[11px] tracking-[0.22em] text-primary" aria-hidden="true">
                {x.grade === 5 ? "★" : x.grade === 6 ? "III" : "II"}
              </span>
              <span className="grade-label font-mono text-xs text-faint">GRADE</span>
              <span className="grade-number">{x.grade}</span>
              <span className="grade-subjects font-mono">{x.awards.map((a) => a.name).join(" + ")}</span>
              <span className="grade-pedestal" aria-hidden="true" />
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
          <Typewriter text={`Grade ${g.grade} · ${g.headline}`} triggerKey={g.grade} speed={22} delay={60} caret={true} />
        </p>
        <ul className="relative mt-6 grid gap-6 md:grid-cols-2">
          {g.awards.map((a, i) => (
            <li
              key={a.name + a.medal}
              className="grade-pop tactile-surface ripple group rounded-xl border border-white/[0.08] bg-[#0B0B10]/70 p-5 transition-[transform,border-color,background-color] duration-200 hover:-translate-y-1 hover:border-primary/45 hover:bg-[#12121A]/85"
              style={{ animationDelay: `${80 + i * 80}ms` }}
            >
              <div className="flex items-center gap-4">
                <span
                  className="grade-medal grid size-12 shrink-0 place-items-center rounded-xl border bg-[#0A0A0F] font-serif text-lg font-semibold tracking-wider transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3"
                  style={{ borderColor: c, color: c }}
                  aria-hidden="true"
                >
                  {a.medal.includes("Silver") ? "II" : a.medal.includes("Bronze") ? "III" : "★"}
                </span>
                <div className="min-w-0">
                  <h3 className="font-serif text-2xl font-semibold text-foreground transition-colors group-hover:text-primary">
                    {a.name}
                  </h3>
                  <p className="text-xs text-faint">{a.full}</p>
                </div>
              </div>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em]" style={{ color: c }}>
                {a.medal}
              </p>
            </li>
          ))}
        </ul>
        <div className="relative mt-8 flex items-center gap-2" aria-hidden="true">
          {olympiadGrades.map((x, i) => (
            <span
              key={x.grade}
              className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= active ? "progress-shimmer" : ""}`}
              style={{ background: i <= active ? toneVar(x.tone) : "rgba(255,255,255,0.08)" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
});

export const Olympiads = memo(function Olympiads() {
  const [activeRound, setActiveRound] = useState(2);
  const lq = olympiadTimeline.find((o) => o.title === "LogiQuids");
  return (
    <Section id="olympiads" className="below-fold-section">
      <SectionHeading id="olympiads" index="04" eyebrow="Olympiads" tone="cyan" title="Grade by grade, medal by medal." />
      <Reveal variant="pop">
        <GradeExplorer />
      </Reveal>
      {lq?.rounds && (
        <Reveal variant="slide-left" delay={120} className="mt-14">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h3 className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">
              {lq.title} · {lq.when}
            </h3>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
              <Typewriter text={lq.medal} speed={24} delay={160} caret={true} />
            </span>
          </div>
          <p className="mt-2.5 max-w-2xl text-muted-foreground">{lq.body}</p>
          <div
            data-tilt-max="3"
            className="glass-card luxury-frame tilt-specular relative mt-5 max-w-2xl overflow-hidden rounded-2xl"
          >
            <span className="flash-sweep" aria-hidden="true" />
            <div className="grid grid-cols-1 divide-y divide-white/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {lq.rounds.map((r, j) => {
                const isSelected = activeRound === j;
                return (
                  <button
                    key={r.label}
                    type="button"
                    aria-pressed={isSelected}
                    data-cursor="VIEW"
                    onMouseEnter={() => setActiveRound(j)}
                    onClick={() => setActiveRound(j)}
                    style={{ "--i": j, "--stagger-base": "100ms", "--stagger-step": "85ms" } as CSSProperties}
                    className={`stagger-child stat-cell tactile-surface ripple group relative cursor-pointer p-5 text-left transition-[transform,background-color] duration-200 active:scale-[0.98] ${
                      isSelected ? "bg-[#E5C17B]/[0.08]" : "hover:bg-[#E5C17B]/[0.04]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-300 ${
                        isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-65"
                      }`}
                    />
                    <p
                      className={`font-serif text-3xl font-semibold leading-none tabular-nums transition-transform duration-200 group-hover:-translate-y-0.5 ${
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
            <div className="h-[2px] w-full overflow-hidden bg-white/[0.06]" aria-hidden="true">
              <div
                className="progress-shimmer h-full w-full origin-left bg-gradient-to-r from-[#B89867] via-[#E5C17B] to-[#F3DFB3] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `scaleX(${(activeRound + 1) / lq.rounds.length})` }}
              />
            </div>
          </div>
        </Reveal>
      )}
    </Section>
  );
});

/* ---------- Section 08: Future Projects ---------- */
export const Projects = memo(function Projects() {
  const [pulseCount, setPulseCount] = useState(0);

  return (
    <Section id="projects" className="below-fold-section">
      <SectionHeading
        id="projects"
        index="08"
        eyebrow="Future Projects"
        title="What's next is still being built."
        intro="New projects will appear here as they ship."
      />
      <Reveal variant="pop">
        <div
          onClick={() => setPulseCount((c) => c + 1)}
          data-tilt-max="3.5"
          data-cursor="EXPLORE"
          className="glass-card bento-spotlight luxury-frame luxury-corners tilt-specular ripple group relative grid cursor-pointer place-items-center overflow-hidden rounded-2xl border-dashed px-6 py-24 text-center transition-transform duration-200 active:scale-[0.99]"
        >
          <span key={pulseCount} className="flash-sweep" aria-hidden="true" />
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: "radial-gradient(620px circle at 50% 48%, rgba(226, 192, 125, 0.16), transparent 68%)" }}
            aria-hidden="true"
          />
          <span
            className="beacon-float relative z-10 grid size-16 place-items-center rounded-2xl border border-[#E2C07D]/40 bg-[#07070B]/95 transition-[transform,border-color] duration-300 group-hover:rotate-90 group-hover:scale-110 group-hover:border-primary/85"
            aria-hidden="true"
          >
            <Plus className="size-6 text-primary" aria-hidden="true" />
          </span>
          <p
            className="stagger-child relative mt-6 font-serif text-2xl font-semibold text-foreground sm:text-3xl"
            style={{ "--i": 1 } as CSSProperties}
          >
            Coming soon
          </p>
          <p
            className="stagger-child relative mt-2 font-mono text-xs uppercase tracking-[0.22em] text-faint"
            style={{ "--i": 2 } as CSSProperties}
          >
            <Typewriter text="Empty slot · reserved" triggerKey={pulseCount} speed={26} delay={100} caret={true} />
          </p>
        </div>
      </Reveal>
    </Section>
  );
});

/* ---------- Section 07: Beyond Academics (3D Fanned Card Deck ONLY, Arrow-Key Controlled) ---------- */
const BeyondIcon = memo(function BeyondIcon({ icon }: { icon: BeyondActivity["icon"] }) {
  const cls = "lift-icon size-6 text-primary";
  switch (icon) {
    case "users":
      return <Users className={cls} aria-hidden="true" />;
    case "trophy":
      return <Trophy className={cls} aria-hidden="true" />;
    case "palette":
      return <Palette className={cls} aria-hidden="true" />;
    case "flask":
      return <FlaskConical className={cls} aria-hidden="true" />;
    case "landmark":
      return <Landmark className={cls} aria-hidden="true" />;
  }
});

export const Beyond = memo(function Beyond() {
  const [deckIndex, setDeckIndex] = useState(0);
  const [flashTick, setFlashTick] = useState(0);
  const sectionHostRef = useRef<HTMLDivElement>(null);
  const total = beyondActivities.length;

  const goToCard = useCallback(
    (next: number) => {
      const wrapped = (next + total) % total;
      setDeckIndex(wrapped);
      setFlashTick((t) => t + 1);
    },
    [total],
  );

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

  const handleDeckKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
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
    },
    [deckIndex, goToCard, total],
  );

  return (
    <Section id="beyond" className="below-fold-section overflow-x-clip">
      <div ref={sectionHostRef}>
        <SectionHeading
          id="beyond"
          index="07"
          eyebrow="Beyond Academics"
          tone="purple"
          title="Debate tables and basketball courts."
        />

        <Reveal variant="pop">
          <div
            role="region"
            aria-label="Beyond Academics 3D card deck"
            tabIndex={0}
            onKeyDown={handleDeckKeyDown}
            className="overflow-x-clip py-2 focus-visible:outline-none"
          >
            <div data-cursor="EXPLORE" className="deck-stage relative mx-auto flex h-[clamp(395px,46vh,470px)] max-w-5xl items-center justify-center">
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
                          aria-hidden="true"
                        >
                          <circle cx="100" cy="100" r="90" />
                          <path d="M10 100 H190 M100 10 V190" />
                          <path d="M36 36 C70 70 70 130 36 164 M164 36 C130 70 130 130 164 164" />
                        </svg>
                      )}
                      <div className="relative flex items-center justify-between gap-3">
                        <span className={isFront ? "icon-float inline-flex" : "inline-flex"}>
                          <BeyondIcon icon={item.icon} />
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-primary">
                          0{idx + 1} / 0{total}
                        </span>
                      </div>
                      <h3
                        key={isFront ? `title-${flashTick}` : "title-idle"}
                        style={{ "--i": 0 } as CSSProperties}
                        className={`relative mt-6 font-serif text-3xl font-semibold text-foreground sm:text-4xl ${
                          isFront ? "kinetic-pop" : ""
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p className="relative mt-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-primary/90">
                        <Typewriter
                          text={item.subtitle}
                          active={isFront}
                          triggerKey={`${item.id}-${flashTick}`}
                          speed={22}
                          delay={80}
                          caret={true}
                        />
                      </p>
                      <p
                        key={isFront ? `body-${flashTick}` : "body-idle"}
                        style={{ "--i": 1 } as CSSProperties}
                        className={`relative mt-5 text-sm leading-relaxed text-muted-foreground sm:text-base ${
                          isFront ? "kinetic-pop" : ""
                        }`}
                      >
                        {item.body}
                      </p>
                      {item.tags && item.tags.length > 0 && (
                        <ul className="relative mt-6 flex flex-wrap items-center gap-2 border-t border-white/[0.08] pt-4 font-mono text-[11px] tracking-[0.14em] text-muted-foreground">
                          {item.tags.map((t, tagIdx) => (
                            <li
                              key={isFront ? `${t}-${flashTick}` : t}
                              style={{ "--i": 2 + tagIdx } as CSSProperties}
                              className={`interactive-chip rounded-md border border-white/[0.08] bg-[#0B0B10]/85 px-2.5 py-1 transition-[transform,border-color,color] duration-150 hover:-translate-y-0.5 hover:border-primary/50 hover:text-primary ${
                                isFront ? "kinetic-pop" : ""
                              }`}
                            >
                              {t}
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
                  className="btn-gold-glass ripple magnetic grid size-10 place-items-center rounded-full active:scale-95"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1" role="tablist" aria-label="Select Beyond Academics card">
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
                        className="group inline-flex min-h-7 min-w-7 cursor-pointer items-center justify-center rounded-full px-1 active:scale-90"
                      >
                        <span
                          aria-hidden="true"
                          className={`block h-2 rounded-full transition-[transform,background-color] duration-300 ${
                            selected
                              ? "w-8 bg-primary shadow-[0_0_14px_rgba(229,193,123,0.65)]"
                              : "w-2 bg-white/25 group-hover:bg-white/50"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label="Next Beyond Academics card"
                  onClick={() => goToCard(deckIndex + 1)}
                  className="btn-gold-glass ripple magnetic grid size-10 place-items-center rounded-full active:scale-95"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
                ← / → Arrow keys or click side cards to rotate
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
});

export const Footer = memo(function Footer() {
  return (
    <footer className="below-fold-section border-t border-white/[0.07] px-[var(--gutter-x)] py-[clamp(2.5rem,5vw,4.5rem)]">
      <Reveal variant="pop">
        <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="stagger-child flex items-center gap-5" style={{ "--i": 0 } as CSSProperties}>
            <a
              href="#home"
              data-cursor="EXPLORE"
              aria-label={`${profile.name}, back to top`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                inertialScrollTo(0);
              }}
              className="magnetic ripple rounded-full p-1 transition-transform duration-200 hover:scale-110 active:scale-95"
            >
              <BrandMark decorative className="w-11 shrink-0" />
            </a>
            <div>
              <p className="font-serif text-2xl font-semibold text-foreground">{profile.name}</p>
              <p className="mt-1.5 font-mono text-[10px] tracking-[0.18em] text-primary">
                <Typewriter text={branding.tagline} speed={26} delay={120} caret={true} />
              </p>
            </div>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            {socialLinks.length > 0 && (
              <ul
                aria-label="External profiles"
                className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
              >
                {socialLinks.map((s, idx) => (
                  <li
                    key={s.label}
                    className="stagger-child"
                    style={{ "--i": idx + 1, "--stagger-base": "90ms", "--stagger-step": "55ms" } as CSSProperties}
                  >
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} profile`}
                      data-cursor="OPEN"
                      className="btn-champagne interactive-chip ripple inline-flex rounded-full border border-white/[0.08] bg-[#0B0B10]/85 px-3 py-1 transition-[transform,border-color,color] duration-150 hover:-translate-y-0.5 hover:border-primary/55 hover:text-primary active:scale-95"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <div
              className="stagger-child flex items-center gap-6 text-xs font-mono uppercase tracking-[0.2em] text-faint"
              style={{ "--i": socialLinks.length + 1 } as CSSProperties}
            >
              <span>{profile.city}</span>
              <a
                href="#home"
                aria-label="Scroll back to top"
                data-cursor="EXPLORE"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  inertialScrollTo(0);
                }}
                className="magnetic ripple rounded-full px-2.5 py-1 transition-colors hover:text-primary"
              >
                Back to top ↑
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </footer>
  );
});

export function BelowFoldGroupTop() {
  return (
    <>
      <Achievements />
      <Olympiads />
    </>
  );
}

export function BelowFoldGroupBottom() {
  return (
    <>
      <Beyond />
      <Projects />
      <Footer />
    </>
  );
}

export default BelowFoldGroupTop;
