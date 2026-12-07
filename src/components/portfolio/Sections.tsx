import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Surface } from "@/components/experience/Surface";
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
  chessResults,
  chessStats,
  olympiadTimeline,
  olympiadGrades,
  profile,
  socialLinks,
  techStack,
  type BeyondActivity,
} from "@/data/portfolio";
import { ChessBoard } from "./ChessBoard";
import { LeadershipCube } from "./LeadershipCube";
import { ProjectShowcase } from "./ProjectShowcase";
import { CountUp, Reveal, Section, SectionCrosshairs, SectionHeading, toneStyle, toneVar } from "./shared";

/* ---------- Section 02: About & Featured Work (2-Column Luxury Bento Grid) ---------- */
export const About = memo(function About() {
  return (
    <Section id="about">
      <SectionHeading
        id="about"
        index="02"
        eyebrow="About & Featured Work"
        title={
          <>
            A student who builds, <span className="italic text-muted-foreground">competes and organises.</span>
          </>
        }
      />

      {/* Primary 2-Column Luxury Bento Grid: Bio + 3 Pillars (Left) | Interactive 2-Tab Showcase (Right) */}
      <div className="about-layout grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left Bento Column: Biography Card + 3 Pillars Strip */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Reveal className="flex-1">
            <div
              data-tilt-max="2.5"
              className="glass-card bento-spotlight luxury-frame tilt-specular flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8"
            >
              <div className="relative z-10 space-y-5 text-base font-light leading-relaxed text-muted-foreground">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary">
                  Profile · {profile.city}
                </p>
                <p>
                  <span className="float-left mr-3 mt-1 font-serif text-6xl font-semibold leading-[0.8] text-primary">
                    I
                  </span>
                  ’m {profile.firstName}
                  {profile.age ? `, ${profile.age},` : ""} a student at{" "}
                  <span className="font-medium text-foreground">{profile.school}</span> in {profile.city}. My work sits
                  where three interests meet: writing software, playing competitive chess and bringing people together
                  into communities.
                </p>
                <p>
                  I led my team to first place at the HridhAi Hackathon 2026 by building its backend and a retrieval-based
                  knowledge base. Before that, I built and launched club software for Chess.com that found 18 clients in
                  two days.
                </p>
                <p>
                  Away from the keyboard I’ve represented my school in chess for five years, competed in science and
                  logic olympiads, and served as a bloc leader at Model UN.
                </p>
              </div>
            </div>
          </Reveal>

          {/* 3 Pillars Bento Strip */}
          <Reveal delay={70}>
            <div
              data-tilt-max="2.5"
              className="glass-card bento-spotlight luxury-frame tilt-specular grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-2xl text-center min-[420px]:grid-cols-3 min-[420px]:divide-x min-[420px]:divide-y-0"
            >
              {[
                ["01", "Technology", "Building software", "gold"],
                ["02", "Strategy", "Chess & olympiads", "purple"],
                ["03", "Leadership", "Clubs & leagues", "cyan"],
              ].map(([num, label, detail, tone]) => (
                <div key={label} className="stat-cell relative z-10 p-5 sm:p-6">
                  <p className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-faint">{num}</p>
                  <p className="mt-2 font-sans text-sm font-semibold sm:text-base" style={{ color: `var(--${tone})` }}>
                    {label}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Right Bento Column: Interactive 2-Tab Showcase */}
        <Reveal delay={100} className="lg:col-span-7">
          <ProjectShowcase />
        </Reveal>

        {/* Full-Width Lower Bento Bar: Stack · by real use */}
        <Reveal delay={140} className="lg:col-span-12">
          <div className="glass-card bento-spotlight luxury-frame about-stack rounded-2xl p-6 sm:p-8">
            <div className="relative z-10 mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.08] pb-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">Stack · by real use</p>
              <p className="text-xs text-faint">Grouped by how each was used, not by claimed expertise.</p>
            </div>
            <div className="relative z-10 grid gap-6 md:grid-cols-3 md:gap-8">
              {techStack.map((g) => (
                <div key={g.group}>
                  <div className="mb-3 flex items-center gap-3">
                    <h3 className="font-sans text-sm font-semibold text-foreground">{g.group}</h3>
                    <span className="h-px flex-1 bg-white/[0.08]" />
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((it) => (
                      <li
                        key={it}
                        className="btn-champagne cursor-default rounded-md border border-white/[0.1] bg-[#08080C]/90 px-3 py-1.5 font-mono text-xs text-foreground/90 hover:-translate-y-0.5 hover:text-primary"
                      >
                        {it}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
});

/* ---------- Section 03: Achievements (Clean 5-Card Luxury Bento Grid — Top 5 Flagship Only) ---------- */
export const Achievements = memo(function Achievements() {
  const topFive = achievements.slice(0, 5);

  return (
    <Section id="achievements">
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
            <Reveal key={item.title} delay={idx * 45} className={colSpan}>
              <article
                data-tilt-max="3"
                data-cursor="VIEW"
                style={toneStyle(item.tone)}
                className={`glass-card bento-spotlight luxury-frame tilt-specular group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 ${
                  isPrimarySpotlight
                    ? "border-[#E2C07D]/30 bg-gradient-to-br from-[#17140E]/90 via-[#0F0F13]/85 to-[#0B0B0F]/90"
                    : ""
                }`}
              >
                <span className="flash-sweep" aria-hidden="true" />
                <div className="relative z-10">
                  {/* Quiet Unboxed Editorial Metadata Header */}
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
                    <span className="shrink-0 tabular-nums text-faint">0{idx + 1} / 05</span>
                  </div>

                  {/* Flagship Title & Result */}
                  <h3
                    className={`mt-5 font-serif font-semibold tracking-[-0.015em] text-foreground [text-wrap:balance] ${
                      isPrimarySpotlight ? "text-3xl sm:text-4xl" : "text-2xl sm:text-[1.75rem]"
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm font-medium text-primary sm:text-base">{item.result}</p>
                  <p className="mt-1 text-xs text-faint">{item.org}</p>
                </div>

                {/* Key Fact Points */}
                <ul
                  className={`relative z-10 mt-6 grid gap-2.5 border-t border-white/[0.08] pt-5 text-sm leading-relaxed text-muted-foreground ${
                    isPrimarySpotlight ? "sm:grid-cols-2 sm:gap-x-6" : "grid-cols-1"
                  }`}
                >
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1 shrink-0 rounded-full bg-primary/80"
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

/* ---------- Olympiads ---------- */
const GradeExplorer = memo(function GradeExplorer() {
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
              data-cursor="VIEW"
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
              className="grade-pop group border-t border-white/[0.08] pt-5 transition-transform duration-200 hover:-translate-y-0.5"
              style={{ animationDelay: `${80 + i * 80}ms` }}
            >
              <div className="flex items-center gap-4">
                <span
                  className="grade-medal grid size-13 shrink-0 place-items-center rounded-full border bg-[#0A0A0F] font-serif text-lg font-semibold tracking-wider transition-transform duration-200 group-hover:scale-105"
                  style={{ borderColor: c, color: c }}
                  aria-hidden
                >
                  {a.medal.includes("Silver") ? "II" : a.medal.includes("Bronze") ? "III" : "★"}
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
});

export const Olympiads = memo(function Olympiads() {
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
});

/* ---------- Chess (Synchronous wrapper for unit tests) ---------- */
export const Chess = memo(function Chess() {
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

      <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        <Reveal className="w-full min-w-0 lg:col-span-7">
          <ChessBoard />
        </Reveal>
        <Reveal delay={120} className="lg:col-span-5">
          <div
            data-tilt-max="3"
            className="glass-card bento-spotlight luxury-frame tilt-specular flex h-full flex-col justify-between rounded-2xl p-6 sm:p-8"
          >
            <div className="relative z-10">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">Tournament results</h3>
                <span className="font-mono text-[10px] tabular-nums uppercase tracking-[0.18em] text-faint">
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
                      className={`group relative grid cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-3 py-4 transition-colors duration-150 ${
                        isSelected ? "bg-[#E2C07D]/[0.07]" : "hover:bg-white/[0.025]"
                      }`}
                    >
                      <div
                        className={`min-w-0 transition-transform duration-150 ${
                          isSelected ? "translate-x-1" : "group-hover:translate-x-0.5"
                        }`}
                      >
                        <p className="font-sans text-base font-semibold text-foreground">{r.title}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">{r.result}</p>
                      </div>
                      <span
                        className={`font-serif text-3xl font-semibold tabular-nums text-primary transition-transform duration-150 ${
                          isSelected ? "scale-105" : "group-hover:scale-105"
                        }`}
                      >
                        {r.count}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="relative z-10 mt-7">
              <blockquote className="rounded-xl border border-white/[0.08] bg-[#070709]/65 px-5 py-4 text-base font-light leading-relaxed text-muted-foreground">
                Represented <span className="font-medium text-foreground">{profile.school}</span> on its chess team for
                five consecutive years, from Grade 4 through Grade 8.
              </blockquote>
              <p className="mt-4 text-xs text-faint">
                Online podium finishes are from Chess.com tournaments, not official over-the-board titles.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
});

/* ---------- Leadership (Section 06 — Centered Sticky Scroll-Pinned 4-Faced Cube) ---------- */
export const Leadership = memo(function Leadership() {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-h"
      className="relative scroll-mt-0 overflow-x-clip border-t border-white/[0.06]"
    >
      <SectionCrosshairs />
      <LeadershipCube />
    </section>
  );
});

/* ---------- Future Projects ---------- */
export const Projects = memo(function Projects() {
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
});

/* ---------- Beyond Academics (Section 07 — 3D Fanned Card Deck ONLY, Arrow-Key Controlled) ---------- */
const BeyondIcon = memo(function BeyondIcon({ icon }: { icon: BeyondActivity["icon"] }) {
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
                      <ul className="relative mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/[0.08] pt-4 font-mono text-[11px] tracking-[0.14em] text-muted-foreground">
                        {item.tags.map((t, tagIdx) => (
                          <li key={t} className="inline-flex items-center gap-3">
                            {tagIdx > 0 && (
                              <span className="text-primary/55" aria-hidden="true">
                                ·
                              </span>
                            )}
                            <span>{t}</span>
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
});

export const Footer = memo(function Footer() {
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
        <div className="flex flex-col items-start gap-3 md:items-end">
          {socialLinks.length > 0 && (
            <ul
              aria-label="External profiles"
              className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground"
            >
              {socialLinks.map((s, idx) => (
                <li key={s.label} className="inline-flex items-center gap-3">
                  {idx > 0 && (
                    <span className="text-primary/45" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="OPEN"
                    className="transition-colors duration-150 hover:text-primary"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-center gap-6 text-xs font-mono uppercase tracking-[0.2em] text-faint">
            <span>{profile.city}</span>
            <a href="#home" className="ripple transition-colors hover:text-primary">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
});
