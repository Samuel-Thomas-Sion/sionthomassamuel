import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpDown, CheckCircle2, Eye, Lightbulb, RotateCcw } from "lucide-react";
import {
  applyMove,
  fenToBoard,
  FILES,
  getLegalMoves,
  hasAnyLegalMove,
  isCheckmate,
  isInCheck,
  pieceLabel,
  RANKS,
  SIGNATURE_PUZZLE,
  STANDARD_FEN,
  type BoardMap,
  type Color,
  type Piece,
  type Square,
} from "@/lib/chess";

type Mode = "puzzle" | "sandbox";
type FeedbackTone = "neutral" | "hint" | "error" | "success";

const PieceSvg = memo(function PieceSvg({ piece }: { piece: Piece }) {
  const isWhite = piece.color === "w";
  const fill = isWhite ? "#FAF6EE" : "#141216";
  const stroke = isWhite ? "#1B1713" : "#E5C17B";
  const detail = isWhite ? "#3B3228" : "#C5A362";

  return (
    <svg
      viewBox="0 0 45 45"
      className="pointer-events-none h-[82%] w-[82%] select-none drop-shadow-[0_2px_2.5px_rgba(0,0,0,0.48)]"
      aria-hidden="true"
    >
      {piece.type === "k" && (
        <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22.5 11.63V6M20 8h5" stroke={stroke} fill="none" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke={detail} strokeWidth="1.15" />
        </g>
      )}
      {piece.type === "q" && (
        <g fill={fill} stroke={stroke} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="12" r="2.3" />
          <circle cx="14" cy="9" r="2.3" />
          <circle cx="22.5" cy="8" r="2.3" />
          <circle cx="31" cy="9" r="2.3" />
          <circle cx="39" cy="12" r="2.3" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detail} strokeWidth="1.15" />
        </g>
      )}
      {piece.type === "r" && (
        <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M11 14h23" fill="none" stroke={detail} strokeWidth="1.15" />
        </g>
      )}
      {piece.type === "b" && (
        <g fill={fill} stroke={stroke} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.3" />
          <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke={detail} strokeWidth="1.25" />
        </g>
      )}
      {piece.type === "n" && (
        <g fill={fill} stroke={stroke} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
          <circle cx="9.5" cy="25.5" r="0.85" fill={detail} stroke="none" />
          <circle cx="15" cy="15.5" r="1.1" fill={detail} stroke="none" />
        </g>
      )}
      {piece.type === "p" && (
        <path
          d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.65"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
});

export const ChessBoard = memo(function ChessBoard() {
  const [mode, setMode] = useState<Mode>("puzzle");
  const [flipped, setFlipped] = useState(false);
  const [board, setBoard] = useState<BoardMap>(() => fenToBoard(SIGNATURE_PUZZLE.fen));
  const [turn, setTurn] = useState<Color>(SIGNATURE_PUZZLE.turn);
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [puzzleStep, setPuzzleStep] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hintSquare, setHintSquare] = useState<Square | null>(null);
  const [moveLog, setMoveLog] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; tone: FeedbackTone }>({
    text: SIGNATURE_PUZZLE.prompt,
    tone: "neutral",
  });

  const timersRef = useRef<number[]>([]);

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearPendingTimers(), []);

  const legalTargets = useMemo(() => {
    if (!selected) return [];
    if (mode === "puzzle" && solved) return [];
    return getLegalMoves(board, selected, turn);
  }, [board, mode, selected, solved, turn]);

  const resetForMode = (targetMode: Mode) => {
    clearPendingTimers();
    setMode(targetMode);
    setSelected(null);
    setLastMove(null);
    setHintSquare(null);
    setMoveLog([]);
    if (targetMode === "puzzle") {
      setBoard(fenToBoard(SIGNATURE_PUZZLE.fen));
      setTurn(SIGNATURE_PUZZLE.turn);
      setPuzzleStep(0);
      setSolved(false);
      setFeedback({ text: SIGNATURE_PUZZLE.prompt, tone: "neutral" });
    } else {
      setBoard(fenToBoard(STANDARD_FEN));
      setTurn("w");
      setPuzzleStep(0);
      setSolved(false);
      setFeedback({ text: "Free Play — White to move. Click any piece to play.", tone: "neutral" });
    }
  };

  const handleHint = () => {
    if (mode !== "puzzle" || solved) return;
    const step = SIGNATURE_PUZZLE.steps[puzzleStep];
    if (!step) return;
    setSelected(step.playerFrom);
    setHintSquare(step.playerFrom);
    setFeedback({ text: step.hintText, tone: "hint" });
  };

  const handleSolution = () => {
    if (mode !== "puzzle") return;
    clearPendingTimers();
    setSelected(null);
    setHintSquare(null);

    const step0 = SIGNATURE_PUZZLE.steps[0];
    const step1 = SIGNATURE_PUZZLE.steps[1];
    if (!step0 || !step1) return;

    const startBoard = fenToBoard(SIGNATURE_PUZZLE.fen);
    const afterWhite1 = applyMove(startBoard, step0.playerFrom, step0.playerTo);
    const afterBlack1 =
      step0.replyFrom && step0.replyTo
        ? applyMove(afterWhite1, step0.replyFrom, step0.replyTo)
        : afterWhite1;
    const afterWhite2 = applyMove(afterBlack1, step1.playerFrom, step1.playerTo);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setBoard(afterWhite2);
      setLastMove({ from: step1.playerFrom, to: step1.playerTo });
      setPuzzleStep(SIGNATURE_PUZZLE.steps.length);
      setSolved(true);
      setTurn("b");
      setMoveLog([step0.playerSan, step0.replySan ?? "", step1.playerSan].filter(Boolean));
      setFeedback({ text: "Solution: 1. Qb8+! Nxb8 2. Rd8# — Checkmate.", tone: "success" });
      return;
    }

    setBoard(afterWhite1);
    setLastMove({ from: step0.playerFrom, to: step0.playerTo });
    setMoveLog([step0.playerSan]);
    setFeedback({ text: "Solution: 1. Qb8+! — deflecting the d7 knight.", tone: "hint" });

    const t1 = window.setTimeout(() => {
      setBoard(afterBlack1);
      if (step0.replyFrom && step0.replyTo) {
        setLastMove({ from: step0.replyFrom, to: step0.replyTo });
      }
      setMoveLog([step0.playerSan, step0.replySan ?? ""].filter(Boolean));
      setFeedback({ text: "1... Nxb8 — Black's only legal reply.", tone: "hint" });
    }, 550);

    const t2 = window.setTimeout(() => {
      setBoard(afterWhite2);
      setLastMove({ from: step1.playerFrom, to: step1.playerTo });
      setPuzzleStep(SIGNATURE_PUZZLE.steps.length);
      setSolved(true);
      setTurn("b");
      setMoveLog([step0.playerSan, step0.replySan ?? "", step1.playerSan].filter(Boolean));
      setFeedback({ text: "Solution: 1. Qb8+! Nxb8 2. Rd8# — Checkmate.", tone: "success" });
    }, 1150);

    timersRef.current.push(t1, t2);
  };

  const handleSquareClick = (sq: Square) => {
    if (mode === "puzzle" && solved) return;
    if (mode === "puzzle" && turn !== "w") return;

    const clickedPiece = board[sq];

    if (selected && legalTargets.includes(sq)) {
      if (mode === "puzzle") {
        const expected = SIGNATURE_PUZZLE.steps[puzzleStep];
        if (!expected) return;

        if (selected === expected.playerFrom && sq === expected.playerTo) {
          clearPendingTimers();
          const afterPlayer = applyMove(board, selected, sq);
          setBoard(afterPlayer);
          setSelected(null);
          setHintSquare(null);
          setLastMove({ from: selected, to: sq });
          setMoveLog((prev) => [...prev, expected.playerSan]);

          if (expected.replyFrom && expected.replyTo) {
            setTurn("b");
            setFeedback({ text: `${expected.playerSan} — Black must capture...`, tone: "success" });
            const replyFrom = expected.replyFrom;
            const replyTo = expected.replyTo;
            const replySan = expected.replySan;
            const delay =
              typeof window !== "undefined" &&
              window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? 0
                : 420;
            const timerId = window.setTimeout(() => {
              const afterReply = applyMove(afterPlayer, replyFrom, replyTo);
              setBoard(afterReply);
              setLastMove({ from: replyFrom, to: replyTo });
              setTurn("w");
              setPuzzleStep((prev) => prev + 1);
              if (replySan) setMoveLog((prev) => [...prev, replySan]);
              setFeedback({ text: expected.successText, tone: "success" });
            }, delay);
            timersRef.current.push(timerId);
          } else {
            setPuzzleStep((prev) => prev + 1);
            setSolved(true);
            setTurn("b");
            setFeedback({ text: expected.successText, tone: "success" });
          }
        } else {
          setSelected(null);
          setFeedback({
            text:
              puzzleStep === 0
                ? "Not the winning tactic — look for a forcing queen check on the 8th rank."
                : "Not quite — the d-file is open for an immediate checkmate.",
            tone: "error",
          });
        }
        return;
      }

      // Free Play / Sandbox mode
      const nextBoard = applyMove(board, selected, sq);
      const nextTurn: Color = turn === "w" ? "b" : "w";
      setBoard(nextBoard);
      setSelected(null);
      setLastMove({ from: selected, to: sq });
      setTurn(nextTurn);
      setMoveLog((prev) => [...prev, `${selected}→${sq}`]);

      if (isCheckmate(nextBoard, nextTurn)) {
        setFeedback({
          text: `Checkmate — ${turn === "w" ? "White" : "Black"} wins.`,
          tone: "success",
        });
      } else if (!hasAnyLegalMove(nextBoard, nextTurn)) {
        setFeedback({
          text: "Stalemate — draw. Click Reset Board to play again.",
          tone: "hint",
        });
      } else if (isInCheck(nextBoard, nextTurn)) {
        setFeedback({
          text: `${nextTurn === "w" ? "White" : "Black"} to move (in check).`,
          tone: "hint",
        });
      } else {
        setFeedback({
          text: `${nextTurn === "w" ? "White" : "Black"} to move.`,
          tone: "neutral",
        });
      }
      return;
    }

    if (clickedPiece && clickedPiece.color === turn) {
      setSelected((current) => (current === sq ? null : sq));
      return;
    }

    setSelected(null);
  };

  const displayRanks = flipped ? [...RANKS].reverse() : [...RANKS];
  const displayFiles = flipped ? [...FILES].reverse() : [...FILES];

  const feedbackColor =
    feedback.tone === "success"
      ? "text-primary"
      : feedback.tone === "error"
        ? "text-[#e5a07b]"
        : feedback.tone === "hint"
          ? "text-foreground"
          : "text-muted-foreground";

  return (
    <div className="chess-board-shell w-full rounded-2xl p-5 sm:p-6">
      {/* Header + Sliding Pill Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
            {mode === "puzzle" ? SIGNATURE_PUZZLE.source : "Sandbox Board"}
          </p>
          <h3 className="mt-0.5 font-serif text-xl font-semibold text-foreground sm:text-2xl">
            {mode === "puzzle" ? SIGNATURE_PUZZLE.title : "Free Play"}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="Chessboard mode"
          className="relative grid grid-cols-2 items-center rounded-full border border-white/[0.08] bg-[#070709]/85 p-1"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-gradient-to-b from-[#E5C17B]/20 to-[#D4AF37]/10 ring-1 ring-[#E5C17B]/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ transform: `translateX(${mode === "puzzle" ? 0 : 100}%)` }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={mode === "puzzle"}
            onClick={() => resetForMode("puzzle")}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-300 ${
              mode === "puzzle" ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Tactical Puzzle
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "sandbox"}
            onClick={() => resetForMode("sandbox")}
            className={`relative z-10 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-300 ${
              mode === "sandbox" ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Free Play
          </button>
        </div>
      </div>

      {/* Prompt / Live Feedback */}
      <div
        role="status"
        aria-live="polite"
        className="mt-4 flex min-h-11 items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#070709]/75 px-3.5 py-2.5 text-xs leading-relaxed"
      >
        <div className={`flex items-start gap-2 ${feedbackColor}`}>
          {feedback.tone === "success" && (
            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
        {moveLog.length > 0 && (
          <span className="shrink-0 font-mono text-[11px] tabular-nums text-faint">
            {moveLog.slice(-3).join(" ")}
          </span>
        )}
      </div>

      {/* 8x8 Collector's Obsidian & Brushed Champagne-Ivory Board */}
      <div className="mt-5">
        <div className="chess-board-frame mx-auto max-w-[min(100%,480px)]">
          <div
            role="group"
            aria-label="Interactive 8 by 8 chessboard"
            className="grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-[6px] select-none"
          >
            {displayRanks.map((rank, rIdx) =>
              displayFiles.map((file, fIdx) => {
                const sq = `${file}${rank}` as Square;
                const fileNum = file.charCodeAt(0) - 97;
                const rankNum = Number(rank) - 1;
                const isLight = (fileNum + rankNum) % 2 === 1;
                const piece = board[sq];
                const isSelected = selected === sq;
                const isTarget = legalTargets.includes(sq);
                const isLast = lastMove?.from === sq || lastMove?.to === sq;
                const isHint = hintSquare === sq && !isSelected;

                const showRankLabel = fIdx === 0;
                const showFileLabel = rIdx === 7;
                const coordClass = isLight ? "text-[#3B3124]/85" : "text-[#D8C7A5]/75";

                return (
                  <button
                    key={sq}
                    type="button"
                    data-square={sq}
                    aria-label={
                      piece
                        ? `${sq}, ${pieceLabel(piece)}${isTarget ? ", capture target" : ""}`
                        : `${sq}, empty${isTarget ? ", legal move" : ""}`
                    }
                    onClick={() => handleSquareClick(sq)}
                    className={`chess-square relative flex aspect-square items-center justify-center p-0 transition-all duration-150 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ${
                      isLight ? "chess-sq-light" : "chess-sq-dark"
                    } ${isLast ? "chess-sq-last" : ""} ${isSelected ? "chess-sq-selected" : ""} ${
                      isHint ? "chess-sq-hint" : ""
                    }`}
                  >
                    {showRankLabel && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-1 top-0.5 font-mono text-[9px] font-semibold leading-none ${coordClass}`}
                      >
                        {rank}
                      </span>
                    )}
                    {showFileLabel && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute bottom-0.5 right-1 font-mono text-[9px] font-semibold leading-none ${coordClass}`}
                      >
                        {file}
                      </span>
                    )}

                    {piece && <PieceSvg piece={piece} />}

                    {isTarget && !piece && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none size-[26%] rounded-full ${
                          isLight ? "bg-[#211D19]/45" : "bg-[#E5C17B]/75"
                        }`}
                      />
                    )}
                    {isTarget && piece && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[7%] rounded-full border-[2.5px] border-[#D4AF37]"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Compact Utility Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => resetForMode(mode)}
            className="btn-champagne inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.1] bg-surface/80 px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface hover:text-primary"
          >
            <RotateCcw className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>Reset Board</span>
          </button>

          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="btn-champagne inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.1] bg-surface/80 px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface hover:text-primary"
          >
            <ArrowUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span>Flip Board</span>
          </button>
        </div>

        {mode === "puzzle" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleHint}
              disabled={solved}
              className="btn-champagne inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/18 disabled:pointer-events-none disabled:opacity-40"
            >
              <Lightbulb className="size-3.5 text-primary" aria-hidden="true" />
              <span>Hint</span>
            </button>
            <button
              type="button"
              onClick={handleSolution}
              disabled={solved}
              className="btn-champagne inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.1] bg-surface/80 px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface hover:text-primary disabled:pointer-events-none disabled:opacity-40"
            >
              <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>Solution</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

export default ChessBoard;
