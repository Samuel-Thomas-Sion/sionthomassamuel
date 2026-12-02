export type Tone = "green" | "purple" | "cyan" | "gold" | "orange";

export const profile = {
  name: "Sion Thomas Samuel",
  firstName: "Sion",
  // Editable: update each year, or set to null to hide.
  age: 13 as number | null,
  school: "The Gaudium School",
  city: "Hyderabad, India",
  statement: "Building with technology. Thinking through strategy. Leading communities.",
  description:
    "A student, developer and competitive chess enthusiast exploring artificial intelligence, software engineering, strategic competition and community building.",
  identities: [
    "AI & Software Development",
    "Competitive Chess",
    "Community Leadership",
    "Academic Competitions",
  ],
};

/** Only links with a real URL are shown. Leave empty to hide. */
export const socialLinks: { label: string; href: string }[] = [
  { label: "GitHub", href: "" },
  { label: "Chess.com", href: "" },
  { label: "Discord", href: "" },
  { label: "Email", href: "" },
].filter((l) => l.href.trim() !== "");

export const navigation = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "achievements", label: "Achievements" },
  { id: "olympiads", label: "Olympiads" },
  { id: "chess", label: "Chess" },
  { id: "leadership", label: "Leadership" },
  { id: "projects", label: "Projects" },
  { id: "beyond", label: "Beyond Academics" },
] as const;

export const heroStats = [
  { value: 50, prefix: "₹", suffix: "K", label: "Hackathon prize", detail: "Awarded to the 4-member winning team, HridhAi 2026" },
  { value: 208, suffix: "", label: "Codex members", detail: "Grown from zero in under three months" },
  { value: 11700, suffix: "+", label: "Online games", detail: "Played on Chess.com over three years" },
  { value: 89, suffix: "th", label: "LogiQuids rank", detail: "Among 75,467 final-round students, 2024" },
];

export const featured = [
  { tone: "green" as Tone, kicker: "Technology · 2026", title: "HridhAi Hackathon", result: "First Place", target: "projects" },
  { tone: "cyan" as Tone, kicker: "Olympiad · 2024", title: "LogiQuids", result: "89th, Final Round", target: "olympiads" },
  { tone: "purple" as Tone, kicker: "Olympiad · 2025", title: "ISOCSEA", result: "Silver Medal", target: "olympiads" },
  { tone: "gold" as Tone, kicker: "Community", title: "The Codex", result: "208 Members", target: "leadership" },
];

export const techStack = [
  { group: "Developed with", tone: "green" as Tone, items: ["Python", "FastAPI", "SQLite", "JavaScript"] },
  { group: "Used in projects", tone: "purple" as Tone, items: ["Retrieval-Augmented Generation", "AI integration"] },
  { group: "This portfolio", tone: "cyan" as Tone, items: ["React", "TypeScript", "Tailwind CSS"] },
];

export type Achievement = {
  category: string;
  tone: Tone;
  title: string;
  org: string;
  when?: string;
  result: string;
  points: string[];
};

export const achievements: Achievement[] = [
  {
    category: "Technology", tone: "green", title: "HridhAi Hackathon 2026", org: "Partnered with Microsoft and The Garage", when: "2026",
    result: "1st Place — AI Makes Life Better",
    points: ["Led a four-member team", "Engineered the complete website backend", "Built a RAG-SQLite knowledge base", "₹50,000 prize awarded to the winning team"],
  },
  {
    category: "Technology", tone: "green", title: "Chess.com Club Software", org: "Independent project", 
    result: "18 club clients in 48 hours",
    points: ["Custom club management and decoration software", "Received substantial non-cash benefits", "Paused to prioritise academics"],
  },
  { category: "Academic", tone: "cyan", title: "LogiQuids 2024", org: "LogiQuids", when: "2024", result: "89th of 75,467", points: ["Advanced from a first-round pool of 240,724 students", "Ranked 89th among 75,467 in the final round"] },
  { category: "Academic", tone: "purple", title: "ISOCSEA", org: "International Science Olympiad of Southeast Asia", when: "2024 · 2025", result: "Bronze → Silver", points: ["Bronze Medal in 2024", "Silver Medal in 2025"] },
  { category: "Academic", tone: "gold", title: "SOF Olympiads", org: "Science Olympiad Foundation", when: "Grades 5–7", result: "Class Topper ×3", points: ["NSO, IEO and ICSO", "Medal of Excellence in each, school level"] },
  { category: "Chess", tone: "orange", title: "Brilliant Trophy Junior", org: "Over-the-board tournament", result: "2× Winner, 1× Runner-up", points: ["Won the tournament twice", "Finished runner-up once"] },
  { category: "Chess", tone: "orange", title: "Inter-house Chess", org: "School competition", result: "Runner-up", points: ["Runner-up in the inter-house competition"] },
  { category: "Diplomacy", tone: "purple", title: "TGS Model United Nations", org: "WHO · South Africa", result: "9th of 72 delegates", points: ["Bloc leader", "Resolution drafting and debate"] },
  { category: "Sports", tone: "cyan", title: "Community Basketball", org: "My Home Vihanga", result: "Championship team", points: ["Member of the championship-winning community team"] },
];

