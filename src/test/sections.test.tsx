import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { About, Achievements, Beyond, Leadership, Projects } from "@/components/portfolio/Sections";
import { SocialDock } from "@/components/portfolio/SocialDock";

afterEach(() => {
  cleanup();
});

describe("Section 02 — Interactive 2-Tab Project Showcase", () => {
  it("renders ClauseGuard by default with live iframe, badge, summary, and external links", () => {
    render(<About />);

    const tablist = screen.getByRole("tablist", { name: "Flagship builds" });
    const clauseGuardTab = within(tablist).getByRole("tab", { name: "ClauseGuard" });
    const chessClubTab = within(tablist).getByRole("tab", { name: "Chess.com Club Software" });

    expect(clauseGuardTab).toHaveAttribute("aria-selected", "true");
    expect(chessClubTab).toHaveAttribute("aria-selected", "false");

    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("1st Place · Microsoft & The Garage")).toBeInTheDocument();
    expect(
      within(panel).getByText(
        "AI fine-print, lease, and cyber scam shield built with a FastAPI + SQLite RAG backend; ₹50,000 winning team prize"
      )
    ).toBeInTheDocument();

    const iframe = within(panel).getByTitle("ClauseGuard live preview");
    expect(iframe.tagName).toBe("IFRAME");
    expect(iframe).toHaveAttribute("src", "https://tncscan.pages.dev/");

    const liveLink = within(panel).getByRole("link", { name: /Launch Live App/i });
    expect(liveLink).toHaveAttribute("href", "https://tncscan.pages.dev/");
    expect(liveLink).toHaveAttribute("target", "_blank");
    expect(liveLink).toHaveAttribute("rel", "noopener noreferrer");

    const githubLink = within(panel).getByRole("link", { name: /View GitHub/i });
    expect(githubLink).toHaveAttribute("href", "https://github.com/IceyVibes/clauseguard");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("switches smoothly to Chess.com Club Software via click and keyboard", () => {
    render(<About />);

    const chessClubTab = screen.getByRole("tab", { name: "Chess.com Club Software" });
    fireEvent.click(chessClubTab);

    expect(chessClubTab).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("18")).toBeInTheDocument();
    expect(within(panel).getByText("48h")).toBeInTheDocument();
    expect(within(panel).getByText(/Automated Club Features/i)).toBeInTheDocument();
    expect(within(panel).getByText(/Club Decoration Tooling/i)).toBeInTheDocument();

    const githubLink = within(panel).getByRole("link", { name: /View GitHub/i });
    expect(githubLink).toHaveAttribute("href", "https://github.com/Samuel-Thomas-Sion");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    fireEvent.keyDown(chessClubTab, { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "ClauseGuard" })).toHaveAttribute("aria-selected", "true");
  });

  it("renders the AI systems architect bio and the fourth AI Orchestration stack group", () => {
    render(<About />);

    expect(
      screen.getByText(
        /orchestrating AI engineering workflows, playing competitive chess, and building communities\. Rather than hand-typing every line of boilerplate, I architect and ship software by coordinating multiple AI coding agents—spanning Bolt, Lovable, Kilo Code, and Google AI Studio—through a single GitHub repository, enforcing production-grade speed and clean architecture on every commit\./i
      )
    ).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 3, name: "AI Orchestration" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Multi-Agent Workflows (Bolt, Lovable, Kilo Code, Google AI Studio)",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "GitHub Repo Coordination & Diff Review" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "99/100 Lighthouse Performance Engineering" })
    ).toBeInTheDocument();
  });
});

describe("SocialDock — Collapsible & Expandable Sidebar", () => {
  it("starts collapsed by default and expands/collapses the social links sidebar on toggle click", () => {
    render(<SocialDock />);

    const expandBtn = screen.getByRole("button", { name: "Expand social links" });
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "GitHub profile" })).not.toBeInTheDocument();

    fireEvent.click(expandBtn);

    const collapseBtn = screen.getByRole("button", { name: "Collapse social links" });
    expect(collapseBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "GitHub profile" })).toBeInTheDocument();

    fireEvent.click(collapseBtn);

    expect(screen.getByRole("button", { name: "Expand social links" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
    expect(screen.queryByRole("link", { name: "GitHub profile" })).not.toBeInTheDocument();
  });
});

