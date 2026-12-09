import { memo, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import type { RedactedAuthorNote } from "@/data/manuscriptNotes";
import { soundEngine } from "@/lib/sound";

interface RedactedNoteProps {
  note: RedactedAuthorNote;
  compact?: boolean;
}

/**
 * Interactive classified margin annotation styled like blacked-out redline text.
 * Smoothly un-redacts on hover, focus, or click/tap to reveal structural notes
 * about the novel's pacing and plot architecture.
 */
export const RedactedNote = memo(function RedactedNote({ note, compact = false }: RedactedNoteProps) {
  const [pinnedOpen, setPinnedOpen] = useState(false);

  const handleToggle = () => {
    setPinnedOpen((prev) => !prev);
    soundEngine.playMechanicalSwitch();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-expanded={pinnedOpen}
      data-revealed={pinnedOpen ? "true" : "false"}
      data-cursor="INSPECT"
      data-sound-own="true"
      className={`redacted-note-bar group/redacted relative block min-h-11 w-full cursor-pointer overflow-hidden rounded-xl border border-[#E2C07D]/35 bg-[#E2C07D]/[0.07] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80 ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3"
      }`}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
        <span className="inline-flex items-center gap-1.5 text-foreground">
          {pinnedOpen ? (
            <Unlock className="size-3 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <Lock className="size-3 shrink-0 text-primary" aria-hidden="true" />
          )}
          <span>{note.label}</span>
        </span>
        <span className="tabular-nums text-primary">{note.code}</span>
      </div>

      <div className="relative mt-2">
        {/* Classified blackout ink veil that parts smoothly on hover/tap */}
        <span
          aria-hidden="true"
          className="redacted-ink-veil pointer-events-none absolute inset-0 origin-left rounded bg-[#07070B]/92 ring-1 ring-[#E2C07D]/25"
        >
          <span className="flex h-full items-center justify-between px-2.5 font-mono text-[10px] tracking-[0.22em] text-foreground/45">
            <span>██████████████████</span>
            <span className="hidden text-[9px] uppercase tracking-[0.18em] text-primary/90 sm:inline">
              Hover / tap to un-redact
            </span>
          </span>
        </span>

        <p
          className={`redacted-copy font-sans leading-relaxed text-[#E4E4E7] ${
            compact ? "text-xs" : "text-xs sm:text-[13px]"
          }`}
        >
          {note.note}
        </p>
      </div>
    </button>
  );
});
