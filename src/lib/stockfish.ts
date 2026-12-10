import { Chess, type Move } from "chess.js";

export type DifficultyId = "beginner" | "casual" | "club" | "master" | "grandmaster";

export interface DifficultyPreset {
  id: DifficultyId;
  label: string;
  shortLabel: string;
  elo: string;
  skillLevel: number;
  maxError: number;
  probability: number;
  depth: number;
  movetimeMs: number;
  fallbackDepth: number;
  fallbackBlunderRate: number;
}

export const DIFFICULTY_PRESETS: readonly DifficultyPreset[] = [
  {
    id: "beginner",
    label: "Beginner",
    shortLabel: "Beginner",
    elo: "~800",
    skillLevel: 1,
    maxError: 750,
    probability: 35,
    depth: 3,
    movetimeMs: 220,
    fallbackDepth: 1,
    fallbackBlunderRate: 0.42,
  },
  {
    id: "casual",
    label: "Casual",
    shortLabel: "Casual",
    elo: "~1200",
    skillLevel: 5,
    maxError: 450,
    probability: 65,
    depth: 6,
    movetimeMs: 320,
    fallbackDepth: 2,
    fallbackBlunderRate: 0.2,
  },
  {
    id: "club",
    label: "Club",
    shortLabel: "Club",
    elo: "~1650",
    skillLevel: 10,
    maxError: 220,
    probability: 95,
    depth: 10,
    movetimeMs: 480,
    fallbackDepth: 2,
    fallbackBlunderRate: 0.05,
  },
  {
    id: "master",
    label: "Master",
    shortLabel: "Master",
    elo: "~2150",
    skillLevel: 16,
    maxError: 60,
    probability: 120,
    depth: 13,
    movetimeMs: 720,
    fallbackDepth: 3,
    fallbackBlunderRate: 0,
  },
  {
    id: "grandmaster",
    label: "Grandmaster",
    shortLabel: "GM",
    elo: "2600+",
    skillLevel: 20,
    maxError: 0,
    probability: 128,
    depth: 16,
    movetimeMs: 1050,
    fallbackDepth: 3,
    fallbackBlunderRate: 0,
  },
] as const;

export function getDifficultyPreset(id: DifficultyId): DifficultyPreset {
  return DIFFICULTY_PRESETS.find((p) => p.id === id) ?? DIFFICULTY_PRESETS[2]!;
}

export interface EngineEvaluation {
  type: "cp" | "mate";
  /** Score normalized from White's perspective (+ = White advantage, - = Black advantage). */
  value: number;
  depth?: number | undefined;
}

export interface EngineMoveResult {
  from: string;
  to: string;
  promotion?: "q" | "r" | "b" | "n";
  engineSource: "stockfish" | "fallback";
  evaluation?: EngineEvaluation | undefined;
}

function parseUciMove(uci: string): { from: string; to: string; promotion?: "q" | "r" | "b" | "n" } | null {
  const clean = uci.trim();
  if (clean.length < 4 || clean === "(none)") return null;
  const from = clean.slice(0, 2);
  const to = clean.slice(2, 4);
  const promoChar = clean[4];
  if (promoChar === "q" || promoChar === "r" || promoChar === "b" || promoChar === "n") {
    return { from, to, promotion: promoChar };
  }
  return { from, to };
}

function supportsWasm(): boolean {
  try {
    return (
      typeof WebAssembly === "object" &&
      typeof WebAssembly.validate === "function" &&
      WebAssembly.validate(Uint8Array.of(0x0, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00))
    );
  } catch {
    return false;
  }
}

/* ============================================================================
   Built-in Alpha-Beta Minimax Fallback (used only if Web Workers are unavailable,
   e.g. jsdom test runner or restricted browser environments)
   ============================================================================ */

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const CENTER_BONUS = [
  0, 0, 0, 0, 0, 0, 0, 0,
  5, 10, 10, -20, -20, 10, 10, 5,
  5, -5, -10, 0, 0, -10, -5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, 5, 10, 25, 25, 10, 5, 5,
  10, 10, 20, 30, 30, 20, 10, 10,
  50, 50, 50, 50, 50, 50, 50, 50,
  0, 0, 0, 0, 0, 0, 0, 0,
];

