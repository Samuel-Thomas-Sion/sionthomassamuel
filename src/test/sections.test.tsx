import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { About, Achievements, Beyond, Leadership, Olympiads, Projects } from "@/components/portfolio/Sections";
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

  it("renders the interactive 4-stage Multi-Agent Engineering Pipeline and updates the technical readout on click and hover", () => {
    render(<About />);

    const pipeline = screen.getByRole("region", { name: "Multi-Agent Engineering Pipeline" });
    const node01 = within(pipeline).getByRole("button", { name: /Architecture & Spec/i });
    const node02 = within(pipeline).getByRole("button", { name: /Multi-Agent Execution/i });
    const node03 = within(pipeline).getByRole("button", { name: /GitHub Repo & Diff Review/i });
    const node04 = within(pipeline).getByRole("button", { name: /Production Flagship/i });

    expect(node01).toHaveTextContent(/Gemini/i);
    expect(node01).toHaveTextContent(/ChatGPT/i);
    expect(node02).toHaveTextContent(/Bolt/i);
    expect(node02).toHaveTextContent(/Lovable/i);
    expect(node02).toHaveTextContent(/Kilo Code/i);
    expect(node02).toHaveTextContent(/Codex/i);
    expect(node02).toHaveTextContent(/Mai Code 2 Flash/i);
    expect(node02).toHaveTextContent(/Google AI Studio/i);
    expect(node03).toHaveTextContent(/GitHub Copilot/i);
    expect(node04).toHaveTextContent(/95\/100 Lighthouse/i);

    // Defaults to inspecting Node 02
    expect(node02).toHaveAttribute("aria-pressed", "true");
    expect(
      within(pipeline).getByText(/Bolt & Lovable prototype UI flows; Kilo Code \(17 models\), Codex & Mai Code 2 Flash/i),
    ).toBeInTheDocument();

    // Hovering Node 01 highlights it and updates the technical detail readout
    fireEvent.mouseEnter(node01);
    expect(node01).toHaveAttribute("aria-pressed", "true");
    expect(node02).toHaveAttribute("aria-pressed", "false");
    expect(
      within(pipeline).getByText(/Gemini & ChatGPT define system architecture, data contracts/i),
    ).toBeInTheDocument();

    // Clicking Node 04 highlights it and updates the readout
    fireEvent.click(node04);
    expect(node04).toHaveAttribute("aria-pressed", "true");
    expect(
      within(pipeline).getByText(/Lazy-loaded WebGL, zero-jank compositor motion, and strict Lighthouse verification/i),
    ).toBeInTheDocument();
  });

  it("cross-highlights any technology pill in Stack · by real use with a live proof readout and dismisses cleanly", () => {
    render(<About />);

    expect(screen.getByText("Click any tool to inspect where it shipped.")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Selected technology proof" })).not.toBeInTheDocument();

    const fastApiBtn = screen.getByRole("button", { name: "FastAPI" });
    expect(fastApiBtn).toHaveAttribute("data-cursor", "INSPECT");
    expect(fastApiBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(fastApiBtn);
    expect(fastApiBtn).toHaveAttribute("aria-pressed", "true");

    const proof = screen.getByRole("region", { name: "Selected technology proof" });
    expect(within(proof).getByText("FastAPI")).toBeInTheDocument();
    expect(
      within(proof).getByText(
        "Built the async REST API powering ClauseGuard's legal clause scanner — 1st Place, hridhAI Hackathon 2026.",
      ),
    ).toBeInTheDocument();

    // Clicking Clear dismisses the proof bar
    fireEvent.click(within(proof).getByRole("button", { name: /Clear/i }));
    expect(screen.queryByRole("region", { name: "Selected technology proof" })).not.toBeInTheDocument();
    expect(fastApiBtn).toHaveAttribute("aria-pressed", "false");

    // Clicking another tool opens its proof, and clicking the same pill again toggles it off
    const threeBtn = screen.getByRole("button", { name: "Three.js" });
    fireEvent.click(threeBtn);
    expect(screen.getByRole("region", { name: "Selected technology proof" })).toHaveTextContent(/WebGL monogram/i);

    fireEvent.click(threeBtn);
    expect(screen.queryByRole("region", { name: "Selected technology proof" })).not.toBeInTheDocument();
  });
});

