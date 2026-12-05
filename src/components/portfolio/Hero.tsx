import { ArrowDown, ArrowUpRight } from "lucide-react";
import { featured, heroStats, profile } from "@/data/portfolio";
import { BrandMark } from "@/components/branding/BrandMark";
import { Surface } from "@/components/experience/Surface";
import { branding } from "@/data/branding";
import { Reveal, Typewriter, toneStyle, toneVar } from "./shared";

export function Hero() {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <section id="home" aria-labelledby="home-h" className="relative overflow-hidden px-5 pb-20 pt-28 sm:px-8 lg:px-16 lg:pt-20">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="hero-grid grid items-center gap-5 xl:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0">
            <BrandMark decorative className="mb-7 w-14 xl:hidden" />
            <Reveal>
              <p className="mb-8 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary pulse-dot" />
                Student · {profile.school}
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h1 id="home-h" tabIndex={-1} aria-label={profile.name} className="font-display text-5xl font-bold uppercase leading-[0.98] tracking-normal sm:text-7xl lg:text-6xl xl:text-6xl 2xl:text-7xl">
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
          <div className="hero-3d"><Surface mode="monogram" /><p className="text-center font-mono text-[10px] text-primary">{branding.tagline}</p></div>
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
