import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Hero } from "@/components/portfolio/Hero";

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

  it("keeps the 4-stat grid and omits the secondary highlight cards, rainbow glow borders, and 3D overlay controls", () => {
    const { container } = render(<Hero />);

    expect(container.querySelectorAll(".stat-cell")).toHaveLength(4);
    expect(container.querySelectorAll(".hero-3d")).toHaveLength(0);
    expect(container.querySelectorAll(".monogram-surface")).toHaveLength(0);
    expect(container.querySelectorAll(".glow-border")).toHaveLength(0);
    expect(container.querySelectorAll(".monogram-controls")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /pause|reset/i })).not.toBeInTheDocument();
    expect(screen.queryByText("HridhAi Hackathon")).not.toBeInTheDocument();
    expect(screen.queryByText("The Codex")).not.toBeInTheDocument();
  });
});