describe("Section 04 — Interactive Grade Filter & LogiQuids Percentile Bar", () => {
  it("renders All Grades, Grade 5, Grade 6, and Grade 7 tabs, shows LogiQuids Top 0.12% percentile bar, and filters Olympiad cards accurately", () => {
    render(<Olympiads />);

    const tablist = screen.getByRole("tablist", { name: "Filter olympiads by grade" });
    const allTab = within(tablist).getByRole("tab", { name: /All Grades/i });
    const grade5Tab = within(tablist).getByRole("tab", { name: /Grade 5/i });
    const grade6Tab = within(tablist).getByRole("tab", { name: /Grade 6/i });
    const grade7Tab = within(tablist).getByRole("tab", { name: /Grade 7/i });

    expect(allTab).toHaveAttribute("aria-selected", "true");

    // LogiQuids flagship percentile card visible in All Grades
    expect(screen.getAllByText(/89th/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/75,467/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Top 0.12% Nationally")).toBeInTheDocument();
    const progressbar = screen.getByRole("progressbar", { name: /LogiQuids 2024 national percentile/i });
    expect(progressbar).toHaveAttribute("aria-valuenow", "99.88");

    // All 5 grade-level Olympiad entries visible under All Grades
    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText("NSO")).toBeInTheDocument();
    expect(within(panel).getByText("IEO")).toBeInTheDocument();
    expect(within(panel).getByText("ICSO")).toBeInTheDocument();
    expect(within(panel).getAllByText("ISOCSEA")).toHaveLength(2);

    // Filtering to Grade 5 shows NSO only
    fireEvent.click(grade5Tab);
    expect(grade5Tab).toHaveAttribute("aria-selected", "true");
    expect(within(panel).getByText("NSO")).toBeInTheDocument();
    expect(within(panel).queryByText("IEO")).not.toBeInTheDocument();
    expect(within(panel).queryByText("ICSO")).not.toBeInTheDocument();

    // Filtering to Grade 7 shows ICSO + ISOCSEA Silver
    fireEvent.click(grade7Tab);
    expect(grade7Tab).toHaveAttribute("aria-selected", "true");
    expect(within(panel).getByText("ICSO")).toBeInTheDocument();
    expect(within(panel).getByText("ISOCSEA")).toBeInTheDocument();
    expect(within(panel).queryByText("NSO")).not.toBeInTheDocument();

    // Filtering to Grade 6 shows IEO + ISOCSEA Bronze
    fireEvent.click(grade6Tab);
    expect(grade6Tab).toHaveAttribute("aria-selected", "true");
    expect(within(panel).getByText("IEO")).toBeInTheDocument();
    expect(within(panel).getByText("ISOCSEA")).toBeInTheDocument();
    expect(within(panel).queryByText("ICSO")).not.toBeInTheDocument();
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

  it("renders Section 06 Leadership as a synchronized 3D rotating cube + 4-Card Leadership Dossier with two-way sync", () => {
    const { container } = render(<Leadership />);
    expect(container.querySelectorAll("article")).toHaveLength(4);
    expect(container.querySelector(".scroll-runway-leadership")).not.toBeNull();

    const cube = screen.getByRole("region", { name: "Leadership 3D rotating cube" });
    const dossier = screen.getByRole("tablist", { name: "Leadership dossier" });
    const pillars = within(dossier).getAllByRole("tab");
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

    // Two-way sync: clicking a Dossier card rotates the 3D cube to that face
    const firstPillar = pillars[0];
    expect(firstPillar).toBeDefined();
    if (firstPillar) fireEvent.click(firstPillar);
    expect(pillars[0]).toHaveAttribute("aria-selected", "true");
    expect(container.querySelector(".monolith-cube")).toHaveStyle({ "--cube-yaw": "0deg" });

    // Clicking the 3D cube advances to the next face and highlights the corresponding Dossier card
    fireEvent.click(cube);
    expect(pillars[1]).toHaveAttribute("aria-selected", "true");
    expect(container.querySelector(".monolith-cube")).toHaveStyle({ "--cube-yaw": "-90deg" });
  });

  it("renders Section 08 Future Projects with the two active In Progress cards and no empty placeholder", () => {
    render(<Projects />);
    expect(screen.getByRole("heading", { level: 2, name: /What's next is still being built/i })).toBeInTheDocument();
    expect(screen.getByText("Active Builds & Milestones · In Progress")).toBeInTheDocument();
    expect(screen.queryByText("Coming soon")).not.toBeInTheDocument();
    expect(screen.queryByText(/Empty slot/i)).not.toBeInTheDocument();

    const region = screen.getByRole("region", { name: "Active builds and milestones in progress" });
    expect(within(region).getAllByRole("article")).toHaveLength(2);

    expect(within(region).getByText("IN WRITING")).toBeInTheDocument();
    expect(within(region).getByRole("heading", { level: 3, name: "Original Thriller Novel" })).toBeInTheDocument();
    expect(
      within(region).getByText(
        "Drafting a full-length suspense thriller—developing multi-layered plot architecture, pacing, and character arcs."
      )
    ).toBeInTheDocument();

    expect(within(region).getByText("ACM TIER UNLOCKED")).toBeInTheDocument();
    expect(
      within(region).getByRole("heading", {
        level: 3,
        name: "FIDE Online Arena — Arena Candidate Master (ACM)",
      }),
    ).toBeInTheDocument();
    expect(within(region).getByText("RAPID:")).toBeInTheDocument();
    expect(within(region).getByText("1305")).toBeInTheDocument();
    expect(within(region).getByText("BLITZ:")).toBeInTheDocument();
    expect(within(region).getByText("1184")).toBeInTheDocument();
    expect(within(region).getByText("Ratings manually updated")).toBeInTheDocument();
    expect(within(region).queryByRole("progressbar")).not.toBeInTheDocument();
    expect(within(region).queryByText(/50 GAMES · ACM TITLE/i)).not.toBeInTheDocument();
    expect(
      within(region).getByText(
        "Milestone: Reached ACM tier; currently working toward the 50-game rated streak requirement.",
      ),
    ).toBeInTheDocument();

    const readBtn = within(region).getByRole("button", { name: /Read Prologue · ~4 min read/i });
    expect(readBtn).toHaveAttribute("data-cursor", "READ");
  });

  it("lazy-loads and opens the book-styled Prologue reader modal with full manuscript, scroll lock, and ESC/close dismissal", async () => {
    render(<Projects />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const readBtn = screen.getByRole("button", { name: /Read Prologue · ~4 min read/i });
    fireEvent.click(readBtn);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(document.body.style.overflow).toBe("hidden");

    expect(within(dialog).getByRole("heading", { level: 2, name: "PROLOGUE" })).toBeInTheDocument();
    expect(within(dialog).getByText("Before the Silence")).toBeInTheDocument();
    expect(within(dialog).getByText(/We built New Hyderabad to protect its people/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/The security administrator looked through the glass one final time/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/ORANGE ALERT — UNAUTHORIZED NETWORK ACTIVITY DETECTED/i)).toBeInTheDocument();
    expect(within(dialog).getByText("THE COMMAND CENTRE")).toBeInTheDocument();
    expect(within(dialog).getByText("More chapters in progress · Full manuscript underway")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");

    fireEvent.click(readBtn);
    const reopened = await screen.findByRole("dialog");
    fireEvent.click(within(reopened).getByRole("button", { name: "Close prologue reader" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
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
