import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChessBoard } from "@/components/portfolio/ChessBoard";
import { Chess } from "@/components/portfolio/Sections";
import {
  applyMove,
  fenToBoard,
  getLegalMoves,
  isCheckmate,
  SIGNATURE_PUZZLE,
  STANDARD_FEN,
} from "@/lib/chess";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Chess rules & Opera Game puzzle verification", () => {
  it("verifies Morphy's Opera Game 1. Qb8+! Nxb8 2. Rd8# is a unique forced mate in 2", () => {
    const initial = fenToBoard(SIGNATURE_PUZZLE.fen);
    expect(getLegalMoves(initial, "b3", "w")).toContain("b8");

    const afterQb8 = applyMove(initial, "b3", "b8");
    const blackMoves: string[] = [];
    for (const [sq, piece] of Object.entries(afterQb8)) {
      if (piece.color === "b") {
        for (const target of getLegalMoves(afterQb8, sq, "b")) {
          blackMoves.push(`${sq}-${target}`);
        }
      }
    }
    expect(blackMoves).toEqual(["d7-b8"]);

    const afterNxb8 = applyMove(afterQb8, "d7", "b8");
    expect(getLegalMoves(afterNxb8, "d1", "w")).toContain("d8");

    const afterRd8 = applyMove(afterNxb8, "d1", "d8");
    expect(isCheckmate(afterRd8, "b")).toBe(true);
  });

  it("computes standard starting legal moves accurately", () => {
    const start = fenToBoard(STANDARD_FEN);
    expect(Object.keys(start)).toHaveLength(32);
    expect(getLegalMoves(start, "e2", "w").sort()).toEqual(["e3", "e4"]);
    expect(getLegalMoves(start, "g1", "w").sort()).toEqual(["f3", "h3"]);
  });
});

describe("Interactive ChessBoard component", () => {
  it("solves the default Tactical Puzzle with instant feedback and forced reply", () => {
    vi.useFakeTimers();
    const { container } = render(<ChessBoard />);

    expect(container.querySelectorAll("[data-square]")).toHaveLength(64);
    expect(screen.getByText(/White to move — find the winning tactic/i)).toBeInTheDocument();

    // Try an incorrect legal move first (e.g., Qb3 -> b4)
    fireEvent.click(container.querySelector('[data-square="b3"]')!);
    fireEvent.click(container.querySelector('[data-square="b4"]')!);
    expect(screen.getByText(/Not the winning tactic/i)).toBeInTheDocument();

    // Play the winning Queen sacrifice: Qb3 -> b8
    fireEvent.click(container.querySelector('[data-square="b3"]')!);
    fireEvent.click(container.querySelector('[data-square="b8"]')!);
    expect(screen.getByText(/1\. Qb8\+! — Black must capture/i)).toBeInTheDocument();

    // Advance timer for forced Black reply 1... Nxb8
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/d-file is now wide open/i)).toBeInTheDocument();

    // Deliver checkmate: Rd1 -> d8
    fireEvent.click(container.querySelector('[data-square="d1"]')!);
    fireEvent.click(container.querySelector('[data-square="d8"]')!);
    expect(screen.getByText(/Checkmate! 2\. Rd8#/i)).toBeInTheDocument();
  });

  it("supports Hint, Solution, Flip Board, Reset Board, and Free Play mode", () => {
    vi.useFakeTimers();
    const { container } = render(<ChessBoard />);

    // Flip board reverses top-left square from a8 to h1
    const firstBeforeFlip = container.querySelector("[data-square]")?.getAttribute("data-square");
    expect(firstBeforeFlip).toBe("a8");
    fireEvent.click(screen.getByRole("button", { name: /Flip Board/i }));
    const firstAfterFlip = container.querySelector("[data-square]")?.getAttribute("data-square");
    expect(firstAfterFlip).toBe("h1");

    // Hint selects b3 and displays tactical guidance
    fireEvent.click(screen.getByRole("button", { name: /^Hint$/i }));
    expect(screen.getByText(/queen sacrifice on the 8th rank/i)).toBeInTheDocument();

    // Solution plays out the checkmate
    fireEvent.click(screen.getByRole("button", { name: /Solution/i }));
    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByText(/Solution: 1\. Qb8\+! Nxb8 2\. Rd8#/i)).toBeInTheDocument();

    // Reset restores initial puzzle prompt
    fireEvent.click(screen.getByRole("button", { name: /Reset Board/i }));
    expect(screen.getByText(/White to move — find the winning tactic/i)).toBeInTheDocument();

    // Switch to Free Play and make White + Black moves
    fireEvent.click(screen.getByRole("tab", { name: /Free Play/i }));
    expect(screen.getByText(/Free Play — White to move/i)).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-square="e2"]')!);
    fireEvent.click(container.querySelector('[data-square="e4"]')!);
    expect(screen.getByText(/Black to move\./i)).toBeInTheDocument();

    fireEvent.click(container.querySelector('[data-square="e7"]')!);
    fireEvent.click(container.querySelector('[data-square="e5"]')!);
    expect(screen.getByText(/White to move\./i)).toBeInTheDocument();
  });

  it("renders cleanly inside Section 05 alongside stats and tournament results", () => {
    render(<Chess />);
    expect(screen.getByRole("group", { name: /Interactive 8 by 8 chessboard/i })).toBeInTheDocument();
    expect(screen.getByText("Online games played")).toBeInTheDocument();
    expect(screen.getByText("Tournament podiums")).toBeInTheDocument();
    expect(screen.getByText("Lichess Arena points")).toBeInTheDocument();
    expect(screen.getByText("School team")).toBeInTheDocument();
    expect(screen.getByText("Tournament results")).toBeInTheDocument();
  });
});
