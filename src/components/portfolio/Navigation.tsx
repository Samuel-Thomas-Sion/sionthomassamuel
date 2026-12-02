import { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navigation, profile, socialLinks } from "@/data/portfolio";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

function useActiveSection() {
  const [active, setActive] = useState<string>("home");
  useEffect(() => {
    const els = navigation.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function Monogram() {
  return (
    <a href="#home" className="group flex items-center gap-3" aria-label={`${profile.name}, back to top`}>
      <span className="relative flex size-10 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-border bg-surface font-display text-xs font-bold">
        <span className="text-primary">S</span>TS
        <span className="absolute -right-1 -top-1 size-2 rounded-full bg-primary pulse-dot" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-sm font-semibold">{profile.name}</span>
        <span className="block font-mono text-[10px] uppercase tracking-widest text-faint">Portfolio · {new Date().getFullYear()}</span>
      </span>
    </a>
  );
}

function NavList({ active, onNavigate }: { active: string; onNavigate?: () => void }) {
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
              className={`ripple group relative flex min-h-11 items-center gap-4 rounded-md px-3 text-sm transition-colors ${isActive ? "bg-accent/60 text-foreground" : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"}`}
            >
              <span className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-opacity ${isActive ? "opacity-100" : "opacity-0"}`} aria-hidden />
              <span className={`font-mono text-[11px] ${isActive ? "text-primary" : "text-faint"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span className="font-medium transition-transform duration-300 group-hover:translate-x-1.5">{n.label}</span>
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
          <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground">
            {s.label} <ArrowUpRight className="size-3" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Navigation() {
  const active = useActiveSection();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      toggleRef.current?.focus();
    };
  }, [open]);

  const current = navigation.find((n) => n.id === active);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col justify-between border-r border-border bg-background/70 p-6 backdrop-blur-md lg:flex">
        <div className="space-y-10">
          <Monogram />
          <nav aria-label="Sections">
            <NavList active={active} />
          </nav>
        </div>
        <div className="space-y-4">
          <Button asChild variant="outline" className="w-full"><Link to="/brand-preview">Brand identity <ArrowUpRight /></Link></Button>
          <Socials />
          <p className="font-mono text-[10px] uppercase leading-relaxed tracking-widest text-faint">
            Technology · Strategy · Leadership
            <br />
            {profile.city}
          </p>
        </div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-background/80 px-5 backdrop-blur-md lg:hidden">
        <Monogram />
        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[11px] uppercase tracking-widest text-muted-foreground sm:inline">{current?.label}</span>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="grid size-11 place-items-center rounded-md border border-border bg-surface text-foreground"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`absolute inset-y-0 right-0 flex w-[min(320px,86vw)] flex-col justify-between border-l border-border bg-surface p-6 transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-widest text-faint">Navigate</span>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close menu" tabIndex={open ? 0 : -1} className="grid size-11 place-items-center rounded-md border border-border">
                <X className="size-5" />
              </button>
            </div>
            <nav aria-label="Sections" inert={!open}>
              <NavList active={active} onNavigate={() => setOpen(false)} />
            </nav>
          </div>
          <div className="space-y-4" inert={!open}><Button asChild variant="outline" className="w-full"><Link to="/brand-preview" onClick={() => setOpen(false)}>Brand identity <ArrowUpRight /></Link></Button><Socials /></div>
        </div>
      </div>
    </>
  );
}
