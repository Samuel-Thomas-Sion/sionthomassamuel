import { memo, useEffect, useState } from "react";
import { navigation } from "@/data/portfolio";

/**
 * Floating Swiss editorial chapter rail (01-08) pinned to the left edge on wide viewports.
 * Smoothly tracks the active section as the user scrolls and allows direct chapter jumps.
 */
export const ChapterRail = memo(function ChapterRail() {
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    let raf = 0;

    const computeActive = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      const probeY = vh * 0.42;
      let current: string = navigation[0]?.id ?? "home";

      for (const item of navigation) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = item.id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const activeIdx = Math.max(
    0,
    navigation.findIndex((n) => n.id === activeId),
  );

  return (
    <aside
      aria-label="Chapter wayfinding"
      className="pointer-events-none fixed left-3.5 top-1/2 z-30 hidden -translate-y-1/2 xl:flex"
    >
      <div className="chapter-rail pointer-events-auto flex flex-col items-start gap-1 rounded-2xl border border-white/[0.07] bg-[#0b0b0f]/75 px-2 py-3 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_18px_40px_-18px_rgba(0,0,0,0.9)]">
        <div className="mb-1.5 flex w-full items-center justify-between gap-2 border-b border-white/[0.07] px-1.5 pb-2 font-mono text-[9px] uppercase tracking-[0.2em] text-faint">
          <span className="tabular-nums text-primary">{String(activeIdx + 1).padStart(2, "0")}</span>
          <span>/ 08</span>
        </div>

        <ol className="flex flex-col gap-0.5">
          {navigation.map((chapter, idx) => {
            const isActive = chapter.id === activeId;
            const num = String(idx + 1).padStart(2, "0");
            return (
              <li key={chapter.id}>
                <a
                  href={`#${chapter.id}`}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={`Jump to chapter ${num}: ${chapter.label}`}
                  data-cursor="EXPLORE"
                  className={`group relative flex items-center gap-2 rounded-lg px-1.5 py-1.5 transition-colors duration-300 ${
                    isActive ? "text-primary" : "text-faint hover:text-foreground"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-px transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? "w-4 bg-primary shadow-[0_0_8px_rgba(229,193,123,0.85)]"
                        : "w-1.5 bg-white/20 group-hover:w-3 group-hover:bg-primary/60"
                    }`}
                  />
                  <span className="font-mono text-[10px] font-medium tabular-nums tracking-[0.16em]">
                    {num}
                  </span>
                  <span
                    className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-full border border-white/[0.1] bg-[#0d0d12]/92 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-foreground opacity-0 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md transition-all duration-250 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-1"
                  >
                    {chapter.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
});
