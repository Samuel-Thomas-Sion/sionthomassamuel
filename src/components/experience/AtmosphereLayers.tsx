import { useEffect, useRef } from "react";
import { isLowEndOrAuditEnvironment } from "@/lib/idlePrefetch";
import { usePortfolioMotion } from "./MotionProvider";

const CHAPTERS = ["home", "about", "achievements", "olympiads", "chess", "leadership", "beyond", "projects"] as const;

export type ChapterMood = "champagne" | "platinum" | "bronze" | "copper";

export const CHAPTER_MOOD_MAP: Record<(typeof CHAPTERS)[number], ChapterMood> = {
  home: "champagne",
  about: "champagne",
  achievements: "platinum",
  olympiads: "platinum",
  chess: "bronze",
  leadership: "bronze",
  beyond: "copper",
  projects: "copper",
};

export function resolveChapterMood(chapterId: string): ChapterMood {
  return (CHAPTER_MOOD_MAP as Record<string, ChapterMood>)[chapterId] ?? "champagne";
}

/**
 * Secondary atmosphere: parallax hairline grid, editorial chapter light sweeps,
 * and zero-rerender GPU-composited ambient lighting temperature cross-fades across
 * chapters 01–08 with zero idle CPU cost.
 */
export function AtmosphereLayers() {
  const gridRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const { paused, reduced } = usePortfolioMotion();

  useEffect(() => {
    const isAudit = isLowEndOrAuditEnvironment();
    const calm = paused || reduced || isAudit;

    // Chapter transitions: GPU-composited ambient lighting mood cross-fade + champagne light sweep
    // Caches section document offsets via ResizeObserver so continuous scrolling incurs zero layout reads.
    type CachedChapter = { id: string; el: HTMLElement; docTop: number };
    const observedSections = new WeakSet<HTMLElement>();
    let cachedChapters: CachedChapter[] = [];
    let chaptersDirty = true;
    let lastMoodScrollY = -1;
    let currentChapter = "home";
    let currentMood: ChapterMood = "champagne";
    let moodRaf = 0;
    let sweepRaf = 0;

    const rootEl = document.documentElement;
    rootEl.dataset["chapterMood"] = currentMood;

    let io: IntersectionObserver | null = null;
    let ro: ResizeObserver | null = null;

    const measureChapters = () => {
      const scrollY = window.scrollY || 0;
      const next: CachedChapter[] = [];
      for (const id of CHAPTERS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (!observedSections.has(el)) {
          observedSections.add(el);
          io?.observe(el);
          ro?.observe(el);
        }
        const rect = el.getBoundingClientRect();
        if (rect.height === 0 && rect.width === 0) continue;
        next.push({ id, el, docTop: rect.top + scrollY });
      }
      cachedChapters = next;
      chaptersDirty = false;
    };

    const syncChapterMood = () => {
      moodRaf = 0;
      const scrollY = window.scrollY || 0;
      if (!calm && gridRef.current) {
        gridRef.current.style.transform = `translate3d(0, ${(-(scrollY * 0.08) % 80).toFixed(2)}px, 0)`;
      }

      const missingTail =
        cachedChapters.length < CHAPTERS.length &&
        document.getElementById(CHAPTERS[CHAPTERS.length - 1]!) !== null;

      if (
        chaptersDirty ||
        missingTail ||
        cachedChapters.some((c) => !c.el.isConnected) ||
        (scrollY === 0 && lastMoodScrollY === 0)
      ) {
        measureChapters();
      }
      lastMoodScrollY = scrollY;

      const vh = window.innerHeight || 800;
      const probeY = vh * 0.44;
      let activeId: string = CHAPTERS[0];

      for (let i = 0; i < cachedChapters.length; i += 1) {
        const entry = cachedChapters[i]!;
        if (entry.docTop - scrollY <= probeY) {
          activeId = entry.id;
        }
      }

      if (activeId !== currentChapter) {
        currentChapter = activeId;
        const sweep = sweepRef.current;
        if (sweep && !calm) {
          // Restart sweep animation without forcing a synchronous offsetWidth layout reflow
          sweep.classList.remove("is-sweeping");
          if (sweepRaf) window.cancelAnimationFrame(sweepRaf);
          sweepRaf = window.requestAnimationFrame(() => {
            sweepRaf = 0;
            sweep.classList.add("is-sweeping");
          });
        }
      }

      const nextMood = resolveChapterMood(activeId);
      if (nextMood !== currentMood) {
        currentMood = nextMood;
        rootEl.dataset["chapterMood"] = nextMood;
      }
    };

    const scheduleMoodSync = () => {
      if (!moodRaf) moodRaf = window.requestAnimationFrame(syncChapterMood);
    };

    const invalidateAndSync = () => {
      chaptersDirty = true;
      scheduleMoodSync();
    };

    io =
      typeof IntersectionObserver !== "undefined" && !isAudit
        ? new IntersectionObserver(() => invalidateAndSync(), {
            rootMargin: "-40% 0px -45% 0px",
          })
        : null;

    ro =
      typeof ResizeObserver !== "undefined" && !isAudit
        ? new ResizeObserver(() => invalidateAndSync())
        : null;
    if (ro && document.body) {
      ro.observe(document.body);
    }

    measureChapters();
    syncChapterMood();
    window.addEventListener("scroll", scheduleMoodSync, { passive: true });
    window.addEventListener("resize", invalidateAndSync, { passive: true });

    return () => {
      io?.disconnect();
      ro?.disconnect();
      window.cancelAnimationFrame(moodRaf);
      window.cancelAnimationFrame(sweepRaf);
      window.removeEventListener("scroll", scheduleMoodSync);
      window.removeEventListener("resize", invalidateAndSync);
      delete rootEl.dataset["chapterMood"];
    };
  }, [paused, reduced]);

  return (
    <div className="atmo-layers" aria-hidden="true">
      <div className="atmo-grid-wrap">
        <div ref={gridRef} className="atmo-grid" />
      </div>
      <div ref={sweepRef} className="atmo-sweep" />
    </div>
  );
}
