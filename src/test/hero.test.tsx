import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/portfolio/Hero";
import { Navigation } from "@/components/portfolio/Navigation";

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Hero", () => {
  it("exposes Sion Thomas Samuel as one continuous h1 string for SEO and screen readers", () => {
    const { container } = render(<Hero />);
    const heading = screen.getByRole("heading", { level: 1, name: "Sion Thomas Samuel" });

    expect(heading).toHaveAttribute("aria-label", "Sion Thomas Samuel");
    expect(heading.textContent).toBe("Sion Thomas Samuel");

    const animatedLetters = container.querySelectorAll("h1 .letter");
    expect(animatedLetters.length).toBeGreaterThan(0);
    animatedLetters.forEach((el) => {
      expect(el).toHaveAttribute("aria-hidden", "true");
    });
  });

  it("keeps the 4-stat grid and omits duplicate brand logos, secondary highlight cards, rainbow glow borders, and 3D overlay controls", () => {
    const { container } = render(<Hero />);

    expect(container.querySelectorAll(".stat-cell")).toHaveLength(4);
    expect(container.querySelectorAll(".official-brand-mark")).toHaveLength(0);
    expect(container.querySelectorAll(".hero-3d")).toHaveLength(0);
    expect(container.querySelectorAll(".monogram-surface")).toHaveLength(0);
    expect(container.querySelectorAll(".glow-border")).toHaveLength(0);
    expect(container.querySelectorAll(".monogram-controls")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /pause|reset/i })).not.toBeInTheDocument();
    expect(screen.queryByText("HridhAi Hackathon")).not.toBeInTheDocument();
    expect(screen.queryByText("The Codex")).not.toBeInTheDocument();
  });
});

describe("Navigation", () => {
  it("renders one floating frosted pill with a single monogram, chapters 01-08, GitHub/Chess.com/Lichess/World Chess icons, and zero JustChess links", () => {
    const { container } = render(<Navigation />);

    expect(container.querySelectorAll(".official-brand-mark")).toHaveLength(1);
    for (const num of ["01", "02", "03", "04", "05", "06", "07", "08"]) {
      expect(screen.getAllByText(num).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole("link", { name: /GitHub/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Chess\.com/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lichess/i })).toBeInTheDocument();
    const worldChessLink = screen.getByRole("link", { name: /World Chess/i });
    expect(worldChessLink).toBeInTheDocument();
    expect(worldChessLink).toHaveAttribute("href", "https://worldchess.com/@sionthomassamuel");
    expect(screen.queryByRole("link", { name: /JustChess/i })).not.toBeInTheDocument();
  });
});