export const olympiadTimeline = [
  {
    when: "Grades 5–7", title: "SOF Olympiads", tone: "gold" as Tone, medal: "Class Topper",
    body: "Class Topper and Medal of Excellence at school level in each of three olympiads.",
    chips: ["NSO · Science", "IEO · English", "ICSO · Cyber Science"],
  },
  {
    when: "2024", title: "LogiQuids", tone: "cyan" as Tone, medal: "89th",
    body: "Cleared round one, then ranked 89th in the final round.",
    rounds: [
      { label: "Round 1 participants", value: "240,724" },
      { label: "Final round participants", value: "75,467" },
      { label: "Final-round rank", value: "89th" },
    ],
  },
  { when: "2024", title: "ISOCSEA", tone: "orange" as Tone, medal: "Bronze", body: "Bronze Medal at the International Science Olympiad Competition of Southeast Asia." },
  { when: "2025", title: "ISOCSEA", tone: "purple" as Tone, medal: "Silver", body: "Returned a year later and improved to a Silver Medal." },
];

export const chessStats = [
  { value: 11700, suffix: "+", label: "Online games played", note: "Across three years" },
  { value: 60, suffix: "+", label: "Tournament podiums", note: "Online, on Chess.com" },
  { value: 2450, suffix: "+", label: "Lichess Arena points", note: "Accumulated online" },
  { value: 5, suffix: " yrs", label: "School team", note: "Grades 4 through 8" },
];

export const chessResults = [
  { title: "Brilliant Trophy Junior", result: "Winner", count: "×2" },
  { title: "Brilliant Trophy Junior", result: "Runner-up", count: "×1" },
  { title: "Inter-house Chess", result: "Runner-up", count: "×1" },
];

export const chessCommunities = [
  { name: "The Codex", role: "Founder", stat: "208", statLabel: "members", body: "Originally named Protectors of the Codex. Grown from zero to 208 members in under three months, under the handle codex-ss." },
  { name: "FTJL", role: "Co-founder", stat: "60+", statLabel: "clubs", body: "Four Trials of June League, a Chess.com league with more than 60 participating clubs." },
  { name: "Club Leadership", role: "Leader / Coordinator", stat: "19", statLabel: "clubs", body: "Major leader or coordinator across 19 separate Chess.com clubs." },
];

export const leadership = [
  {
    no: "01", role: "Founder", name: "The Codex", tone: "green" as Tone,
    metric: "0 → 208", metricLabel: "members in under three months",
    body: "Built a chess community from scratch, handling recruitment, organisation, tournaments and community activities.",
  },
  {
    no: "02", role: "Leader & Coordinator", name: "Chess.com Clubs", tone: "purple" as Tone,
    metric: "19", metricLabel: "clubs, ~50 to 1,404 members each",
    body: "Served as a major leader or coordinator across 19 student and community clubs, working on recruitment, leadership and large-scale events.",
  },
  {
    no: "03", role: "Co-founder", name: "Four Trials of June League", tone: "gold" as Tone,
    metric: "60+", metricLabel: "participating clubs",
    body: "Co-founded FTJL on Chess.com, an inter-club league bringing together more than 60 clubs.",
  },
  {
    no: "04", role: "Bloc Leader", name: "TGS MUN", tone: "cyan" as Tone,
    metric: "9th", metricLabel: "of 72 delegates",
    body: "Represented South Africa in the WHO committee, leading a bloc through negotiation, resolution drafting and debate.",
  },
];

export type Project = {
  no: string;
  title: string;
  tag: string;
  tone: Tone;
  overview: string;
  objective: string;
  contribution: string[];
  tech: string[];
  outcome: string;
  repoUrl?: string;
};

export const projects: Project[] = [
  {
    no: "01", title: "HridhAi Hackathon Platform", tag: "AI · Backend", tone: "green",
    overview: "A website built for the HridhAi Hackathon 2026 in the “AI Makes Life Better” category.",
    objective: "Build an AI-assisted website capable of answering from its own knowledge base.",
    contribution: ["Led the four-member team", "Engineered the full backend", "Built the RAG-SQLite knowledge base"],
    tech: ["Python", "FastAPI", "SQLite", "RAG", "AI integration"],
    outcome: "1st Place · ₹50,000 team prize",
    repoUrl: "",
  },
  {
    no: "02", title: "Chess.com Club Automation", tag: "Early entrepreneurship", tone: "purple",
    overview: "Club management and decoration software custom-tailored for Chess.com clubs.",
    objective: "Help club leaders manage and present their clubs with less manual work.",
    contribution: ["Designed and built the software", "Launched and onboarded clients", "Paused operations to focus on academics"],
    tech: [],
    outcome: "18 clients in 48 hours · non-cash benefits",
    repoUrl: "",
  },
  {
    no: "03", title: "This Portfolio", tag: "Frontend", tone: "cyan",
    overview: "The site you're reading: a single-page portfolio with a chess-inspired visual identity.",
    objective: "Present technology, strategy and leadership as one clear story.",
    contribution: ["Structured content data", "Scroll-aware navigation", "CSS-only motion with reduced-motion support"],
    tech: ["React", "TypeScript", "Tailwind CSS", "TanStack Start"],
    outcome: "Live portfolio",
    repoUrl: "",
  },
];
