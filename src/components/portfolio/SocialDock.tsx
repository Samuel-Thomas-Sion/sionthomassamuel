import { ArrowUpRight } from "lucide-react";
import { socialLinks } from "@/data/portfolio";

export function SocialDock() {
  if (socialLinks.length === 0) return null;
  return (
    <nav aria-label="Social accounts" className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      <ul className="flex flex-col gap-2 rounded-xl border border-border bg-background/70 p-2 backdrop-blur-md">
        {socialLinks.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              target="_blank"
              rel="noreferrer me"
              aria-label={`${s.label} profile`}
              className="group flex min-h-10 items-center justify-end gap-1 rounded-md px-2.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-all duration-300 hover:-translate-x-1 hover:bg-accent/40 hover:text-primary"
            >
              {s.label}
              <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
