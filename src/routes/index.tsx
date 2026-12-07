import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Surface } from "@/components/experience/Surface";
import { MotionProvider } from "@/components/experience/MotionProvider";
import { Navigation } from "@/components/portfolio/Navigation";
import { Effects } from "@/components/portfolio/Effects";
import { Marquee } from "@/components/portfolio/Marquee";
import { SocialDock } from "@/components/portfolio/SocialDock";
import { Hero } from "@/components/portfolio/Hero";
import { Preloader } from "@/components/branding/Preloader";
import { About, Achievements, Beyond, Chess, Footer, Leadership, Olympiads, Projects } from "@/components/portfolio/Sections";

const title = "Sion Thomas Samuel — Student Developer, Chess Player & AI Researcher";
const siteUrl = "https://sionthomassamuel.lovable.app/";
const description =
  "Portfolio of Sion Thomas Samuel — student developer, HridhAi Hackathon 2026 winner, Olympiad medalist, and competitive chess player from Hyderabad, India.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: siteUrl },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      // REMOVE THIS TAG WHEN READY TO INDEX
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: siteUrl }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Sion Thomas Samuel",
          url: siteUrl,
          jobTitle: "Student Developer & Competitive Chess Player",
          affiliation: {
            "@type": "Organization",
            name: "The Gaudium School, Hyderabad",
          },
          address: {
            "@type": "PostalAddress",
            addressLocality: "Hyderabad",
            addressRegion: "Telangana",
            addressCountry: "India",
          },
          sameAs: [
            "https://github.com/Samuel-Thomas-Sion",
            "https://www.chess.com/member/Codex-ss",
            "https://lichess.org/@/Sion_Thomas",
            "https://worldchess.com/@sionthomassamuel",
          ],
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [entered, setEntered] = useState(false);
  const [terrainReady, setTerrainReady] = useState(false);

  useEffect(() => {
    if (!entered) return;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [entered]);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Preloader
        onRevealStart={() => setTerrainReady(true)}
        onComplete={() => {
          setTerrainReady(true);
          setEntered(true);
        }}
      />
      <div data-portfolio-content inert={!entered} aria-hidden={!entered}>
      <MotionProvider entered={entered} terrainReady={terrainReady}>
      <div className="atmosphere" aria-hidden>
        <div className="ambient-gold" />
        <div className="ambient-bronze" />
        <Surface mode="terrain" />
        <div className="noise" />
      </div>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <Effects />
      <Navigation />
      <SocialDock />
      <main className="relative z-10">
        <Hero />
        <Marquee />
        <About />
        <Achievements />
        <Olympiads />
        <Chess />
        <Leadership />
        <Beyond />
        <Projects />
        <Footer />
      </main>
      </MotionProvider>
      </div>
    </div>
  );
}