function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === "w" ? -100000 : 100000;
  }
  if (chess.isDraw()) return 0;

  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const sq = board[r]?.[f];
      if (!sq) continue;
      const base = PIECE_VALUES[sq.type] ?? 0;
      const idx = sq.color === "w" ? (7 - r) * 8 + f : r * 8 + f;
      const pos = sq.type === "p" ? (CENTER_BONUS[idx] ?? 0) : (f >= 2 && f <= 5 && r >= 2 && r <= 5 ? 12 : 0);
      score += sq.color === "w" ? base + pos : -(base + pos);
    }
  }
  return score;
}

/** Fast deterministic centipawn / mate snapshot from White's perspective for any FEN. */
export function evaluatePositionSnapshot(fen: string): EngineEvaluation {
  try {
    const chess = new Chess(fen);
    if (chess.isCheckmate()) {
      return { type: "mate", value: chess.turn() === "w" ? -1 : 1 };
    }
    if (chess.isDraw()) {
      return { type: "cp", value: 0 };
    }
    return { type: "cp", value: evaluateBoard(chess) };
  } catch {
    return { type: "cp", value: 0 };
  }
}

function parseInfoEvaluation(line: string, sideToMove: "w" | "b"): EngineEvaluation | null {
  if (!line.startsWith("info ") || !line.includes(" score ")) return null;
  const match = /\bscore\s+(cp|mate)\s+(-?\d+)/.exec(line);
  if (!match) return null;
  const kind = match[1] as "cp" | "mate";
  const raw = Number(match[2]);
  if (!Number.isFinite(raw)) return null;
  const depthMatch = /\bdepth\s+(\d+)/.exec(line);
  const depth = depthMatch ? Number(depthMatch[1]) : undefined;
  const sign = sideToMove === "w" ? 1 : -1;
  return {
    type: kind,
    value: raw * sign,
    depth: Number.isFinite(depth) ? depth : undefined,
  };
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => {
    const aScore = (a.captured ? (PIECE_VALUES[a.captured] ?? 0) * 4 : 0) + (a.promotion ? 800 : 0);
    const bScore = (b.captured ? (PIECE_VALUES[b.captured] ?? 0) * 4 : 0) + (b.promotion ? 800 : 0);
    return bScore - aScore;
  });
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }
  const moves = orderMoves(chess.moves({ verbose: true }));
  if (maximizing) {
    let best = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const val = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      if (val > best) best = val;
      if (val > alpha) alpha = val;
      if (beta <= alpha) break;
    }
    return best;
  }
  let best = Infinity;
  for (const move of moves) {
    chess.move(move);
    const val = minimax(chess, depth - 1, alpha, beta, true);
    chess.undo();
    if (val < best) best = val;
    if (val < beta) beta = val;
    if (beta <= alpha) break;
  }
  return best;
}

export function computeFallbackMove(fen: string, preset: DifficultyPreset): EngineMoveResult | null {
  const chess = new Chess(fen);
  const moves = orderMoves(chess.moves({ verbose: true }));
  if (moves.length === 0) return null;

  const maximizing = chess.turn() === "w";
  const scored: { move: Move; score: number }[] = [];

  for (const move of moves) {
    chess.move(move);
    const score = minimax(chess, Math.max(0, preset.fallbackDepth - 1), -Infinity, Infinity, !maximizing);
    chess.undo();
    scored.push({ move, score });
  }

  scored.sort((a, b) => (maximizing ? b.score - a.score : a.score - b.score));

  let chosenEntry = scored[0]!;
  if (preset.fallbackBlunderRate > 0 && scored.length > 1 && Math.random() < preset.fallbackBlunderRate) {
    const poolSize = Math.min(scored.length, preset.id === "beginner" ? 6 : 3);
    chosenEntry = scored[Math.floor(Math.random() * poolSize)]!;
  }
  const chosen = chosenEntry.move;
  const evaluation: EngineEvaluation =
    Math.abs(chosenEntry.score) >= 90000
      ? { type: "mate", value: chosenEntry.score > 0 ? 1 : -1 }
      : { type: "cp", value: chosenEntry.score, depth: preset.fallbackDepth };

  const promo = chosen.promotion;
  if (promo === "q" || promo === "r" || promo === "b" || promo === "n") {
    return {
      from: chosen.from,
      to: chosen.to,
      promotion: promo,
      engineSource: "fallback",
      evaluation,
    };
  }
  return {
    from: chosen.from,
    to: chosen.to,
    engineSource: "fallback",
    evaluation,
  };
}

