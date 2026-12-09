import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { navigation, profile, socialLinks } from "@/data/portfolio";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/branding/BrandMark";
import { branding } from "@/data/branding";
import { inertialScrollToId } from "@/lib/scrollPhysics";
import { sound } from "@/lib/sound";

function useActiveSection() {
  const [active, setActive] = useState<string>("home");

  useEffect(() => {
    let raf = 0;
    const nodeCache = new Map<string, HTMLElement>();

    const getSectionEl = (id: string) => {
      const existing = nodeCache.get(id);
      if (existing && existing.isConnected) return existing;
      const found = document.getElementById(id);
      if (found) nodeCache.set(id, found);
      return found;
    };

    const computeActive = () => {
      raf = 0;
      const vh = window.innerHeight || 800;
      const probeY = vh * 0.42;
      let current: string = navigation[0]?.id ?? "home";

      for (const item of navigation) {
        const el = getSectionEl(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = item.id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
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

  return active;
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function ChessComIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d="M12 2.5a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Zm-3.1 7.6a1.1 1.1 0 0 0-.9 1.72l.88 1.28-.92 4.15h8.08l-.92-4.15.88-1.28a1.1 1.1 0 0 0-.9-1.72H8.9ZM6.5 18.6a1 1 0 0 0-1 1v1.2a.7.7 0 0 0 .7.7h11.6a.7.7 0 0 0 .7-.7v-1.2a1 1 0 0 0-1-1h-11Z" />
    </svg>
  );
}

function LichessIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18.2 5.4A8.5 8.5 0 1 0 19.6 16" />
      <path d="M14.8 4.4c.5 1.8.2 3.7-1.1 5.1l-3.6 3.2c-.9.8-1.2 2-.8 3.2l.6 1.6h6.4" />
      <path d="M10.4 9.2 13.6 7" />
    </svg>
  );
}

function WorldChessIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <ellipse cx="12" cy="12" rx="3.8" ry="8.5" />
      <path d="M4.2 9.2h15.6" />
      <path d="M4.2 14.8h15.6" />
    </svg>
  );
}

const COMPACT_NAV_SOCIALS = ["GitHub", "Chess.com", "Lichess", "World Chess"] as const;

