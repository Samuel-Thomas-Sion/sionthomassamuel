import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Tone } from "@/data/portfolio";

export const toneVar = (t: Tone) => `var(--${t})`;
export const toneStyle = (t: Tone) => ({ "--tone": toneVar(t) }) as CSSProperties;

export function useInView<T extends Element>(once = true) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -28px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return { ref, inView };
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Tag
      ref={ref as never}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  active = true,
  delay = 0,
}: {
  value: number;
  prefix?: string | undefined;
  suffix?: string | undefined;
  active?: boolean;
  delay?: number;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    if (!inView || !active || started.current) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const dur = 850;
    const startLoop = () => {
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        setN(Math.round(value * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      setN(0);
      raf = requestAnimationFrame(tick);
    };

    const timer = delay > 0 ? window.setTimeout(startLoop, delay) : 0;
    if (delay <= 0) startLoop();

    return () => {
      if (timer) window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [inView, active, value, delay]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {n.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** Architectural 1px Swiss grid + intersection crosshairs pinned to section divider corners. */
export function SectionCrosshairs() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-10 px-[var(--gutter-x)]"
      aria-hidden="true"
    >
      <div className="relative mx-auto w-full max-w-[var(--container-max)]">
        <span className="arch-crosshair arch-crosshair-left">+</span>
        <span className="arch-crosshair arch-crosshair-right">+</span>
      </div>
    </div>
  );
}

export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  tone?: Tone;
}) {
  return (
    <Reveal className="section-heading mb-[var(--heading-mb)]">
      <div className="mb-5 flex items-center gap-4 font-mono text-[clamp(0.65rem,0.85vw,0.72rem)] uppercase tracking-[0.26em] text-muted-foreground">
        <span className="font-semibold tabular-nums text-primary">{index}</span>
        <span className="heading-line h-px w-10 bg-primary/40" aria-hidden />
        <span>{eyebrow}</span>
      </div>
      <h2
        id={`${id}-h`}
        className="max-w-4xl font-serif text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-foreground [text-wrap:balance]"
      >
        {title}
      </h2>
      {intro && (
        <p className="mt-4 max-w-2xl text-[clamp(0.95rem,1.2vw,1.15rem)] font-light leading-relaxed text-muted-foreground">
          {intro}
        </p>
      )}
    </Reveal>
  );
}

export function Section({
  id,
  children,
  className = "",
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className={`relative scroll-mt-24 border-t border-white/[0.06] px-[var(--gutter-x)] py-28 md:py-36 ${className}`}
    >
      <SectionCrosshairs />
      <div className="mx-auto w-full max-w-[var(--container-max)]">{children}</div>
    </section>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-surface/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
      style={
        tone
          ? {
              color: toneVar(tone),
              borderColor: `color-mix(in oklab, ${toneVar(tone)} 32%, rgba(255,255,255,0.08))`,
            }
          : undefined
      }
    >
      {children}
    </span>
  );
}

export function Typewriter({
  text,
  speed = 70,
  delay = 0,
  caret = true,
}: {
  text: string;
  speed?: number;
  delay?: number;
  caret?: boolean;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(text.length);
  const [typing, setTyping] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    setTyping(true);
    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      i += 1;
      setN(i);
      if (i < text.length) t = setTimeout(step, speed + Math.random() * speed * 0.6);
      else t = setTimeout(() => setTyping(false), 1200);
    };
    t = setTimeout(step, delay);
    return () => clearTimeout(t);
  }, [inView, text, speed, delay]);
  return (
    <span ref={ref} aria-label={text} className="tabular-nums">
      <span aria-hidden>{text.slice(0, n)}</span>
      <span aria-hidden className="invisible">
        {text.slice(n)}
      </span>
      {caret && <span aria-hidden className={`type-caret ${typing ? "" : "type-caret-idle"}`} />}
    </span>
  );
}
