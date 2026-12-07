import { lazy, memo, Suspense, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { chessResults, chessStats, profile } from "@/data/portfolio";
import {
  loadAchievementDrumChunk,
  loadChessBoardChunk,
  loadLeadershipCubeChunk,
} from "@/lib/idlePrefetch";
import { CountUp, Reveal, Section, SectionCrosshairs, SectionHeading } from "./shared";

const LazyAchievementDrum = lazy(loadAchievementDrumChunk);
const LazyChessBoard = lazy(loadChessBoardChunk);
const LazyLeadershipCube = lazy(loadLeadershipCubeChunk);

/** Exact-dimension skeleton matching Section 03's centered sticky scroll runway (0 CLS). */
function AchievementDrumSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading achievements showcase"
      className="scroll-runway scroll-runway-achievements"
    >
      <div className="scroll-sticky-stage">
        <div className="mx-auto flex w-full max-w-[var(--container-max)] flex-col">
          <div className="sticky-section-header">
            <SectionHeading
              id="achievements"
              index="03"
              eyebrow="Achievements"
              title="Results across code, competition and community."
              intro="Scroll through every milestone — each card rolls into view in sequence."
            />
          </div>
          <div className="mx-auto w-full max-w-[min(100%,900px)]">
            <div className="h-[clamp(410px,53vh,515px)] w-full rounded-3xl border border-white/[0.08] bg-[#09090d]/72" />
            <div className="mt-4 h-9 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Exact-dimension skeleton matching Section 05's interactive chessboard (0 CLS). */
function ChessBoardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading interactive chessboard"
      className="chess-board-shell w-full rounded-2xl p-5 sm:p-6"
    >
      <div className="h-[58px] border-b border-white/[0.08]" />
      <div className="mt-4 h-11 rounded-xl border border-white/[0.08] bg-[#070709]/75" />
      <div className="mt-5">
        <div className="chess-board-frame mx-auto max-w-[min(100%,480px)]">
          <div className="aspect-square w-full rounded-[6px] bg-[#161412]" />
        </div>
      </div>
      <div className="mt-5 h-[53px] border-t border-white/[0.08]" />
    </div>
  );
}

/** Exact-dimension skeleton matching Section 06's centered sticky cube runway (0 CLS). */
function LeadershipCubeSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading leadership showcase"
      className="scroll-runway scroll-runway-leadership"
    >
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
          <div className="mx-auto mb-5 grid w-full max-w-[min(100%,860px)] grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[56px] rounded-xl border border-white/[0.08] bg-[#0e0e13]/75" />
            ))}
          </div>
          <div className="monolith-cube-stage mx-auto flex flex-col items-center justify-center">
            <div className="h-[var(--cube-h)] w-[var(--cube-w)] rounded-2xl border border-white/[0.08] bg-[#101016]/85" />
            <div className="h-[clamp(44px,6vw,72px)] w-full" />
          </div>
          <div className="mx-auto mt-3 h-[76px] w-full max-w-[min(100%,680px)]" />
        </div>
      </div>
    </div>
  );
}

export const LazyAchievementsSection = memo(function LazyAchievementsSection() {
  const fallback = <AchievementDrumSkeleton />;
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-h"
      className="relative scroll-mt-0 overflow-x-clip border-t border-white/[0.06]"
    >
      <SectionCrosshairs />
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}>
          <LazyAchievementDrum />
        </Suspense>
      </ClientOnly>
    </section>
  );
});

export const LazyChessSection = memo(function LazyChessSection() {
  const [activeTournament, setActiveTournament] = useState(0);
  const boardFallback = <ChessBoardSkeleton />;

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
          <ClientOnly fallback={boardFallback}>
            <Suspense fallback={boardFallback}>
              <LazyChessBoard />
            </Suspense>
          </ClientOnly>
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

export const LazyLeadershipSection = memo(function LazyLeadershipSection() {
  const fallback = <LeadershipCubeSkeleton />;
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-h"
      className="relative scroll-mt-0 overflow-x-clip border-t border-white/[0.06]"
    >
      <SectionCrosshairs />
      <ClientOnly fallback={fallback}>
        <Suspense fallback={fallback}>
          <LazyLeadershipCube />
        </Suspense>
      </ClientOnly>
    </section>
  );
});
