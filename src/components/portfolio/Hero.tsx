import { memo } from "react";
import { ArrowDown } from "lucide-react";
import { heroStats, profile } from "@/data/portfolio";
import { BrandMark } from "@/components/branding/BrandMark";
import { Reveal, Typewriter } from "./shared";

export const Hero = memo(function Hero() {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <section
      id="home"
      aria-labelledby="home-h"
      className="relative flex min-h-[min(100svh,940px)] scroll-mt-0 flex-col justify-center overflow-hidden px-[var(--gutter-x)] pb-[clamp(3.5rem,7vh,6.5rem)] pt-[clamp(6.5rem,11vh,9.5rem)]"
    >
      <div className="hero-spotlight pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto w-full max-w-[var(--container-max)]">
        <div className="max-w-[min(100%,56rem)]">
          <BrandMark decorative className="mb-6 w-[clamp(2.5rem,3.5vw,3.25rem)]" />
          <Reveal>
            <p className="mb-5 inline-flex items-center gap-3 font-mono text-[clamp(0.65rem,0.9vw,0.75rem)] uppercase tracking-[0.26em] text-muted-foreground">
              <span className="font-semibold text-primary">01</span>
              <span className="h-px w-8 bg-primary/50" aria-hidden="true" />
              Student · {profile.school}
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1
              id="home-h"
              tabIndex={-1}
              aria-label={profile.name}
              className="font-serif text-[clamp(2.85rem,7.8vw,6.75rem)] font-semibold leading-[0.94] tracking-[-0.02em] text-foreground"
            >
              <span className="sr-only">{profile.name}</span>
              {[first, rest[0], rest.slice(1).join(" ")].map((word, wi) => (
                <span key={wi} aria-hidden="true" className={`block ${wi === 1 ? "italic text-stroke" : ""}`}>
                  {wi === 2 ? (
                    <span
                      aria-hidden="true"
                      className="letter shine-text"
                      data-char={word}
                      style={{ animationDelay: "620ms" }}
                    />
                  ) : (
                    (word ?? "").split("").map((ch, ci) => (
                      <span
                        key={ci}
                        aria-hidden="true"
                        className="letter"
                        data-char={ch}
                        style={{ animationDelay: `${wi * 170 + ci * 42}ms` }}
                      />
                    ))
                  )}
                </span>
              ))}
            </h1>
          </Reveal>

          <Reveal delay={140}>
            <div className="gold-hairline mt-[clamp(1.5rem,3vw,2.25rem)] h-px w-full max-w-md" aria-hidden="true" />
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-[clamp(1.25rem,2.4vw,1.75rem)] max-w-2xl font-sans text-[clamp(1.05rem,1.65vw,1.35rem)] font-medium leading-snug text-foreground">
              <Typewriter text={profile.statement} speed={26} delay={850} />
            </p>
            <p className="mt-3.5 max-w-2xl text-[clamp(0.92rem,1.15vw,1.08rem)] font-light leading-relaxed text-muted-foreground">
              {profile.description}
            </p>
          </Reveal>

          <Reveal delay={230}>
            <ul
              className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[clamp(0.65rem,0.85vw,0.72rem)] uppercase tracking-[0.18em] text-muted-foreground"
              aria-label="Areas of focus"
            >
              {profile.identities.map((t, idx) => (
                <li key={t} className="inline-flex items-center gap-4">
                  {idx > 0 && (
                    <span className="text-primary/50" aria-hidden="true">
                      ·
                    </span>
                  )}
                  <span className="transition-colors duration-300 hover:text-primary">{t}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={290}>
            <div className="mt-[clamp(1.75rem,3.2vw,2.5rem)] flex flex-wrap items-center gap-3.5 sm:gap-4">
              <a
                href="#about"
                className="btn-gold-primary ripple magnetic group inline-flex min-h-12 items-center gap-2.5 whitespace-nowrap rounded-full px-[clamp(1.4rem,2.4vw,1.85rem)] text-sm font-semibold"
              >
                <span className="btn-shine" aria-hidden />
                Explore My Work
                <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
              <a
                href="#achievements"
                className="btn-gold-glass ripple magnetic inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full px-[clamp(1.4rem,2.4vw,1.85rem)] text-sm font-medium"
              >
                View Achievements
              </a>
            </div>
          </Reveal>
        </div>

        <Reveal delay={220}>
          <div
            data-tilt-max="3.5"
            className="glass-card luxury-frame tilt-specular mt-[clamp(2.75rem,5.5vh,5rem)] grid grid-cols-1 overflow-hidden rounded-2xl min-[420px]:grid-cols-2 lg:grid-cols-4"
          >
            {heroStats.map((s, i) => (
              <div
                key={s.label}
                className={`stat-cell group cursor-default p-[clamp(1.15rem,2vw,2rem)] ${
                  i > 0 ? "border-t min-[420px]:border-t-0" : ""
                } ${i % 2 === 1 ? "min-[420px]:border-l" : ""} ${
                  i >= 2 ? "min-[420px]:border-t lg:border-t-0" : ""
                } ${i === 2 ? "lg:border-l" : ""} border-border`}
              >
                <p className="font-serif text-[clamp(2.15rem,3.8vw,3.4rem)] font-semibold leading-none tracking-[-0.02em] tabular-nums text-primary transition-transform duration-500 ease-out group-hover:-translate-y-0.5">
                  <Typewriter
                    text={`${s.prefix ?? ""}${s.value.toLocaleString("en-IN")}${s.suffix}`}
                    speed={105}
                    delay={i * 320}
                  />
                </p>
                <p className="mt-3 text-sm font-medium text-foreground">{s.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.detail}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
});
