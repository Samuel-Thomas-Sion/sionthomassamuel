import { memo, useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navigation, profile, socialLinks } from "@/data/portfolio";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/branding/BrandMark";
import { branding } from "@/data/branding";

function useActiveSection() {
  const [active, setActive] = useState<string>("home");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = navigation.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-38% 0px -54% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function MobileNavList({ active, onNavigate }: { active: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {navigation.map((n, i) => {
        const isActive = active === n.id;
        return (
          <li key={n.id}>
            <a
              href={`#${n.id}`}
              onClick={onNavigate}
              aria-current={isActive ? "true" : undefined}
              className={`ripple group relative flex min-h-11 items-center gap-4 rounded-xl px-3.5 text-sm transition-all duration-300 ${
                isActive
                  ? "bg-primary/12 text-foreground ring-1 ring-primary/35"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
              }`}
            >
              <span className={`font-mono text-[11px] ${isActive ? "text-primary" : "text-faint"}`}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-medium transition-transform duration-300 group-hover:translate-x-1">
                {n.label}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function Socials() {
  if (socialLinks.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {socialLinks.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            target="_blank"
            rel="noreferrer"
            className="btn-champagne inline-flex items-center gap-1 rounded-full border border-border bg-surface/70 px-3 py-1.5 text-xs text-muted-foreground hover:text-primary"
          >
            {s.label} <ArrowUpRight className="size-3" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export const Navigation = memo(function Navigation() {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const toggleEl = toggleRef.current;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const controls = document.getElementById("mobile-nav")?.querySelectorAll<HTMLElement>("button, a[href]");
      const first = controls?.[0];
      const last = controls?.[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      toggleEl?.focus();
    };
  }, [open]);

  const currentIndex = Math.max(0, navigation.findIndex((n) => n.id === active));
  const current = navigation[currentIndex];

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-40 px-[clamp(0.75rem,2.5vw,1.75rem)]">
        <div className="nav-pill pointer-events-auto mx-auto flex h-14 w-full max-w-[min(94vw,1260px)] items-center justify-between gap-3 rounded-full px-[clamp(0.85rem,2vw,1.5rem)]">
          <a
            href="#home"
            className="group flex min-w-0 shrink items-center gap-2.5 whitespace-nowrap"
            aria-label={`${profile.name}, back to top`}
          >
            <BrandMark decorative className="w-7 shrink-0 transition-transform duration-300 group-hover:scale-105" />
            <span className="truncate font-serif text-[clamp(1rem,1.4vw,1.18rem)] font-semibold tracking-[-0.015em] text-foreground transition-colors duration-300 group-hover:text-primary">
              {profile.name}
            </span>
          </a>

          <nav aria-label="Sections" className="hidden items-center gap-0.5 lg:flex">
            {navigation.map((n) => {
              const isActive = active === n.id;
              return (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300 ${
                    isActive
                      ? "bg-primary/14 text-primary ring-1 ring-primary/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                  }`}
                >
                  {n.label}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-3 lg:hidden">
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-primary sm:inline">
              {String(currentIndex + 1).padStart(2, "0")} · {current?.label}
            </span>
            <Button
              ref={toggleRef}
              variant="outline"
              size="icon"
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="btn-champagne grid size-10 place-items-center rounded-full border border-border bg-surface/80 text-foreground"
            >
              <Menu className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-background/80 backdrop-blur-md transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`absolute inset-y-0 right-0 flex w-[min(340px,88vw)] flex-col justify-between border-l border-border bg-[#0c0c10]/95 p-6 backdrop-blur-2xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary">Navigate</span>
              <Button
                ref={closeRef}
                variant="outline"
                size="icon"
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                tabIndex={open ? 0 : -1}
                className="btn-champagne grid size-10 place-items-center rounded-full border border-border bg-surface/80"
              >
                <X className="size-4" />
              </Button>
            </div>
            <nav aria-label="Mobile sections" inert={!open}>
              <MobileNavList active={active} onNavigate={() => setOpen(false)} />
            </nav>
          </div>
          <div className="space-y-4 border-t border-border pt-5" inert={!open}>
            <div className="flex items-center gap-3.5">
              <BrandMark decorative className="w-7" />
              <p className="font-mono text-[10px] text-primary">{branding.tagline}</p>
            </div>
            <Socials />
          </div>
        </div>
      </div>
    </>
  );
});
