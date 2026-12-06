const words = ["Technology", "♞", "Strategy", "♛", "Leadership", "♜", "Olympiads", "♝", "Community", "♟"];

export function Marquee() {
  return (
    <div
      className="marquee group relative z-10 overflow-hidden border-y border-white/[0.07] bg-[#121216]/50 py-[clamp(1rem,2vw,1.5rem)] backdrop-blur-md"
      aria-hidden
    >
      <div className="marquee-track flex w-max items-center gap-[clamp(2rem,4vw,3.5rem)] font-serif text-[clamp(1.5rem,3vw,2.75rem)] font-medium tracking-[-0.01em]">
        {[...words, ...words, ...words, ...words].map((w, i) => (
          <span
            key={i}
            className={
              w.length === 1
                ? "text-primary/85"
                : i % 4 === 0
                  ? "italic text-stroke"
                  : "text-foreground/85 transition-colors duration-300 hover:text-primary"
            }
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
}
