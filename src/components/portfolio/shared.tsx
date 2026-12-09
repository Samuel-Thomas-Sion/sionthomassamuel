import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Tone } from "@/data/portfolio";
import { sound } from "@/lib/sound";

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

export type RevealVariant = "default" | "pop" | "slide-left" | "slide-right" | "zoom";

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
  variant = "default",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "article";
  variant?: RevealVariant;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const variantClass =
    variant === "pop"
      ? "reveal reveal-pop"
      : variant === "slide-left"
        ? "reveal reveal-slide-left"
        : variant === "slide-right"
          ? "reveal reveal-slide-right"
          : variant === "zoom"
            ? "reveal reveal-zoom"
            : "reveal";
  return (
    <Tag
      ref={ref as never}
      className={`${variantClass} ${inView ? "is-in" : ""} ${className}`}
      style={{ "--d": `${Math.round(delay * 0.5)}ms` } as CSSProperties}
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
  const { ref, inView } = useInView<HTMLDivElement>();
  const revealHeard = useRef(false);

  useEffect(() => {
    if (inView && !revealHeard.current) {
      revealHeard.current = true;
      sound.reveal();
    }
  }, [inView]);

  const titleText = typeof title === "string" ? title : null;
  return (
    <div ref={ref} className={`reveal section-heading mb-[var(--heading-mb)] ${inView ? "is-in" : ""}`}>
      <div className="mb-5 flex items-center gap-4 font-mono text-[clamp(0.65rem,0.85vw,0.72rem)] uppercase tracking-[0.26em] text-muted-foreground">
        <Scramble text={index} active={inView} className="font-semibold tabular-nums text-primary" />
        <span className="heading-line h-px w-10 bg-primary/40" aria-hidden />
        <Typewriter text={eyebrow} active={inView} speed={26} delay={60} caret={true} />
      </div>
      {titleText !== null ? (
        <h2
          id={`${id}-h`}
          className="section-heading-title max-w-4xl font-serif text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-foreground [text-wrap:balance]"
        >
          <WordRise text={titleText} active={inView} />
        </h2>
      ) : (
        <h2
          id={`${id}-h`}
          className="section-heading-title max-w-4xl font-serif text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.02em] text-foreground [text-wrap:balance]"
        >
          {title}
        </h2>
      )}
      {intro && (
        <p className="mt-4 max-w-2xl text-[clamp(0.95rem,1.2vw,1.15rem)] font-light leading-relaxed text-muted-foreground">
          <Typewriter text={intro} active={inView} speed={18} delay={220} caret={true} />
        </p>
      )}
    </div>
  );
}

/** Word-by-word masked rise for large display titles (reduced-motion safe). */
export function WordRise({ text, active }: { text: string; active?: boolean }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const go = active ?? inView;
  const reduce =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const words = text.split(" ");
  if (reduce) return <span>{text}</span>;
  return (
    <span ref={ref} aria-label={text} className="word-rise-wrap">
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden className="word-rise-mask">
          <span className="word-rise-word" style={{ transitionDelay: `${i * 70}ms` }}>
            {w}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </span>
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
      {typeof children === "string" ? <Scramble text={children} /> : children}
    </span>
  );
}

const GLYPHS = "0123456789#%&/<>+=*";
/** Kinetic character-decode: scrambles glyphs then locks each character left-to-right on viewport entry. */
export function Scramble({ text, active, className = "" }: { text: string; active?: boolean; className?: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [out, setOut] = useState(text);
  const go = active ?? inView;
  useEffect(() => {
    if (!go || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setOut(text);
    let raf = 0;
    const start = performance.now();
    const dur = 520;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const locked = Math.floor(p * text.length);
      setOut(text.split("").map((ch, i) => (i < locked || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? ch)).join(""));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [go, text]);
  return <span ref={ref} className={className} aria-label={text}><span aria-hidden>{out}</span></span>;
}

export function Typewriter({
  text,
  speed = 28,
  delay = 0,
  caret = true,
  active = true,
  keepCaret = false,
  triggerKey,
  className = "",
}: {
  text: string;
  speed?: number;
  delay?: number;
  caret?: boolean;
  active?: boolean;
  keepCaret?: boolean;
  triggerKey?: string | number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(text.length);
  const [typing, setTyping] = useState(false);
  const [done, setDone] = useState(false);
  const lastRunSignature = useRef<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      setTyping(false);
      setDone(true);
      return;
    }

    const runSig = `${text}::${triggerKey ?? ""}`;

    if (!inView || !active) {
      if (lastRunSignature.current !== runSig) setN(0);
      return;
    }

    if (lastRunSignature.current === runSig) return;
    lastRunSignature.current = runSig;

    setN(0);
    setTyping(true);
    setDone(false);

    let i = 0;
    let t: ReturnType<typeof setTimeout>;
    const step = () => {
      i += 1;
      setN(i);
      if (i < text.length) {
        const prevChar = text[i - 1];
        const punctuationPause =
          prevChar === "." || prevChar === "!" || prevChar === "?"
            ? speed * 6.5
            : prevChar === "," || prevChar === "·" || prevChar === "—"
              ? speed * 3.2
              : 0;
        const jitter = Math.random() * speed * 0.45;
        t = setTimeout(step, speed + jitter + punctuationPause);
      } else {
        setDone(true);
        t = setTimeout(() => setTyping(false), keepCaret ? 4000 : 1200);
      }
    };
    t = setTimeout(step, delay);
    return () => clearTimeout(t);
  }, [inView, active, text, speed, delay, keepCaret, triggerKey]);

  const showCaret = caret && (typing || (keepCaret && done));

  return (
    <span ref={ref} aria-label={text} className={`typewriter-wrap ${className}`}>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      {showCaret && (
        <span
          aria-hidden="true"
          className={`type-caret ${typing ? "type-caret-active" : "type-caret-blink"}`}
        />
      )}
      {n < text.length && (
        <span aria-hidden="true" className="invisible">
          {text.slice(n)}
        </span>
      )}
    </span>
  );
}