function NavSocialIcon({ label }: { label: (typeof COMPACT_NAV_SOCIALS)[number] }) {
  if (label === "GitHub") return <GitHubIcon />;
  if (label === "Chess.com") return <ChessComIcon />;
  if (label === "World Chess") return <WorldChessIcon />;
  return <LichessIcon />;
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
              aria-current={isActive ? "location" : undefined}
              className={`ripple group relative flex min-h-11 items-center gap-4 rounded-xl px-3.5 text-sm transition-colors duration-300 ${
                isActive
                  ? "bg-primary/12 text-foreground ring-1 ring-primary/35"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
              }`}
            >
              <span className={`font-mono text-[11px] tabular-nums ${isActive ? "text-primary" : "text-faint"}`}>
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

function MobileSocials() {
  if (socialLinks.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {socialLinks.map((s) => (
        <li key={s.label}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="OPEN"
            className="btn-champagne inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0F0F13]/80 px-3 py-1.5 font-mono text-[11px] text-muted-foreground hover:text-primary"
          >
            {s.label} <ArrowUpRight className="size-3" aria-hidden="true" />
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

  const compactSocials = COMPACT_NAV_SOCIALS.map((label) => {
    const match = socialLinks.find((s) => s.label === label);
    return match ? { label, href: match.href } : null;
  }).filter((item): item is { label: (typeof COMPACT_NAV_SOCIALS)[number]; href: string } => item !== null);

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

  const currentIndex = Math.max(
    0,
    navigation.findIndex((n) => n.id === active),
  );
  const current = navigation[currentIndex];

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 sm:px-6">
        <div className="nav-pill-enter pointer-events-auto mx-auto flex h-13 w-full max-w-5xl items-center justify-between gap-4 rounded-full border border-white/[0.11] bg-[#08080C]/90 px-3.5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_16px_40px_-14px_rgba(0,0,0,0.92)] sm:px-5">
          {/* Left Zone: Monogram (rendered strictly once in the navbar) */}
          <a
            href="#home"
            data-cursor="EXPLORE"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              inertialScrollToId("home");
            }}
            className="magnetic ripple group flex size-9 shrink-0 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-95"
            aria-label={`${profile.name}, back to top`}
          >
            <BrandMark decorative className="w-7 shrink-0" />
          </a>

          {/* Center Zone: Clean Chapter Links (01-08) */}
          <nav aria-label="Chapters" className="hidden items-center gap-0.5 md:flex">
            {navigation.map((n, idx) => {
              const isActive = active === n.id;
              const num = String(idx + 1).padStart(2, "0");
              return (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={`${num} ${n.label}`}
                  title={`${num} · ${n.label}`}
                  data-cursor="VIEW"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    sound.tab();
                    inertialScrollToId(n.id);
                  }}
                  className={`magnetic ripple group relative inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-mono text-[11px] tabular-nums tracking-[0.14em] transition-[color,background-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 active:scale-95 lg:px-3 ${
                    isActive
                      ? "bg-primary/16 text-primary ring-1 ring-primary/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_16px_-4px_rgba(226,192,125,0.4)]"
                      : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
                  }`}
                >
                  <span className={isActive ? "font-semibold text-primary" : "text-faint group-hover:text-primary/90"}>
                    {num}
                  </span>
                  {isActive && (
                    <span className="hidden font-sans text-[11px] font-medium tracking-normal text-foreground lg:inline">
                      {n.label}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/[0.11] bg-[#08080C]/98 px-2.5 py-1 font-sans text-[11px] font-medium tracking-normal text-foreground opacity-0 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.94)] transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 -translate-y-1 ${
                      isActive ? "lg:hidden" : ""
                    }`}
                  >
                    {n.label}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Right Zone: Compact GitHub, Chess.com, Lichess, and World Chess Icon Buttons + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-1.5">
            {compactSocials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="OPEN"
                aria-label={`${s.label} profile`}
                title={s.label}
                className="btn-champagne magnetic ripple grid size-8.5 shrink-0 place-items-center rounded-full border border-white/[0.1] bg-[#0F0F14]/90 text-muted-foreground transition-[transform,color,border-color,box-shadow] duration-150 hover:-translate-y-0.5 hover:scale-105 hover:border-primary/65 hover:text-primary active:scale-95"
              >
                <NavSocialIcon label={s.label} />
              </a>
            ))}

            <div className="ml-1 flex items-center gap-2 md:hidden">
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-primary sm:inline">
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
                className="btn-champagne grid size-9 place-items-center rounded-full border border-white/[0.08] bg-[#0F0F13]/80 text-foreground"
              >
                <Menu className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Architectural Floating Chapter Wayfinding Rail (Desktop Right Edge) */}
      <aside
        aria-label="Chapter quick index"
        className="chapter-rail pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
      >
        {navigation.map((n, idx) => {
          const isActive = active === n.id;
          const num = String(idx + 1).padStart(2, "0");
          return (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={isActive ? "location" : undefined}
              aria-label={`Jump to chapter ${num}: ${n.label}`}
              data-cursor="VIEW"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                sound.tab();
                inertialScrollToId(n.id);
              }}
              style={{ "--i": idx } as CSSProperties}
              className="chapter-rail-item pointer-events-auto group flex items-center gap-2.5 py-0.5 focus-visible:outline-none"
            >
              <span
                className={`pointer-events-none translate-x-1 rounded-full border border-white/[0.1] bg-[#08080C]/92 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] backdrop-blur-md transition-all duration-200 ${
                  isActive
                    ? "translate-x-0 border-primary/40 text-primary opacity-100"
                    : "text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                }`}
              >
                {num} · {n.label}
              </span>
              <span
                aria-hidden="true"
                className={`block h-[1.5px] rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-7 bg-primary shadow-[0_0_12px_rgba(226,192,125,0.85)]"
                    : "w-3 bg-white/25 group-hover:w-5 group-hover:bg-primary/75"
                }`}
              />
            </a>
          );
        })}
      </aside>

      <div
        className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
        inert={!open}
      >
        <div
          className={`absolute inset-0 bg-background/80 backdrop-blur-sm transition-opacity duration-300 ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`absolute inset-y-0 right-0 flex w-[min(340px,88vw)] flex-col justify-between border-l border-white/[0.08] bg-[#09090D]/95 p-6 backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="space-y-8">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary">Chapters · 01–08</span>
              <Button
                ref={closeRef}
                variant="outline"
                size="icon"
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                tabIndex={open ? 0 : -1}
                className="btn-champagne grid size-10 place-items-center rounded-full border border-white/[0.08] bg-[#0F0F13]/80"
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <nav aria-label="Mobile chapters" inert={!open}>
              <MobileNavList active={active} onNavigate={() => setOpen(false)} />
            </nav>
          </div>
          <div className="space-y-4 border-t border-white/[0.08] pt-5" inert={!open}>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">{branding.tagline}</p>
            <MobileSocials />
          </div>
        </div>
      </div>
    </>
  );
});
