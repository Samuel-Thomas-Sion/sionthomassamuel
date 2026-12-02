import { ArrowUpRight, Award, Crown, Medal, Trophy, Users } from "lucide-react";
import {
  achievements,
  chessCommunities,
  chessResults,
  chessStats,
  leadership,
  olympiadTimeline,
  profile,
  projects,
  techStack,
} from "@/data/portfolio";
import { CountUp, Pill, Reveal, Section, SectionHeading, toneStyle, toneVar } from "./shared";

/* ---------- About ---------- */
export function About() {
  return (
    <Section id="about">
      <SectionHeading id="about" index="02" eyebrow="About" title={<>A student who builds, <span className="text-muted-foreground">competes and organises.</span></>} />
      <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr]">
        <Reveal className="space-y-6 text-lg font-light leading-relaxed text-muted-foreground">
          <p>
            <span className="float-left mr-3 mt-1 font-display text-6xl font-bold leading-[0.8] text-primary">I</span>
            ’m {profile.firstName}{profile.age ? `, ${profile.age},` : ""} a student at <span className="text-foreground">{profile.school}</span> in {profile.city}. My work sits where three interests meet: writing software, playing competitive chess and bringing people together into communities.
          </p>
          <p>
            I led my team to first place at the HridhAi Hackathon 2026 by building its backend and a retrieval-based knowledge base. Before that, I built and launched club software for Chess.com that found 18 clients in two days.
          </p>
          <p>
            Away from the keyboard I’ve represented my school in chess for five years, competed in science and logic olympiads, and served as a bloc leader at Model UN.
          </p>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border pt-0 text-center">
            {[
              ["Technology", "Building software", "green"],
              ["Strategy", "Chess & olympiads", "purple"],
              ["Leadership", "Clubs & leagues", "gold"],
            ].map(([a, b, t]) => (
              <div key={a} className="bg-background p-4">
                <p className="font-display text-sm font-semibold sm:text-base" style={{ color: `var(--${t})` }}>{a}</p>
                <p className="mt-1 text-xs text-faint">{b}</p>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="rounded-lg border border-border bg-surface/60 p-6 md:p-8">
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.25em] text-faint">Stack · by real use</p>
            <div className="space-y-7">
              {techStack.map((g) => (
                <div key={g.group}>
                  <div className="mb-3 flex items-center gap-3">
                    <span className="size-2 rounded-full" style={{ background: toneVar(g.tone) }} />
                    <h3 className="font-display text-sm font-semibold">{g.group}</h3>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((it) => (
                      <li key={it} className="rounded-md border border-border bg-background px-3 py-1.5 font-mono text-xs">{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-7 text-xs leading-relaxed text-faint">Grouped by how each was used, not by claimed expertise.</p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ---------- Achievements ---------- */
export function Achievements() {
  const lead = achievements[0]!;
  const second = achievements[1]!;
  const others = achievements.slice(2);
  return (
    <Section id="achievements">
      <SectionHeading id="achievements" index="03" eyebrow="Achievements" title="Results across code, competition and community." intro="A record of what has been won, built and led, each with its real context." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <article style={toneStyle(lead.tone)} className="lift relative h-full overflow-hidden rounded-lg border border-border bg-card/70 p-7 md:p-10">
            <Trophy className="absolute -right-6 -top-6 size-44 text-primary opacity-[0.06]" aria-hidden />
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="green">{lead.category}</Pill>
              <Pill>{lead.when}</Pill>
            </div>
            <h3 className="mt-6 text-3xl font-bold md:text-4xl">{lead.title}</h3>
            <p className="mt-2 font-display text-xl text-primary">{lead.result}</p>
            <p className="mt-1 text-sm text-faint">{lead.org}</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {lead.points.map((p) => (
                <li key={p} className="flex gap-3 border-t border-border pt-3 text-sm text-muted-foreground">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" />
                  {p}
                </li>
              ))}
            </ul>
          </article>
        </Reveal>
        <Reveal delay={100}>
          <article style={toneStyle(second.tone)} className="lift flex h-full flex-col rounded-lg border border-border bg-card/70 p-7">
            <Pill tone="green">{second.category}</Pill>
            <h3 className="mt-6 text-2xl font-bold">{second.title}</h3>
            <p className="mt-6 font-mono text-5xl font-semibold text-foreground">18</p>
            <p className="text-sm text-muted-foreground">clubs signed in the first 48 hours</p>
            <ul className="mt-auto space-y-2 pt-8 text-sm text-muted-foreground">
              {second.points.map((p) => <li key={p}>— {p}</li>)}
            </ul>
          </article>
        </Reveal>
      </div>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {others.map((a, i) => (
          <Reveal as="li" key={a.title} delay={(i % 4) * 60}>
            <article style={toneStyle(a.tone)} className="lift flex h-full flex-col rounded-lg border border-border bg-surface/60 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: toneVar(a.tone) }}>{a.category}</span>
                {a.when && <span className="font-mono text-[10px] text-faint">{a.when}</span>}
              </div>
              <h3 className="mt-5 font-display text-lg font-semibold leading-tight">{a.title}</h3>
              <p className="mt-1 text-xs text-faint">{a.org}</p>
              <p className="mt-4 font-display text-base font-medium">{a.result}</p>
              <ul className="mt-3 space-y-1 text-xs leading-relaxed text-muted-foreground">
                {a.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </article>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- Olympiads ---------- */
export function Olympiads() {
  return (
    <Section id="olympiads">
      <SectionHeading id="olympiads" index="04" eyebrow="Olympiads" tone="cyan" title="A timeline of academic competition." />
      <ol className="relative ml-3 border-l border-border md:ml-0 md:border-l-0">
        <span className="absolute bottom-0 left-[calc(9rem+0.5px)] top-0 hidden w-px bg-border md:block" aria-hidden />
        {olympiadTimeline.map((o, i) => (
          <Reveal as="li" key={o.title + o.when} delay={i * 80} className="relative pb-12 pl-8 last:pb-0 md:grid md:grid-cols-[9rem_1fr] md:gap-10 md:pl-0">
            <span className="absolute -left-[7px] top-1.5 size-3.5 rotate-45 border-2 bg-background md:left-[calc(9rem-6px)]" style={{ borderColor: toneVar(o.tone) }} aria-hidden />
            <p className="mb-2 font-mono text-sm md:mb-0 md:pr-6 md:pt-0.5 md:text-right" style={{ color: toneVar(o.tone) }}>{o.when}</p>
            <div className="md:pl-6">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h3 className="text-2xl font-bold md:text-3xl">{o.title}</h3>
                <span className="font-mono text-sm uppercase tracking-wider" style={{ color: toneVar(o.tone) }}>{o.medal}</span>
              </div>
              <p className="mt-2 max-w-xl text-muted-foreground">{o.body}</p>
              {o.chips && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {o.chips.map((c) => <li key={c}><Pill>{c}</Pill></li>)}
                </ul>
              )}
              {o.rounds && (
                <div className="mt-6 grid max-w-2xl grid-cols-1 overflow-hidden rounded-lg border border-border sm:grid-cols-3">
                  {o.rounds.map((r, j) => (
                    <div key={r.label} className={`bg-surface/60 p-4 ${j > 0 ? "border-t border-border sm:border-l sm:border-t-0" : ""}`}>
                      <p className={`font-mono text-2xl font-semibold ${j === 2 ? "text-cyan" : ""}`}>{r.value}</p>
                      <p className="mt-1 text-xs text-faint">{r.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Chess ---------- */
function Board() {
  return (
    <div className="grid aspect-square w-full max-w-[280px] grid-cols-8 overflow-hidden rounded-md border border-border" aria-hidden>
      {Array.from({ length: 64 }).map((_, i) => {
        const dark = (Math.floor(i / 8) + i) % 2 === 1;
        const hl = [27, 36, 18, 45].includes(i);
        return <span key={i} className={dark ? "bg-accent" : "bg-surface"} style={hl ? { background: "color-mix(in oklab, var(--orange) 35%, transparent)" } : undefined} />;
      })}
    </div>
  );
}

export function Chess() {
  return (
    <Section id="chess" className="overflow-hidden">
      <div className="pointer-events-none absolute right-0 top-10 hidden select-none font-display text-[22rem] font-bold leading-none text-foreground/[0.025] xl:block" aria-hidden>♞</div>
      <SectionHeading id="chess" index="05" eyebrow="Chess" tone="orange" title={<>Sixty-four squares, <span className="text-orange">thousands of games.</span></>} intro="Over-the-board results, a long online record and the communities built around the game." />

      <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {chessStats.map((s, i) => (
          <Reveal key={s.label} delay={i * 70} className="bg-background p-6 md:p-8">
            <p className="font-mono text-[clamp(1.75rem,2.8vw,2.5rem)] font-semibold"><CountUp value={s.value} suffix={s.suffix} /></p>
            <p className="mt-2 font-medium">{s.label}</p>
            <p className="text-xs text-faint">{s.note}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-[280px_1fr]">
        <Reveal className="mx-auto w-full max-w-[280px]"><Board /></Reveal>
        <Reveal delay={100}>
          <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-faint">Tournament results</h3>
          <ul className="divide-y divide-border border-y border-border">
            {chessResults.map((r) => (
              <li key={r.title + r.result} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.result}</p>
                </div>
                <span className="font-mono text-2xl text-orange">{r.count}</span>
              </li>
            ))}
          </ul>
          <blockquote className="mt-8 border-l-2 border-orange pl-5 text-lg font-light leading-relaxed text-muted-foreground">
            Represented {profile.school} on its chess team for five consecutive years, from Grade 4 through Grade 8.
          </blockquote>
          <p className="mt-4 text-xs text-faint">Online podium finishes are from Chess.com tournaments, not official over-the-board titles.</p>
        </Reveal>
      </div>

      <h3 className="mb-5 mt-20 font-mono text-[11px] uppercase tracking-[0.25em] text-faint">Organising the game</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {chessCommunities.map((c, i) => (
          <Reveal key={c.name} delay={i * 80}>
            <article style={toneStyle("orange")} className="lift h-full rounded-lg border border-border bg-card/60 p-6">
              <div className="flex items-center justify-between">
                <Pill tone="orange">{c.role}</Pill>
                <Crown className="lift-icon size-4 text-orange" aria-hidden />
              </div>
              <h4 className="mt-6 font-display text-xl font-semibold">{c.name}</h4>
              <p className="mt-4 font-mono text-4xl font-semibold">{c.stat}<span className="ml-2 text-sm font-normal text-faint">{c.statLabel}</span></p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Leadership ---------- */
export function Leadership() {
  return (
    <Section id="leadership">
      <SectionHeading id="leadership" index="06" eyebrow="Leadership" tone="gold" title="Bringing people together, at scale." intro="Starting communities, running leagues and leading a bloc in debate." />
      <ol className="border-t border-border">
        {leadership.map((l, i) => (
          <Reveal as="li" key={l.name} delay={i * 60}>
            <article className="group grid gap-4 border-b border-border py-10 md:grid-cols-[5rem_1.2fr_1fr] md:gap-10">
              <span className="font-mono text-sm text-faint">{l.no}</span>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: toneVar(l.tone) }}>{l.role}</p>
                <h3 className="mt-2 text-3xl font-bold transition-colors md:text-4xl">{l.name}</h3>
                <p className="mt-4 max-w-lg leading-relaxed text-muted-foreground">{l.body}</p>
              </div>
              <div className="md:text-right">
                <p className="font-display text-[clamp(2.75rem,6vw,4.5rem)] font-bold leading-none" style={{ color: toneVar(l.tone) }}>{l.metric}</p>
                <p className="mt-2 text-sm text-faint">{l.metricLabel}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Projects ---------- */
export function Projects() {
  return (
    <Section id="projects">
      <SectionHeading id="projects" index="07" eyebrow="Projects" title="Things built, shipped and used." intro="What each project set out to do, what I contributed and what came of it." />
      <div className="space-y-6">
        {projects.map((p, i) => (
          <Reveal key={p.title} delay={60}>
            <article style={toneStyle(p.tone)} className="lift grid overflow-hidden rounded-lg border border-border bg-card/60 lg:grid-cols-[1fr_1.4fr]">
              <div className="relative flex flex-col justify-between gap-10 border-b border-border p-7 md:p-10 lg:border-b-0 lg:border-r" style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${toneVar(p.tone)} 10%, transparent), transparent 60%)` }}>
                <div>
                  <span className="font-mono text-sm" style={{ color: toneVar(p.tone) }}>{p.no} / {String(projects.length).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">{p.title}</h3>
                  <p className="mt-2 font-mono text-xs uppercase tracking-widest text-faint">{p.tag}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-faint">Outcome</p>
                  <p className="mt-1 font-display text-lg font-semibold" style={{ color: toneVar(p.tone) }}>{p.outcome}</p>
                  {p.repoUrl && (
                    <a href={p.repoUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-4 text-sm hover:border-primary/50">
                      View repository <ArrowUpRight className="size-4" />
                    </a>
                  )}
                </div>
              </div>
              <div className="grid gap-7 p-7 md:p-10 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-faint">Overview</p>
                  <p className="mt-2 text-lg font-light leading-relaxed">{p.overview}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-faint">Objective</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.objective}</p>
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-faint">My contribution</p>
                  <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                    {p.contribution.map((c) => <li key={c} className="flex gap-2"><span style={{ color: toneVar(p.tone) }}>›</span>{c}</li>)}
                  </ul>
                </div>
                {p.tech.length > 0 && (
                  <div className="sm:col-span-2">
                    <p className="font-mono text-[10px] uppercase tracking-widest text-faint">Built with</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {p.tech.map((t) => <li key={t} className="rounded-md border border-border bg-background px-3 py-1 font-mono text-xs">{t}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Beyond ---------- */
export function Beyond() {
  return (
    <Section id="beyond">
      <SectionHeading id="beyond" index="08" eyebrow="Beyond Academics" tone="purple" title="Debate tables and basketball courts." />
      <div className="grid gap-4 md:grid-cols-2">
        <Reveal>
          <article style={toneStyle("purple")} className="lift h-full rounded-lg border border-border bg-card/60 p-7 md:p-9">
            <Users className="lift-icon size-6 text-purple" aria-hidden />
            <h3 className="mt-6 text-2xl font-bold">Diplomathon</h3>
            <p className="mt-1 font-mono text-xs uppercase tracking-widest text-faint">2 multi-school conferences</p>
            <p className="mt-5 leading-relaxed text-muted-foreground">Took part in two multi-school Diplomathon conferences, building experience in negotiation and diplomacy.</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["Negotiation", "Diplomacy", "Discussion", "Collaborative problem-solving"].map((t) => <li key={t}><Pill>{t}</Pill></li>)}
            </ul>
          </article>
        </Reveal>
        <Reveal delay={100}>
          <article style={toneStyle("orange")} className="lift relative h-full overflow-hidden rounded-lg border border-border bg-card/60 p-7 md:p-9">
            <svg viewBox="0 0 200 200" className="absolute -bottom-16 -right-16 size-64 text-orange opacity-15" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <circle cx="100" cy="100" r="90" />
              <path d="M10 100 H190 M100 10 V190" />
              <path d="M36 36 C70 70 70 130 36 164 M164 36 C130 70 130 130 164 164" />
            </svg>
            <Trophy className="lift-icon size-6 text-orange" aria-hidden />
            <h3 className="mt-6 text-2xl font-bold">Basketball</h3>
            <p className="mt-1 font-mono text-xs uppercase tracking-widest text-faint">My Home Vihanga</p>
            <p className="relative mt-5 max-w-sm leading-relaxed text-muted-foreground">Played as a member of the championship-winning team in the My Home Vihanga community-level competition.</p>
          </article>
        </Reveal>
      </div>
    </Section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border px-5 py-12 sm:px-8 lg:px-16">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-display text-2xl font-bold">{profile.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">Technology · Strategy · Leadership</p>
        </div>
        <div className="flex items-center gap-4 text-sm text-faint">
          <Award className="size-4" aria-hidden /><Medal className="size-4" aria-hidden />
          <a href="#home" className="hover:text-foreground">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
