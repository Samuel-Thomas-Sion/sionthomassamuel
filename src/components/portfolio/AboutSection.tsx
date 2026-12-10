import { memo, useState, type CSSProperties } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { aboutBio, aboutPillars, profile, stackProofs, techStack } from "@/data/portfolio";
import { inertialScrollToId } from "@/lib/scrollPhysics";
import { soundEngine } from "@/lib/sound";
import { PipelineVisualizer } from "./PipelineVisualizer";
import { ProjectShowcase } from "./ProjectShowcase";
import { Reveal, Scramble, Section, SectionHeading, Typewriter, WordRise } from "./shared";

/* ---------- Section 02: About & Featured Work (2-Column Luxury Bento Grid) ---------- */
export const About = memo(function About() {
  const [activePillar, setActivePillar] = useState(0);
  const [activeTech, setActiveTech] = useState<string | null>(null);

  return (
    <Section id="about">
      <SectionHeading
        id="about"
        index="02"
        eyebrow="About & Featured Work"
        title={
          <>
            <WordRise text="A student who builds," />{" "}
            <span className="italic text-muted-foreground">
              <WordRise text="competes and organises." baseDelay={240} />
            </span>
          </>
        }
      />

      {/* Primary 2-Column Luxury Bento Grid: Bio + 3 Pillars (Left) | Interactive 2-Tab Showcase (Right) */}
      <div className="about-layout grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
        {/* Left Bento Column: Biography Card + 3 Pillars Strip */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Reveal variant="slide-left" className="flex-1">
            <div
              data-tilt-max="2.5"
              className="glass-card bento-spotlight luxury-frame luxury-corners tilt-specular flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8"
            >
              <span className="flash-sweep" aria-hidden="true" />
              <div className="relative z-10 space-y-5 text-base font-light leading-relaxed text-muted-foreground">
                <p
                  className="stagger-child font-mono text-[11px] uppercase tracking-[0.24em] text-primary"
                  style={{ "--i": 0 } as CSSProperties}
                >
                  <Typewriter text={`Profile · ${profile.city}`} speed={24} delay={120} caret={true} />
                </p>
                <p className="stagger-child" style={{ "--i": 1 } as CSSProperties}>
                  <span className="float-left mr-3 mt-1 font-serif text-6xl font-semibold leading-[0.8] text-primary transition-transform duration-200 hover:scale-110">
                    I
                  </span>
                  'm {profile.firstName}
                  {profile.age ? `, ${profile.age},` : ""} a student at{" "}
                  <span className="font-medium text-foreground">{profile.school}</span> in {profile.city}.{" "}
                  {aboutBio.lead}
                </p>
                <p className="stagger-child" style={{ "--i": 2 } as CSSProperties}>
                  I led my team to first place at the HridhAi Hackathon 2026 by building its backend and a retrieval-based
                  knowledge base. Before that, I built and launched club software for Chess.com that found 18 clients in
                  two days.
                </p>
                <p className="stagger-child" style={{ "--i": 3 } as CSSProperties}>
                  Away from the keyboard I’ve represented my school in chess for five years, competed in science and
                  logic olympiads, and served as a bloc leader at Model UN.
                </p>
              </div>
            </div>
          </Reveal>

          {/* 3 Pillars Bento Strip + Evidence Readout */}
          <Reveal variant="pop" delay={90}>
            <div className="space-y-3">
              <div
                data-tilt-max="2.5"
                className="glass-card bento-spotlight luxury-frame tilt-specular relative grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-2xl text-center min-[420px]:grid-cols-3 min-[420px]:divide-x min-[420px]:divide-y-0"
              >
                <span className="flash-sweep" aria-hidden="true" />
                {aboutPillars.map((pillar, idx) => {
                  const isSelected = activePillar === idx;
                  return (
                    <button
                      key={pillar.label}
                      type="button"
                      aria-pressed={isSelected}
                      onMouseEnter={() => setActivePillar(idx)}
                      onClick={() => setActivePillar(idx)}
                      data-cursor="VIEW"
                      style={{ "--i": idx, "--stagger-base": "90ms", "--stagger-step": "75ms" } as CSSProperties}
                      className={`stagger-child stat-cell tactile-surface ripple group relative z-10 cursor-pointer p-5 text-center transition-[transform,background-color] duration-200 active:scale-[0.97] sm:p-6 ${
                        isSelected ? "bg-[#E2C07D]/[0.07]" : "hover:bg-[#E2C07D]/[0.04]"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-200 ${
                          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-75"
                        }`}
                      />
                      <p className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-faint transition-colors group-hover:text-primary">
                        <Scramble text={pillar.num} />
                      </p>
                      <p
                        className="mt-2 font-sans text-sm font-semibold transition-transform duration-200 group-hover:-translate-y-0.5 sm:text-base"
                        style={{ color: `var(--${pillar.tone})` }}
                      >
                        {pillar.label}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">{pillar.detail}</p>
                    </button>
                  );
                })}
              </div>

              {aboutPillars[activePillar] && (
                <div
                  aria-live="polite"
                  className="flex flex-col justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#08080D]/90 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <p className="text-xs font-light leading-relaxed text-muted-foreground">
                    <span className="mr-2 font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
                      {aboutPillars[activePillar].num} · {aboutPillars[activePillar].label}
                    </span>
                    {aboutPillars[activePillar].evidence}
                  </p>
                  <a
                    href={`#${aboutPillars[activePillar].target}`}
                    data-cursor="EXPLORE"
                    data-sound-own="true"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                      e.preventDefault();
                      soundEngine.playMechanicalSwitch();
                      inertialScrollToId(aboutPillars[activePillar]!.target);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-primary transition-colors hover:text-[#FFF2CE]"
                  >
                    <span>{aboutPillars[activePillar].targetLabel}</span>
                    <ArrowUpRight className="size-3" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </Reveal>
        </div>

        {/* Right Bento Column: Interactive 2-Tab Showcase */}
        <Reveal variant="slide-right" delay={115} className="lg:col-span-7">
          <ProjectShowcase />
        </Reveal>

        {/* Full-Width Interactive 4-Stage Multi-Agent Engineering Pipeline */}
        <Reveal variant="pop" delay={135} className="lg:col-span-12">
          <PipelineVisualizer />
        </Reveal>

        {/* Full-Width Lower Bento Bar: Stack · by real use (Interactive Stack -> Proof Cross-Highlighter) */}
        <Reveal variant="pop" delay={150} className="lg:col-span-12">
          <div className="glass-card bento-spotlight luxury-frame about-stack relative overflow-hidden rounded-2xl p-6 sm:p-8">
            <span className="flash-sweep" aria-hidden="true" />
            <div className="relative z-10 mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/[0.08] pb-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
                  <Typewriter text="Stack · by real use" speed={24} delay={120} caret={true} />
                </p>
                <span className="font-mono text-[11px] tracking-[0.12em] text-muted-foreground">
                  Click any tool to inspect where it shipped.
                </span>
              </div>
              <p className="text-xs text-faint">Grouped by how each was used, not by claimed expertise.</p>
            </div>
            <div className="relative z-10 grid gap-6 md:grid-cols-2 md:gap-8">
              {techStack.map((g, gIdx) => (
                <div
                  key={g.group}
                  className="stagger-child"
                  style={{ "--i": gIdx, "--stagger-base": "90ms", "--stagger-step": "80ms" } as CSSProperties}
                >
                  <div className="mb-3 flex items-center gap-3">
                    <h3 className="font-sans text-sm font-semibold text-foreground">{g.group}</h3>
                    <span className="h-px flex-1 bg-white/[0.08]" />
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((it, itemIdx) => {
                      const isSelected = activeTech === it;
                      return (
                        <li
                          key={it}
                          className="stagger-child"
                          style={
                            {
                              "--i": gIdx * 3 + itemIdx,
                              "--stagger-base": "140ms",
                              "--stagger-step": "38ms",
                            } as CSSProperties
                          }
                        >
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setActiveTech((prev) => (prev === it ? null : it))}
                            data-cursor="INSPECT"
                            className={`btn-champagne interactive-chip magnetic ripple cursor-pointer rounded-md border px-3 py-1.5 text-left font-mono text-xs transition-[transform,color,border-color,background-color] duration-150 hover:-translate-y-0.5 active:scale-95 ${
                              isSelected
                                ? "border-[#E2C07D]/85 bg-[#E2C07D]/[0.16] text-primary shadow-[0_0_20px_-4px_rgba(226,192,125,0.55)]"
                                : "border-white/[0.1] bg-[#08080C]/90 text-foreground/90 hover:border-primary/60 hover:text-primary"
                            }`}
                          >
                            {it}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {/* Live Stack -> Proof Readout Panel */}
            {activeTech && stackProofs[activeTech] && (
              <div
                role="region"
                aria-label="Selected technology proof"
                aria-live="polite"
                className="prologue-sheet relative z-10 mt-6 flex flex-col justify-between gap-4 rounded-xl border border-[#E2C07D]/45 bg-gradient-to-r from-[#16120B]/94 via-[#0C0B10]/94 to-[#08080C]/95 px-5 py-4 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs">
                    <span className="font-semibold text-primary">{activeTech}</span>
                    <span className="text-white/25" aria-hidden="true">
                      →
                    </span>
                    <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      {stackProofs[activeTech].project}
                    </span>
                  </div>
                  <p className="text-sm font-light leading-relaxed text-[#E4E4E7]">
                    {stackProofs[activeTech].outcome}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTech(null)}
                  data-cursor="CLOSE"
                  className="btn-gold-glass ripple magnetic inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 self-start whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-primary sm:self-center"
                >
                  <span>Clear</span>
                  <X className="size-3.5 text-primary" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </Section>
  );
});