/* ============================================================================
   Stockfish Web Worker Controller (Single-Threaded UCI — Zero SharedArrayBuffer)
   ============================================================================ */

export class StockfishController {
  private worker: Worker | null = null;
  private readyPromise: Promise<boolean> | null = null;
  private activeSearchId = 0;
  private searching = false;
  private pendingResolve: ((result: EngineMoveResult | null) => void) | null = null;
  private pendingEvalCallback: ((evalInfo: EngineEvaluation) => void) | null = null;
  private pendingSearchTurn: "w" | "b" = "w";
  private lastSearchEval: EngineEvaluation | undefined = undefined;
  private pendingTimeout: number | null = null;
  private readyWaiters: Array<() => void> = [];
  private workerBroken = false;

  private clearPendingSearch(result: EngineMoveResult | null = null) {
    if (this.pendingTimeout !== null && typeof window !== "undefined") {
      window.clearTimeout(this.pendingTimeout);
      this.pendingTimeout = null;
    }
    this.pendingEvalCallback = null;
    const resolver = this.pendingResolve;
    this.pendingResolve = null;
    if (resolver) resolver(result);
  }

  private waitForReady(worker: Worker, timeoutMs = 2000): Promise<boolean> {
    return new Promise((resolve) => {
      let done = false;
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        resolve(ok);
      };
      const timer = window.setTimeout(() => finish(false), timeoutMs);
      this.readyWaiters.push(() => finish(true));
      try {
        worker.postMessage("isready");
      } catch {
        finish(false);
      }
    });
  }

  private createWorker(scriptPath: string): Promise<Worker> {
    return new Promise((resolve, reject) => {
      if (typeof window === "undefined" || typeof Worker === "undefined") {
        reject(new Error("Web Workers unavailable"));
        return;
      }

      let settled = false;
      let worker: Worker;
      try {
        worker = new Worker(scriptPath);
      } catch (err) {
        reject(err);
        return;
      }

      const timeoutId = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          worker.terminate();
          reject(new Error("Stockfish initialization timed out"));
        }
      }, 6000);

      const handleBootMessage = (event: MessageEvent) => {
        const line = typeof event.data === "string" ? event.data : String(event.data ?? "");
        if (line.includes("uciok")) {
          worker.postMessage("setoption name Hash value 16");
          worker.postMessage("isready");
        } else if (line.includes("readyok")) {
          if (!settled) {
            settled = true;
            window.clearTimeout(timeoutId);
            worker.removeEventListener("message", handleBootMessage);
            worker.removeEventListener("error", handleBootError);
            resolve(worker);
          }
        }
      };

      const handleBootError = (err: ErrorEvent) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timeoutId);
          worker.terminate();
          reject(new Error(err.message || "Stockfish worker failed to load"));
        }
      };

      worker.addEventListener("message", handleBootMessage);
      worker.addEventListener("error", handleBootError);
      worker.postMessage("uci");
    });
  }

  private async ensureReady(): Promise<boolean> {
    if (this.workerBroken) return false;
    if (this.worker) return true;
    if (this.readyPromise) return this.readyPromise;

    this.readyPromise = (async () => {
      if (typeof window === "undefined" || typeof Worker === "undefined") {
        this.workerBroken = true;
        return false;
      }

      const candidates = supportsWasm()
        ? ["/stockfish/stockfish.wasm.js", "/stockfish/stockfish.js"]
        : ["/stockfish/stockfish.js"];

      for (const scriptPath of candidates) {
        try {
          const worker = await this.createWorker(scriptPath);
          worker.addEventListener("message", this.handleRuntimeMessage);
          worker.addEventListener("error", () => {
            this.workerBroken = true;
            this.searching = false;
            this.clearPendingSearch(null);
          });
          this.worker = worker;
          return true;
        } catch {
          // Try next engine candidate
        }
      }

      this.workerBroken = true;
      return false;
    })();

    return this.readyPromise;
  }

  private handleRuntimeMessage = (event: MessageEvent) => {
    const line = typeof event.data === "string" ? event.data : String(event.data ?? "");
    if (line.includes("readyok")) {
      const waiters = this.readyWaiters.splice(0, this.readyWaiters.length);
      waiters.forEach((fn) => fn());
      return;
    }
    const evalInfo = parseInfoEvaluation(line, this.pendingSearchTurn);
    if (evalInfo && this.searching) {
      this.lastSearchEval = evalInfo;
      this.pendingEvalCallback?.(evalInfo);
      return;
    }
    if (!line.startsWith("bestmove")) return;
    this.searching = false;
    if (!this.pendingResolve) return;
    const token = line.split(/\s+/)[1] ?? "";
    const parsed = parseUciMove(token);
    if (parsed) {
      this.clearPendingSearch({
        ...parsed,
        engineSource: "stockfish",
        evaluation: this.lastSearchEval,
      });
    } else {
      this.clearPendingSearch(null);
    }
  };

  public cancelSearch() {
    this.activeSearchId += 1;
    this.clearPendingSearch(null);
    if (this.worker && this.searching) {
      try {
        this.worker.postMessage("stop");
      } catch {
        // Ignore stopped worker
      }
    }
  }

  public resetGame() {
    this.cancelSearch();
    if (this.worker) {
      try {
        this.worker.postMessage("ucinewgame");
        this.worker.postMessage("isready");
      } catch {
        // Ignore
      }
    }
  }

  public async findBestMove(
    fen: string,
    difficulty: DifficultyId,
    onEvaluation?: (evalInfo: EngineEvaluation) => void,
  ): Promise<EngineMoveResult | null> {
    const preset = getDifficultyPreset(difficulty);
    const searchId = ++this.activeSearchId;

    this.clearPendingSearch(null);

    const ready = await this.ensureReady();
    if (searchId !== this.activeSearchId) return null;

    if (!ready || !this.worker) {
      const fallback = computeFallbackMove(fen, preset);
      if (fallback?.evaluation) onEvaluation?.(fallback.evaluation);
      return fallback;
    }

    const worker = this.worker;

    // Flush any previously cancelled search before starting the next UCI go command
    if (this.searching) {
      try {
        worker.postMessage("stop");
      } catch {
        // Ignore
      }
      await this.waitForReady(worker);
      if (searchId !== this.activeSearchId) return null;
    }

    const turnToken = fen.split(/\s+/)[1];
    this.pendingSearchTurn = turnToken === "b" ? "b" : "w";
    this.lastSearchEval = undefined;

    const result = await new Promise<EngineMoveResult | null>((resolve) => {
      this.pendingResolve = resolve;
      this.pendingEvalCallback = onEvaluation ?? null;
      this.searching = true;
      this.pendingTimeout = window.setTimeout(() => {
        if (searchId === this.activeSearchId) {
          try {
            worker.postMessage("stop");
          } catch {
            // Ignore
          }
          this.searching = false;
          this.clearPendingSearch(computeFallbackMove(fen, preset));
        }
      }, preset.movetimeMs + 3500);

      try {
        worker.postMessage(`setoption name Skill Level value ${preset.skillLevel}`);
        worker.postMessage(`setoption name Skill Level Maximum Error value ${preset.maxError}`);
        worker.postMessage(`setoption name Skill Level Probability value ${preset.probability}`);
        worker.postMessage(`position fen ${fen}`);
        worker.postMessage(`go depth ${preset.depth} movetime ${preset.movetimeMs}`);
      } catch {
        this.searching = false;
        this.clearPendingSearch(computeFallbackMove(fen, preset));
      }
    });

    if (searchId !== this.activeSearchId) return null;
    return result ?? computeFallbackMove(fen, preset);
  }

  public terminate() {
    this.cancelSearch();
    this.readyWaiters.length = 0;
    if (this.worker) {
      this.worker.removeEventListener("message", this.handleRuntimeMessage);
      this.worker.terminate();
      this.worker = null;
    }
    this.readyPromise = null;
  }
}
