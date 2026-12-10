import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { About } from "@/components/portfolio/AboutSection";
import { Beyond, Footer } from "@/components/portfolio/BelowFoldSections";
import { ChessBoard } from "@/components/portfolio/ChessBoard";
import { Hero } from "@/components/portfolio/Hero";
import { Navigation } from "@/components/portfolio/Navigation";
import { ProjectShowcase } from "@/components/portfolio/ProjectShowcase";

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  if (typeof globalThis.ResizeObserver === "undefined") {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  }
  if (typeof window.PointerEvent === "undefined") {
    class MockPointerEvent extends MouseEvent {
      pointerId: number;
      pointerType: string;
      constructor(type: string, params: PointerEventInit = {}) {
        super(type, params);
        this.pointerId = params.pointerId ?? 1;
        this.pointerType = params.pointerType ?? "mouse";
      }
    }
    vi.stubGlobal("PointerEvent", MockPointerEvent);
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("SOTD interactive upgrades", () => {
  it("wires Hero identity chips to contextual focus summaries and stat cells to chapter anchors", () => {
    const { container } = render(<Hero />);

    const statLinks = Array.from(container.querySelectorAll<HTMLAnchorElement>(".stat-cell"));
    expect(statLinks).toHaveLength(4);
    expect(statLinks.map((el) => el.getAttribute("href"))).toEqual([
      "#achievements",
      "#leadership",
      "#chess",
      "#olympiads",
    ]);

    expect(screen.queryByRole("region", { name: /focus summary/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Competitive Chess" }));

    const spotlight = screen.getByRole("region", { name: "Competitive Chess focus summary" });
    expect(spotlight).toHaveTextContent(/11,700\+ online games/i);
    expect(within(spotlight).getByRole("link", { name: /05 · Chess/i })).toHaveAttribute("href", "#chess");
  });

  it("updates the About 3-pillar evidence readout when switching Technology, Strategy, and Leadership", () => {
    render(<About />);

    expect(screen.getByText(/ClauseGuard \(1st Place, Microsoft & The Garage\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /02 Strategy/i }));
    expect(screen.getByText(/11,700\+ competitive chess games paired with Top 0\.12%/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /03 Leadership/i }));
    expect(screen.getByText(/Co-founded FTJL across 60\+ clubs/i)).toBeInTheDocument();
  });

  it("provides a resilient ClauseGuard iframe loader with Live / Capture preview toggle", () => {
    render(<ProjectShowcase />);

    expect(screen.getByText(/Connecting to live workspace/i)).toBeInTheDocument();
    const captureBtn = screen.getByRole("button", { name: "Capture" });
    fireEvent.click(captureBtn);

    expect(captureBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByAltText(/ClauseGuard website showing its contract/i)).toBeInTheDocument();

    const liveBtn = screen.getByRole("button", { name: "Live" });
    fireEvent.click(liveBtn);
    expect(screen.getByTitle("ClauseGuard live preview")).toBeInTheDocument();
  });

  it("supports horizontal touch/pointer swipe gestures on the Beyond Academics 3D card deck", () => {
    const { container } = render(<Beyond />);
    const stage = container.querySelector(".deck-stage")!;

    expect(screen.getByRole("tab", { name: "Diplomathon" })).toHaveAttribute("aria-selected", "true");

    fireEvent.pointerDown(stage, { clientX: 300, clientY: 200 });
    fireEvent.pointerUp(stage, { clientX: 180, clientY: 204 });
    expect(screen.getByRole("tab", { name: "Basketball" })).toHaveAttribute("aria-selected", "true");

    fireEvent.pointerDown(stage, { clientX: 160, clientY: 200 });
    fireEvent.pointerUp(stage, { clientX: 280, clientY: 198 });
    expect(screen.getByRole("tab", { name: "Diplomathon" })).toHaveAttribute("aria-selected", "true");
  });

  it("opens the Horological Command Palette via button and Cmd/Ctrl+K and filters chapters", async () => {
    render(<Navigation />);

    expect(screen.queryByPlaceholderText(/Jump to chapter/i)).not.toBeInTheDocument();

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const input = await screen.findByPlaceholderText(/Jump to chapter/i);
    expect(input).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Stockfish" } });
    expect(screen.getByText("Play Chess vs Stockfish Engine")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
  });

  it("renders the Stockfish live evaluation bar and supports piece drag-and-drop", () => {
    const { container } = render(<ChessBoard />);

    const evalMeter = screen.getByRole("meter", { name: "Position evaluation" });
    expect(evalMeter).toHaveAttribute("aria-valuetext", "White M2");

    // Drag Qb3 -> b8 to play 1. Qb8+!
    const fromSq = container.querySelector('[data-square="b3"]')!;
    const toSq = container.querySelector('[data-square="b8"]')!;
    const origElementFromPoint = document.elementFromPoint;
    document.elementFromPoint = vi.fn(() => toSq);

    try {
      fireEvent.pointerDown(fromSq, { button: 0, clientX: 100, clientY: 200 });
      act(() => {
        fireEvent.pointerMove(window, { clientX: 100, clientY: 80 });
      });
      act(() => {
        fireEvent.pointerUp(window, { clientX: 100, clientY: 80 });
      });
    } finally {
      document.elementFromPoint = origElementFromPoint;
    }

    expect(screen.getByText(/1\. Qb8\+! — Black must capture/i)).toBeInTheDocument();
    expect(evalMeter).toHaveAttribute("aria-valuetext", "White M1");
  });

  it("renders the Editorial Colophon Finale in Footer with Hyderabad clock, Index, Replay Intro, and wordmark", () => {
    const replaySpy = vi.fn();
    window.addEventListener("sts:replay-intro", replaySpy);

    render(<Footer />);
    expect(screen.getByText(/Hyderabad ·/i)).toBeInTheDocument();
    expect(screen.getByText(/TanStack Start · React · Three\.js · Stockfish WASM/i)).toBeInTheDocument();
    expect(screen.getByText("SION THOMAS SAMUEL")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Replay Intro/i }));
    expect(replaySpy).toHaveBeenCalledOnce();
    window.removeEventListener("sts:replay-intro", replaySpy);
  });
});
