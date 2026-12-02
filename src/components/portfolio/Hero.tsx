import { ArrowDown, ArrowUpRight } from "lucide-react";
import { featured, heroStats, profile } from "@/data/portfolio";
import { Constellation } from "./Constellation";
import { Reveal, Typewriter, toneStyle, toneVar } from "./shared";

function OrbitVisual() {
  const labels = [
    { t: "Technology", c: "top-[6%] left-[8%]", tone: "green" },
    { t: "Chess", c: "top-[18%] right-[2%]", tone: "purple" },
    { t: "Leadership", c: "bottom-[14%] left-[0%]", tone: "gold" },
    { t: "Competition", c: "bottom-[4%] right-[10%]", tone: "cyan" },
  ] as const;
  return (
    <div data-tilt className="relative mx-auto aspect-square w-full max-w-[520px] transition-transform duration-300 ease-out" aria-hidden>
      <div className="absolute inset-[12%] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(circle, color-mix(in oklab, var(--green) 45%, transparent), color-mix(in oklab, var(--purple) 25%, transparent) 50%, transparent 70%)" }} />
      <div className="orbit-ring spin-slow h-[96%] w-[96%] border-dashed opacity-60">
        <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_16px_var(--green)]" />
      </div>
      <div className="orbit-ring spin-mid h-[76%] w-[76%]">
        <span className="absolute bottom-[14%] right-[6%] size-1.5 rounded-full bg-purple" />
        <span className="absolute left-0 top-1/2 size-2.5 -translate-x-1/2 rotate-45 border border-cyan bg-background" />
      </div>
      <div className="orbit-ring spin-fast h-[56%] w-[56%] opacity-80" style={{ borderColor: "color-mix(in oklab, var(--green) 30%, var(--border))" }}>
        <span className="absolute right-0 top-1/2 size-1.5 translate-x-1/2 rounded-full bg-gold" />
      </div>

      {/* Central piece: geometric king over an isometric board */}
      <svg viewBox="0 0 200 200" className="float-y absolute inset-[26%] h-[48%] w-[48%]">
        <defs>
          <linearGradient id="kg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--green)" />
            <stop offset="1" stopColor="var(--cyan)" />
          </linearGradient>
        </defs>
        <g transform="translate(100 152) scale(1 0.5) rotate(45)">
          {Array.from({ length: 16 }).map((_, i) => {
            const x = (i % 4) * 16 - 32;
            const y = Math.floor(i / 4) * 16 - 32;
            const dark = (Math.floor(i / 4) + i) % 2 === 0;
            return <rect key={i} x={x} y={y} width="16" height="16" fill={dark ? "color-mix(in oklab, var(--green) 22%, transparent)" : "transparent"} stroke="var(--border)" strokeWidth="0.8" />;
          })}
        </g>
        <g fill="none" stroke="url(#kg)" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M100 18 v18 M91 27 h18" />
          <path d="M84 52 L100 38 L116 52 L110 64 H90 Z" />
          <path d="M90 64 L84 112 H116 L110 64" />
          <path d="M78 112 H122 L126 126 H74 Z" />
          <path d="M70 126 H130 V136 H70 Z" />
          <path d="M92 80 H108 M89 96 H111" opacity="0.5" />
        </g>
      </svg>

      {labels.map((l) => (
        <span key={l.t} className={`absolute ${l.c} float-y rounded-full border border-border bg-background/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur-sm`} style={{ color: toneVar(l.tone) }}>
          {l.t}
        </span>
      ))}
    </div>
  );
}

export function Hero() {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <section id="home" aria-labelledby="home-h" className="relative overflow-hidden px-5 pb-20 pt-28 sm:px-8 lg:px-16 lg:pt-20">
      <div className="aurora" aria-hidden />
      <Constellation />
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid min-h-[calc(100svh-8rem)] items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <Reveal>
              <p className="mb-8 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary pulse-dot" />
                Student · {profile.school}
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h1 id="home-h" aria-label={profile.name} className="font-display text-[clamp(3rem,8.5vw,6.75rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em]">
                {[first, rest[0], rest.slice(1).join(" ")].map((word, wi) => (
                  <span key={wi} aria-hidden className={`block ${wi === 1 ? "text-stroke" : ""}`}>
                    {wi === 2 ? (
                      <span className="letter shine-text" style={{ animationDelay: "650ms" }}>{word}</span>
                    ) : (
                      (word ?? "").split("").map((ch, ci) => (
                        <span key={ci} className="letter" style={{ animationDelay: `${wi * 180 + ci * 45}ms` }}>{ch}</span>
                      ))
                    )}
                  </span>
                ))}
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-8 max-w-xl font-display text-[clamp(1.15rem,2vw,1.5rem)] font-medium leading-snug"><Typewriter text={profile.statement} speed={28} delay={900} /></p>
              <p className="mt-4 max-w-xl font-light leading-relaxed text-muted-foreground">{profile.description}</p>
            </Reveal>
            <Reveal delay={220}>
              <ul className="mt-7 flex flex-wrap gap-2" aria-label="Areas of focus">
                {profile.identities.map((t) => (
                  <li key={t} className="cursor-default rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs text-muted-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:text-foreground">{t}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={280}>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#about" className="ripple magnetic group inline-flex min-h-12 items-center gap-2 rounded-md bg-primary px-6 font-medium text-primary-foreground transition-transform hover:-translate-y-0.5">
                  <span className="btn-shine" aria-hidden />Explore My Work <ArrowDown className="size-4 transition-transform group-hover:translate-y-1" />
                </a>
                <a href="#achievements" className="ripple magnetic inline-flex min-h-12 items-center gap-2 rounded-md border border-border bg-surface/60 px-6 font-medium transition-all hover:-translate-y-0.5 hover:border-primary/50">
                  View Achievements
                </a>
              </div>
            </Reveal>
          </div>
          <Reveal delay={200}>
            <OrbitVisual />
          </Reveal>
        </div>

        <Reveal>
          <div className="mt-6 grid grid-cols-2 border-y border-border md:grid-cols-4">
            {heroStats.map((s, i) => (
              <div key={s.label} className={`stat-cell group cursor-default p-5 transition-colors duration-300 hover:bg-surface/60 md:p-7 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""} border-border`}>
                <p className="font-mono text-[clamp(1.8rem,3.6vw,2.75rem)] font-semibold text-foreground transition-colors duration-300 group-hover:text-primary">
                  <Typewriter text={`${s.prefix ?? ""}${s.value.toLocaleString("en-IN")}${s.suffix}`} speed={110} delay={i * 350} />
                </p>
                <p className="mt-1 text-sm font-medium">{s.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-faint">{s.detail}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((f, i) => (
            <Reveal key={f.title} delay={i * 70}>
              <a href={`#${f.target}`} style={toneStyle(f.tone)} className="lift ripple glow-border group flex h-full flex-col justify-between rounded-lg border border-border bg-card/60 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: toneVar(f.tone) }}>{f.kicker}</span>
                  <ArrowUpRight className="lift-icon size-4 shrink-0 text-muted-foreground" />
                </div>
                <div className="mt-8">
                  <p className="font-display text-lg font-semibold">{f.title}</p>
                  <p className="text-sm text-muted-foreground">{f.result}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
