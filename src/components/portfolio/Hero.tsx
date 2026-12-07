import { memo } from "react";
import { ArrowDown } from "lucide-react";
import { heroStats, profile } from "@/data/portfolio";
import { CountUp } from "./shared";

export const Hero = memo(function Hero({ revealed = true }: { revealed?: boolean }) {
  const [first, ...rest] = profile.name.split(" ");
  const words = [first ?? "", rest[0] ?? "", rest.slice(1).join(" ")];

  return (
    <section
      id="home"
      aria-labelledby="home-h"
      className={`hero-stage relative flex min-h-[min(100svh,940px)] scroll-mt-0 flex-col justify-center overflow-hidden px-[var(--gutter-x)] pb-[clamp(3.5rem,7vh,6.5rem)] pt-[clamp(7rem,12vh,9.5rem)] ${
        revealed ? "hero-revealed" : ""
      }`}
    >
      <div className="hero-spotlight pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10 mx-auto w-full max-w-[var(--container-max)]">
        <div className="max-w-[min(100%,54rem)]">
          <div className="hero-line-mask mb-6">
            <p
              className="hero-line-inner inline-flex items-center gap-3 font-mono text-[clamp(0.65rem,0.9vw,0.75rem)] uppercase tracking-[0.26em] text-muted-foreground"
              style={{ transitionDelay: "50ms" }}
            >
              <span className="font-semibold tabular-nums text-primary">01</span>
              <span className="h-px w-8 bg-primary/50" aria-hidden="true" />
              Student · {profile.school} · {profile.city}
            </p>
          </div>

          <h1
            id="home-h"
            tabIndex={-1}
            aria-label={profile.name}
            className="font-serif text-[clamp(3rem,8vw,6.9rem)] font-semibold leading-[0.94] tracking-[-0.02em] text-foreground [text-wrap:balance]"
          >
            <span className="sr-only">{profile.name}</span>
            {words.map((word, wi) => (
              <span key={wi} aria-hidden="true" className="hero-line-mask block pb-[0.06em]">
                <span
                  aria-hidden="true"
                  className={`hero-line-inner block ${wi === 1 ? "italic text-stroke" : ""}`}
                  style={{ transitionDelay: `${110 + wi * 95}ms` }}
                >
                  {wi === 2 ? (
                    <span aria-hidden="true" className="letter shine-text" data-char={word} />
                  ) : (
                    word.split("").map((ch, ci) => (
                      <span key={ci} aria-hidden="true" className="letter" data-char={ch} />
                    ))
                  )}
                </span>
              </span>
            ))}
          </h1>

          <div className="hero-line-mask mt-[clamp(1.4rem,2.8vw,2.1rem)]">
            <div
              className="hero-line-inner gold-hairline h-px w-full max-w-md"
              style={{ transitionDelay: "380ms" }}
              aria-hidden="true"
            />
          </div>

          <div className="hero-line-mask mt-[clamp(1.25rem,2.4vw,1.75rem)]">
            <p
              className="hero-line-inner max-w-2xl font-sans text-[clamp(1.05rem,1.65vw,1.35rem)] font-medium leading-snug text-foreground"
              style={{ transitionDelay: "430ms" }}
            >
              {profile.statement}
            </p>
          </div>

          <div className="hero-line-mask mt-3.5">
            <p
              className="hero-line-inner max-w-2xl text-[clamp(0.92rem,1.15vw,1.08rem)] font-light leading-relaxed text-muted-foreground"
              style={{ transitionDelay: "500ms" }}
            >
              {profile.description}
            </p>
          </div>

          <div className="hero-line-mask mt-6">
            <ul
              className="hero-line-inner flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[clamp(0.65rem,0.85vw,0.72rem)] uppercase tracking-[0.18em] text-muted-foreground"
              style={{ transitionDelay: "560ms" }}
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
          </div>

          <div className="hero-line-mask mt-[clamp(1.85rem,3.4vw,2.6rem)]">
            <div
              className="hero-line-inner flex flex-wrap items-center gap-3.5 sm:gap-4"
              style={{ transitionDelay: "620ms" }}
            >
              <a
                href="#about"
                data-cursor="EXPLORE"
                className="btn-gold-primary ripple magnetic group relative inline-flex min-h-12 items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full px-[clamp(1.45rem,2.4vw,1.9rem)] text-sm font-semibold"
              >
                <span className="btn-shine" aria-hidden="true" />
                Explore My Work
                <ArrowDown
                  className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
              <a
                href="#achievements"
                data-cursor="VIEW"
                className="btn-gold-glass ripple magnetic inline-flex min-h-12 items-center gap-2 whitespace-nowrap rounded-full px-[clamp(1.45rem,2.4vw,1.9rem)] text-sm font-medium backdrop-blur-xl"
              >
                View Achievements
              </a>
            </div>
          </div>
        </div>

        <div className="hero-line-mask mt-[clamp(2.75rem,5.5vh,5rem)]">
          <div
            data-tilt-max="3.5"
            style={{ transitionDelay: "690ms" }}
            className="hero-line-inner glass-card luxury-frame tilt-specular grid grid-cols-1 overflow-hidden rounded-2xl min-[420px]:grid-cols-2 lg:grid-cols-4"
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
                  <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} active={revealed} delay={i * 110} />
                </p>
                <p className="mt-3 text-sm font-medium text-foreground">{s.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});