describe("Section 03 — Top 5 Flagship Achievements (5-Card Luxury Bento Grid)", () => {
  it("renders a clean 5-card luxury Bento Grid displaying only the top 5 flagship achievements with zero duplicates", () => {
    const { container } = render(<Achievements />);
    const region = screen.getByRole("region", { name: "Top 5 flagship achievements" });
    const cards = within(region).getAllByRole("article");
    expect(cards).toHaveLength(5);

    for (const expected of [
      "HridhAi Hackathon 2026",
      "Chess.com Club Software",
      "LogiQuids 2024",
      "ISOCSEA",
      "Brilliant Trophy Junior",
    ]) {
      expect(screen.getByRole("heading", { level: 3, name: expected })).toBeInTheDocument();
    }

    for (const removed of [
      "SOF Olympiads",
      "Inter-house Chess",
      "TGS Model United Nations",
      "Community Basketball",
    ]) {
      expect(screen.queryByText(removed)).not.toBeInTheDocument();
    }

    expect(container.querySelector(".spine-blade")).toBeNull();
    expect(container.querySelector(".drum-stage")).toBeNull();
  });

  it("renders Section 06 Leadership as a centered 4-faced 3D rotating cube with Next Face button, scroll runway, and window arrow keys", () => {
    const { container } = render(<Leadership />);
    expect(container.querySelectorAll("article")).toHaveLength(4);
    expect(container.querySelector(".scroll-runway-leadership")).not.toBeNull();

    const cube = screen.getByRole("region", { name: "Leadership 3D rotating cube" });
    const pillars = screen.getAllByRole("tab");
    expect(pillars).toHaveLength(4);
    expect(pillars[0]).toHaveAttribute("aria-selected", "true");

    expect(screen.queryByRole("button", { name: /90°|180°|270°/i })).not.toBeInTheDocument();
    expect(screen.queryByText("90°")).not.toBeInTheDocument();
    expect(screen.queryByText("180°")).not.toBeInTheDocument();
    expect(screen.queryByText("270°")).not.toBeInTheDocument();

    const nextFaceBtn = screen.getByRole("button", { name: /Next Face/i });
    fireEvent.click(nextFaceBtn);
    expect(pillars[1]).toHaveAttribute("aria-selected", "true");

    fireEvent.click(nextFaceBtn);
    expect(pillars[2]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(cube, { key: "ArrowRight" });
    expect(pillars[3]).toHaveAttribute("aria-selected", "true");

    // Verify window-level ArrowLeft works on Section 06
    cube.focus();
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(pillars[2]).toHaveAttribute("aria-selected", "true");
  });

  it("keeps Section 08 Future Projects intact", () => {
    render(<Projects />);
    expect(screen.getByRole("heading", { level: 2, name: /What's next is still being built/i })).toBeInTheDocument();
    expect(screen.getByText("Coming soon")).toBeInTheDocument();
  });

  it("renders all five Beyond Academics cards including graphic design, TGS Kautuka, and Youth Parliament", () => {
    const { container } = render(<Beyond />);
    expect(container.querySelectorAll("article")).toHaveLength(5);

    for (const heading of [
      "Diplomathon",
      "Basketball",
      "Graphic Design Contest",
      "TGS Kautuka",
      "Youth Parliament",
    ]) {
      expect(screen.getByRole("heading", { level: 3, name: heading })).toBeInTheDocument();
    }

    expect(screen.getByText(/second place in The Gaudium School's graphic design contest/i)).toBeInTheDocument();
    expect(screen.getByText(/capillary action/i)).toBeInTheDocument();
    expect(screen.getByText(/interviews by teachers/i)).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /^Grid$/i })).not.toBeInTheDocument();
    const deck = screen.getByRole("region", { name: "Beyond Academics 3D card deck" });
    expect(screen.getByRole("tab", { name: "Diplomathon" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(deck, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Basketball" })).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(deck, { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Diplomathon" })).toHaveAttribute("aria-selected", "true");
  });
});
