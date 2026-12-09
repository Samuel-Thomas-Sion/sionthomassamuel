import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { BookOpen, X } from "lucide-react";
import { manuscriptAuthorNotes } from "@/data/manuscriptNotes";
import { thrillerPrologueBlocks, thrillerPrologueMeta } from "@/data/thrillerPrologue";
import { RedactedNote } from "./RedactedNote";

interface PrologueReaderModalProps {
  open: boolean;
  onClose: () => void;
  returnFocusTo?: HTMLElement | null;
}

export function PrologueReaderModal({ open, onClose, returnFocusTo }: PrologueReaderModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const updateProgress = useCallback(() => {
    const scroller = scrollContainerRef.current;
    const bar = progressBarRef.current;
    if (!scroller || !bar) return;
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    const ratio = maxScroll <= 0 ? 1 : Math.min(1, Math.max(0, scroller.scrollTop / maxScroll));
    bar.style.transform = `scaleX(${ratio})`;
  }, []);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", updateProgress, { passive: true });

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
      updateProgress();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", updateProgress);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      returnFocusTo?.focus?.();
    };
  }, [open, onClose, returnFocusTo, updateProgress]);

  const handleBackdropClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  if (!open || typeof document === "undefined") return null;

  let openingParagraphRendered = false;

  const modalContent = (
    <div
      className="prologue-backdrop fixed inset-0 z-[85] flex items-center justify-center bg-black/78 p-3 backdrop-blur-md sm:p-6"
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="prologue-modal-title"
        aria-describedby="prologue-modal-subtitle"
        className="prologue-sheet relative flex max-h-[92svh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0B0B0F]/95 shadow-[0_36px_100px_-18px_rgba(0,0,0,0.95)] backdrop-blur-2xl sm:max-h-[88svh]"
      >
        {/* Top 1.5px Brushed Champagne-Gold Reading Progress Bar (Zero-Rerender Compositor Transform) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[1.5px] bg-white/[0.06]"
          aria-hidden="true"
        >
          <div
            ref={progressBarRef}
            className="prologue-progress-bar h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#B89867] via-[#E2C07D] to-[#FFF1CE]"
          />
        </div>

        {/* Subtle Top Ambient Glow (Champagne Gold in Portfolio / Venetian Crimson in Manuscript Mode) */}
        <div
          className="prologue-ambient-glow pointer-events-none absolute inset-x-0 top-0 h-44 opacity-50"
          aria-hidden="true"
        />

        {/* Editorial Running Header & Close Control */}
        <header className="relative z-20 flex shrink-0 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0B0B0F]/90 px-5 py-3.5 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            <BookOpen className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate text-[#E4E4E7]">{thrillerPrologueMeta.workTitle}</span>
            <span className="hidden text-white/25 sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden shrink-0 text-primary/90 sm:inline">
              {thrillerPrologueMeta.readTime}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close prologue reader"
            data-cursor="CLOSE"
            data-sound-own="true"
            className="btn-gold-glass magnetic ripple inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E4E4E7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80"
          >
            <span>Close</span>
            <span className="text-primary/80" aria-hidden="true">
              (ESC)
            </span>
            <X className="size-3.5 text-primary" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Book Manuscript Body */}
        <div
          ref={scrollContainerRef}
          onScroll={updateProgress}
          className="prologue-scroll relative z-10 flex-1 overflow-y-auto overscroll-contain px-6 py-10 sm:px-12 sm:py-14"
        >
          <article className="mx-auto max-w-[62ch]">
            {/* Chapter Title Page Header */}
            <div className="text-center">
              <h2
                id="prologue-modal-title"
                className="font-serif text-4xl font-semibold tracking-[0.14em] text-[#F7F1E3] sm:text-5xl"
              >
                {thrillerPrologueMeta.chapterLabel}
              </h2>
              <p
                id="prologue-modal-subtitle"
                className="mt-2 font-serif text-xl italic tracking-[0.04em] text-primary sm:text-2xl"
              >
                {thrillerPrologueMeta.chapterTitle}
              </p>
              <div
                className="gold-hairline mx-auto mt-6 h-px w-28 opacity-80"
                aria-hidden="true"
              />
            </div>

            {/* Opening Epigraph */}
            <figure className="mx-auto my-9 max-w-[50ch] border-y border-white/[0.08] py-6 text-center">
              <blockquote className="font-serif text-lg italic leading-relaxed text-[#EDE7DA] sm:text-[1.25rem]">
                {thrillerPrologueMeta.epigraph}
              </blockquote>
              <figcaption className="mt-3 font-mono text-[11px] tracking-[0.16em] text-primary/85">
                — {thrillerPrologueMeta.epigraphSource}
              </figcaption>
            </figure>

            {/* Scene Dateline */}
            <p className="mb-8 font-mono text-xs uppercase tracking-[0.24em] text-primary">
              {thrillerPrologueMeta.dateline}
            </p>

            {/* Multi-Paragraph Prologue Prose */}
            <div className="space-y-6 font-sans text-base leading-[1.85] text-[#E4E4E7] md:text-lg">
              {thrillerPrologueBlocks.map((block, index) => {
                if (block.type === "divider") {
                  return (
                    <div
                      key={`divider-${index}`}
                      className="my-10 flex items-center justify-center gap-4 py-2 text-primary/80"
                      aria-hidden="true"
                    >
                      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#E2C07D]/55" />
                      <span className="font-serif text-sm tracking-[0.45em] text-primary">
                        ◇ ◈ ◇
                      </span>
                      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#E2C07D]/55" />
                    </div>
                  );
                }

                if (block.type === "alert") {
                  return (
                    <div
                      key={`alert-${index}`}
                      role="note"
                      className="my-8 rounded-xl border border-[#E2C07D]/30 bg-[#14100A]/80 px-5 py-4 text-center font-mono text-xs font-medium tracking-[0.16em] text-[#F5D99B] sm:text-[13px]"
                    >
                      {block.text}
                    </div>
                  );
                }

                if (block.type === "dispatch") {
                  return (
                    <div
                      key={`dispatch-${index}`}
                      role="note"
                      className="mx-auto my-8 max-w-md rounded-xl border border-white/[0.1] bg-[#07070B]/90 px-6 py-5 text-center font-mono text-xs uppercase tracking-[0.22em] text-[#F5E7C8] sm:text-[13px]"
                    >
                      <div className="space-y-2">
                        {block.lines.map((line, lineIdx) => (
                          <p
                            key={`${line}-${lineIdx}`}
                            className={
                              lineIdx === 0
                                ? "font-semibold text-primary"
                                : lineIdx === block.lines.length - 1
                                  ? "pt-1 text-[#F5D99B]"
                                  : "text-[#E4E4E7]"
                            }
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (block.type === "closing") {
                  return (
                    <p
                      key={`closing-${index}`}
                      className="pt-4 text-center font-serif text-xl font-semibold tracking-[0.24em] text-primary sm:text-2xl"
                    >
                      {block.text}
                    </p>
                  );
                }

                const isOpening = !openingParagraphRendered;
                openingParagraphRendered = true;

                return (
                  <p
                    key={`p-${index}`}
                    className={isOpening ? "prologue-dropcap text-[#E4E4E7]" : "text-[#E4E4E7]"}
                  >
                    {block.text}
                  </p>
                );
              })}
            </div>

            {/* Interactive Redacted Margin Annotations */}
            <aside
              aria-label="Redacted author margin notes"
              className="mt-12 space-y-3 border-t border-white/[0.08] pt-8"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
                  Editorial Margin Dossier · Classified Notes
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Hover or tap to un-redact
                </span>
              </div>
              <div className="space-y-2.5">
                {manuscriptAuthorNotes.map((note) => (
                  <RedactedNote key={note.id} note={note} />
                ))}
              </div>
            </aside>

            {/* Bottom Colophon */}
            <footer className="mt-12 border-t border-white/[0.08] pt-8 text-center">
              <div
                className="gold-hairline mx-auto mb-5 h-px w-20 opacity-65"
                aria-hidden="true"
              />
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {thrillerPrologueMeta.colophon}
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  data-cursor="CLOSE"
                  data-sound-own="true"
                  className="btn-gold-glass magnetic ripple inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-6 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/80"
                >
                  Return to Portfolio
                </button>
              </div>
            </footer>
          </article>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export default PrologueReaderModal;
