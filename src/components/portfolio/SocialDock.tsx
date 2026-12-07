import { memo, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { socialLinks } from "@/data/portfolio";

export const SocialDock = memo(function SocialDock() {
  const [expanded, setExpanded] = useState(false);

  if (socialLinks.length === 0) return null;

  return (
    <nav
      aria-label="Social accounts"
      className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 lg:block"
    >
      <div className="glass-card luxury-frame rounded-2xl border-white/[0.1] p-1.5 shadow-[0_20px_48px_-16px_rgba(0,0,0,0.9)] transition-all duration-300">
        {expanded ? (
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-expanded={true}
              aria-controls="social-dock-list"
              aria-label="Collapse social links"
              title="Collapse social links"
              className="flex min-h-8 w-full items-center justify-between gap-2 rounded-xl border-b border-white/[0.08] px-2.5 pb-1.5 pt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-faint transition-colors hover:text-primary"
            >
              <span>Links</span>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            </button>

            <ul id="social-dock-list" className="flex flex-col gap-1 pt-0.5">
              {socialLinks.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer me"
                    data-cursor="OPEN"
                    aria-label={`${s.label} profile`}
                    className="group flex min-h-10 items-center justify-end gap-1 whitespace-nowrap rounded-md px-2.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-all duration-200 hover:-translate-x-0.5 hover:bg-accent/40 hover:text-primary"
                  >
                    {s.label}
                    <ArrowUpRight className="size-3 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <button
            type="button"
            data-cursor="EXPLORE"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            aria-controls="social-dock-list"
            aria-label="Expand social links"
            title="Expand social links"
            className="flex min-h-24 w-9 flex-col items-center justify-center gap-2 rounded-lg px-1 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:bg-accent/40 hover:text-primary"
          >
            <ChevronLeft className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="[writing-mode:vertical-rl] rotate-180">Links</span>
          </button>
        )}
      </div>
    </nav>
  );
});
