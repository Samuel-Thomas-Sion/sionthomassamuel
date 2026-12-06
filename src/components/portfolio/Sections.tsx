import { useState } from "react";
import { Surface } from '@/components/experience/Surface';
import { Maximize2, Plus, Trophy, Users } from "lucide-react";
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BrandMark } from "@/components/branding/BrandMark";
import { branding } from "@/data/branding";
import {
  achievements,
  aboutShowcase,
  chessResults,
  chessStats,
  leadership,
  olympiadTimeline, olympiadGrades,
  profile,
  techStack,
} from "@/data/portfolio";
import { CountUp, Pill, Reveal, Section, SectionHeading, toneStyle, toneVar } from "./shared";

/* ---------- About ---------- */
export function About() {
  return (
    <Section id="about">
      <SectionHeading id="about" index="02" eyebrow="About" title={<>A student who builds, <span className="text-muted-foreground">competes and organises.</span></>} />
      <div className="about-layout grid gap-10">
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
        <div className="about-workbench grid items-start gap-8 xl:grid-cols-[1.7fr_1fr]">
        <Reveal delay={80}>
          <figure className="about-showcase">
            <div className="mb-4 flex items-center justify-between gap-4"><figcaption className="font-display text-xl font-semibold">{aboutShowcase.title}</figcaption><Dialog><DialogTrigger asChild><Button variant="outline" size="icon" aria-label="Enlarge ClauseGuard image" title="Enlarge image"><Maximize2 className="size-4" /></Button></DialogTrigger><DialogContent className="showcase-dialog"><DialogTitle>{aboutShowcase.title}</DialogTitle><img src={aboutShowcase.image.url} alt={aboutShowcase.alt} width={1676} height={768} className="w-full" /></DialogContent></Dialog></div>
            <img src={aboutShowcase.image.url} alt={aboutShowcase.alt} loading="lazy" width={1676} height={768} className="about-project-image" />
          </figure>
        </Reveal>
        <Reveal delay={120}>
          <div className="about-stack border-t border-border pt-5">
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
                      <li key={it} className="cursor-default rounded-md border border-border bg-background px-3 py-1.5 font-mono text-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/60 hover:text-primary">{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-7 text-xs leading-relaxed text-faint">Grouped by how each was used, not by claimed expertise.</p>
          </div>
        </Reveal>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Achievements ---------- */
export function Achievements() {
  const lead = achievements[0];
  const second = achievements[1];
  if (!lead || !second) return null;
  const others = achievements.slice(2);
  return (
    <Section id="achievements">
      <SectionHeading id="achievements" index="03" eyebrow="Achievements" title="Results across code, competition and community." intro="A record of what has been won, built and led, each with its real context." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Reveal className="lg:col-span-2">
          <article style={toneStyle(lead.tone)} className="lift spatial-card relative h-full rounded-lg border border-border bg-card/70 p-7 md:p-10">
            <Trophy className="float-y absolute -right-6 -top-6 size-44 text-primary opacity-[0.08]" aria-hidden />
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
          <article style={toneStyle(second.tone)} className="lift spatial-card flex h-full flex-col rounded-lg border border-border bg-card/70 p-7">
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
            <article style={toneStyle(a.tone)} className="lift spatial-card flex h-full flex-col rounded-lg border border-border bg-surface/60 p-5">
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
function GradeExplorer() {
  const [active, setActive] = useState(0);
  const g = olympiadGrades[active] ?? olympiadGrades[0];
  if (!g) return null;
  const c = toneVar(g.tone);
  return (
    <div className="grade-explorer">
      <Surface mode="medals" focus={active} />
      <div role="tablist" aria-label="Olympiads by grade" className="grade-stage grid grid-cols-3 gap-3 sm:gap-6">
        {olympiadGrades.map((x, i) => {
          const on = i === active;
          return (
            <Button variant="ghost"
              key={x.grade} id={`grade-tab-${x.grade}`} type="button" role="tab" aria-selected={on} aria-controls="grade-panel" tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}
              onKeyDown={event => { if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return; event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? olympiadGrades.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + olympiadGrades.length) % olympiadGrades.length; setActive(next); const grade = olympiadGrades[next]; if (grade) document.getElementById(`grade-tab-${grade.grade}`)?.focus(); }}
              className={`grade-monolith group ${on ? 'is-active' : ''}`}
              style={toneStyle(x.tone)}
            >
              <span className="grade-orbit" aria-hidden><span className="grade-orbit-coin">{x.grade === 5 ? '★' : x.grade === 6 ? 'III' : 'II'}</span></span>
              <span className="grade-label font-mono text-xs text-faint">GRADE</span>
              <span className="grade-number">{x.grade}</span>
              <span className="grade-subjects font-mono">{x.awards.map((a) => a.name).join(' + ')}</span>
              <span className="grade-pedestal" aria-hidden />
            </Button>
          );
        })}
      </div>
      <div id="grade-panel" role="tabpanel" aria-labelledby={`grade-tab-${g.grade}`} tabIndex={0} key={g.grade} className="grade-pop grade-details relative border-y border-border py-8" style={toneStyle(g.tone)}>
        <span className="pointer-events-none absolute -right-6 -top-16 select-none text-[12rem] font-black leading-none opacity-10" style={{ color: c }} aria-hidden>{g.grade}</span>
        <p className="relative font-mono text-sm uppercase tracking-[0.3em]" style={{ color: c }}>Grade {g.grade} · {g.headline}</p>
        <ul className="relative mt-6 grid gap-5 md:grid-cols-2">
          {g.awards.map((a, i) => (
            <li key={a.name + a.medal} className="grade-pop group py-4 transition-transform duration-500 hover:-translate-y-1" style={{ animationDelay: `${120 + i * 120}ms` }}>
              <div className="flex items-center gap-4">
                <span className="grid size-14 shrink-0 place-items-center grade-medal rounded-full border-2 text-2xl transition-transform duration-700 group-hover:rotate-[360deg] group-hover:scale-110" style={{ borderColor: c, color: c }} aria-hidden>
                  {a.medal.includes("Silver") ? "🥈" : a.medal.includes("Bronze") ? "🥉" : "★"}
                </span>
                <div className="min-w-0">
                  <h3 className="text-2xl font-bold">{a.name}</h3>
                  <p className="text-xs text-faint">{a.full}</p>
                </div>
              </div>
              <p className="mt-4 font-mono text-sm uppercase tracking-wider" style={{ color: c }}>{a.medal}</p>
            </li>
          ))}
        </ul>
        <div className="relative mt-8 flex items-center gap-2" aria-hidden>
          {olympiadGrades.map((x, i) => (
            <span key={x.grade} className="h-1.5 flex-1 rounded-full transition-all duration-700" style={{ background: i <= active ? toneVar(x.tone) : "var(--border)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Olympiads() {
  const lq = olympiadTimeline.find((o) => o.title === "LogiQuids");
  return (
    <Section id="olympiads">
      <SectionHeading id="olympiads" index="04" eyebrow="Olympiads" tone="cyan" title="Grade by grade, medal by medal." />
      <Reveal><GradeExplorer /></Reveal>
      {lq?.rounds && (
        <Reveal delay={120} className="mt-12">
          <div className="flex flex-wrap items-baseline gap-x-4">
            <h3 className="text-2xl font-bold">{lq.title} · {lq.when}</h3>
            <span className="font-mono text-sm uppercase tracking-wider text-cyan">{lq.medal}</span>
          </div>
          <p className="mt-2 text-muted-foreground">{lq.body}</p>
          <div className="mt-4 grid max-w-2xl grid-cols-1 overflow-hidden rounded-lg border border-border sm:grid-cols-3">
            {lq.rounds.map((r, j) => (
              <div key={r.label} className={`bg-surface/60 p-4 transition-colors hover:bg-surface ${j > 0 ? "border-t border-border sm:border-l sm:border-t-0" : ""}`}>
                <p className={`font-mono text-2xl font-semibold ${j === 2 ? "text-cyan" : ""}`}>{r.value}</p>
                <p className="mt-1 text-xs text-faint">{r.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      )}
    </Section>
  );
}

/* ---------- Chess ---------- */
function Board() {
  return (
    <div className="grid aspect-square w-full max-w-[280px] grid-cols-8 overflow-hidden rounded-md border border-border" >
      {Array.from({ length: 64 }).map((_, i) => {
        const dark = (Math.floor(i / 8) + i) % 2 === 1;
        const hl = [27, 36, 18, 45].includes(i);
        return <span key={i} className={`transition-all duration-300 hover:scale-110 hover:bg-primary/40 hover:shadow-[0_0_14px_var(--green)] ${dark ? "bg-accent" : "bg-surface"}`} style={hl ? { background: "color-mix(in oklab, var(--orange) 35%, transparent)" } : undefined} />;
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
          <Reveal key={s.label} delay={i * 70} className="group bg-background p-6 transition-colors duration-300 hover:bg-surface md:p-8">
            <p className="font-mono text-[clamp(1.75rem,2.8vw,2.5rem)] font-semibold transition-all duration-300 group-hover:-translate-y-1 group-hover:text-orange"><CountUp value={s.value} suffix={s.suffix} /></p>
            <p className="mt-2 font-medium">{s.label}</p>
            <p className="text-xs text-faint">{s.note}</p>
          </Reveal>
        ))}
      </div>

      <div className="mt-14 grid items-center gap-12 lg:grid-cols-[320px_1fr]">
        <Reveal className="mx-auto w-full max-w-[320px]"><Surface mode="king" fallback={<Board />} /></Reveal>
        <Reveal delay={100}>
          <h3 className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-faint">Tournament results</h3>
          <ul className="divide-y divide-border border-y border-border">
            {chessResults.map((r) => (
              <li key={r.title + r.result} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 transition-all duration-300 hover:pl-3 hover:bg-surface/50">
                <div className="min-w-0">
                  <p className="font-display text-lg font-semibold">{r.title}</p>
                  <p className="text-sm text-muted-foreground">{r.result}</p>
                </div>
                <span className="font-mono text-2xl text-orange transition-transform duration-300 group-hover:scale-125">{r.count}</span>
              </li>
            ))}
          </ul>
          <blockquote className="mt-8 border-l-2 border-orange pl-5 text-lg font-light leading-relaxed text-muted-foreground">
            Represented {profile.school} on its chess team for five consecutive years, from Grade 4 through Grade 8.
          </blockquote>
          <p className="mt-4 text-xs text-faint">Online podium finishes are from Chess.com tournaments, not official over-the-board titles.</p>
        </Reveal>
      </div>

    </Section>
  );
}

/* ---------- Leadership ---------- */
export function Leadership() {
  return (
    <Section id="leadership">
      <SectionHeading id="leadership" index="06" eyebrow="Leadership" tone="gold" title="Bringing people together, at scale." intro="Starting communities, running leagues and leading a bloc in debate." />
      <ol className="milestone-flow">
        {leadership.map((l, i) => (
          <Reveal as="li" key={l.name} delay={i * 60} className="milestone-item">
            <span className="milestone-node" style={toneStyle(l.tone)} aria-hidden />
            <article style={toneStyle(l.tone)} className="spatial-card milestone-card group relative grid gap-5 rounded-lg border border-border bg-card/80 p-6 md:grid-cols-[1.5fr_1fr] md:gap-8 md:p-9">
              <span className="absolute bottom-[-1px] left-0 h-px w-0 transition-all duration-700 group-hover:w-full" style={{ background: toneVar(l.tone) }} aria-hidden />
              <div>
                <p className="mb-4 font-mono text-xs text-faint">MILESTONE / {l.no}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: toneVar(l.tone) }}>{l.role}</p>
                <h3 className="mt-2 text-2xl font-bold transition-transform duration-500 group-hover:translate-x-2 md:text-3xl">{l.name}</h3>
                <p className="mt-4 max-w-lg leading-relaxed text-muted-foreground">{l.body}</p>
              </div>
              <div className="self-center md:text-right">
                <p className="font-display text-[clamp(2.75rem,6vw,4.5rem)] font-bold leading-none transition-transform duration-500 group-hover:scale-110 md:origin-right" style={{ color: toneVar(l.tone) }}>{l.metric}</p>
                <p className="mt-2 text-sm text-faint">{l.metricLabel}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ---------- Future Projects ---------- */
export function Projects() {
  return (
    <Section id="projects">
      <SectionHeading id="projects" index="08" eyebrow="Future Projects" title="What's next is still being built." intro="New projects will appear here as they ship." />
      <Reveal>
        <div className="group relative grid place-items-center overflow-hidden rounded-lg border border-dashed border-border bg-surface/40 px-6 py-24 text-center transition-colors hover:border-primary/50">
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100" style={{ background: "radial-gradient(600px circle at 50% 50%, color-mix(in oklab, var(--green) 10%, transparent), transparent 70%)" }} aria-hidden />
          <span className="relative grid size-16 place-items-center rounded-full border border-border transition-transform duration-700 group-hover:rotate-180 group-hover:scale-110">
            <Plus className="size-6 text-primary" aria-hidden />
          </span>
          <p className="relative mt-6 font-display text-xl font-semibold">Coming soon</p>
          <p className="relative mt-2 font-mono text-xs uppercase tracking-widest text-faint">Empty slot · reserved</p>
        </div>
      </Reveal>
    </Section>
  );
}

/* ---------- Beyond ---------- */
export function Beyond() {
  return (
    <Section id="beyond">
      <SectionHeading id="beyond" index="07" eyebrow="Beyond Academics" tone="purple" title="Debate tables and basketball courts." />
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
        <div className="flex items-center gap-5">
          <BrandMark decorative className="w-12 shrink-0" />
          <div><p className="font-display text-2xl font-bold">{profile.name}</p>
          <p className="mt-2 font-mono text-[10px] text-primary">{branding.tagline}</p></div>
        </div>
        <div className="flex items-center gap-4 text-sm text-faint">
          <a href="#home" className="ripple transition-colors hover:text-primary">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
