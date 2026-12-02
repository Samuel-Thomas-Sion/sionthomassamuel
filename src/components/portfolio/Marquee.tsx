const words = ["Technology", "♞", "Strategy", "♛", "Leadership", "♜", "Olympiads", "♝", "Community", "♟"];

export function Marquee() {
  return (
    <div className="marquee group relative z-10 overflow-hidden border-y border-border bg-surface/50 py-5" aria-hidden>
      <div className="marquee-track flex w-max gap-10 font-display text-[clamp(1.5rem,3vw,2.5rem)] font-bold uppercase">
        {[...words, ...words, ...words, ...words].map((w, i) => (
          <span key={i} className={w.length === 1 ? "text-primary" : i % 4 === 0 ? "text-stroke" : "text-foreground/80 transition-colors hover:text-primary"}>{w}</span>
        ))}
      </div>
    </div>
  );
}
