import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Tone } from "@/data/portfolio";
import { BrandMark } from "@/components/branding/BrandMark";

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
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return { ref, inView };
}

export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "li" | "article" }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Tag ref={ref as never} className={`reveal ${inView ? "is-in" : ""} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

export function CountUp({ value, prefix = "", suffix = "" }: { value: number; prefix?: string | undefined; suffix?: string | undefined }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(value);
  const started = useRef(false);
  useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now();
    const dur = 1400;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setN(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {n.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

export function SectionHeading({ id, index, eyebrow, title, intro, tone = "green" }: { id: string; index: string; eyebrow: string; title: ReactNode; intro?: string; tone?: Tone }) {
  return (
    <Reveal className="section-heading mb-12 md:mb-16">
      <div className="mb-5 flex items-center gap-4 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">
        <span style={{ color: toneVar(tone) }}>{index}</span>
        <span className="heading-line h-px w-10 bg-border" aria-hidden />
        <span>{eyebrow}</span>
        <BrandMark decorative className="ml-auto w-5 shrink-0 opacity-70" />
      </div>
      <h2 id={`${id}-h`} className="max-w-3xl text-[clamp(2.1rem,4.6vw,3.75rem)] font-bold leading-[1.02]">{title}</h2>
      {intro && <p className="mt-5 max-w-2xl text-lg font-light leading-relaxed text-muted-foreground">{intro}</p>}
    </Reveal>
  );
}

export function Section({ id, children, className = "" }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`relative scroll-mt-4 border-t border-border/60 px-5 py-24 sm:px-8 md:py-32 lg:px-16 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: Tone }) {
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
      style={tone ? { color: toneVar(tone), borderColor: `color-mix(in oklab, ${toneVar(tone)} 30%, var(--border))` } : undefined}
    >
      {children}
    </span>
  );
}

export function Typewriter({ text, speed = 70, delay = 0, caret = true }: { text: string; speed?: number; delay?: number; caret?: boolean }) {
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
      <span aria-hidden className="invisible">{text.slice(n)}</span>
      {caret && <span aria-hidden className={`type-caret ${typing ? "" : "type-caret-idle"}`} />}
    </span>
  );
}
