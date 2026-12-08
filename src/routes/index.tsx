import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Surface } from "@/components/experience/Surface";
import { AtmosphereLayers } from "@/components/experience/AtmosphereLayers";
import { MotionProvider } from "@/components/experience/MotionProvider";
import { Navigation } from "@/components/portfolio/Navigation";
import { Effects } from "@/components/portfolio/Effects";
import { Marquee } from "@/components/portfolio/Marquee";
import { Hero } from "@/components/portfolio/Hero";
import { Preloader, RevealFlash } from "@/components/branding/Preloader";
import { About, Achievements, Beyond, Footer, Olympiads, Projects } from "@/components/portfolio/Sections";
import {
  LazyChessSection,
  LazyLeadershipSection,
} from "@/components/portfolio/LazySections";
import { scheduleIdlePrefetch } from "@/lib/idlePrefetch";

const title = "Sion Thomas Samuel — Student Developer, Chess Player & AI Researcher";
const siteUrl = "https://sionthomassamuel.lovable.app/";
const ogImageUrl = "https://sionthomassamuel.lovable.app/brand-icon.png";
const description =
  "Portfolio of Sion Thomas Samuel — student developer, HridhAi Hackathon 2026 winner, Olympiad medalist, and competitive chess player from Hyderabad, India.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_IN" },
      { property: "og:site_name", content: "Sion Thomas Samuel" },
      { property: "og:url", content: siteUrl },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: ogImageUrl },
      { property: "og:image:alt", content: "Sion Thomas Samuel monogram" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: ogImageUrl },
      { name: "twitter:image:alt", content: "Sion Thomas Samuel monogram" },
    ],
    links: [{ rel: "canonical", href: siteUrl }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${siteUrl}#website`,
              url: siteUrl,
              name: "Sion Thomas Samuel",
              description,
              inLanguage: "en",
            },
            {
              "@type": "ProfilePage",
              "@id": `${siteUrl}#profile`,
              url: siteUrl,
              name: title,
              isPartOf: { "@id": `${siteUrl}#website` },
              mainEntity: { "@id": `${siteUrl}#person` },
            },
            {
              "@type": "Person",
              "@id": `${siteUrl}#person`,
              name: "Sion Thomas Samuel",
              url: siteUrl,
              image: ogImageUrl,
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
            },
          ],
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [entered, setEntered] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [terrainReady, setTerrainReady] = useState(false);

  // Predictively prefetch lazy 3D/interactive chunks during idle time right after Hero mounts
  useEffect(() => scheduleIdlePrefetch(), []);

  useEffect(() => {
    if (!entered) return;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [entered]);

  const handleRevealStart = useCallback(() => {
    setTerrainReady(true);
    setHeroRevealed(true);
  }, []);

  const handleComplete = useCallback(() => {
    setTerrainReady(true);
    setHeroRevealed(true);
    setEntered(true);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Preloader onRevealStart={handleRevealStart} onComplete={handleComplete} />
      <RevealFlash active={heroRevealed} />
      <div data-portfolio-content>
        <MotionProvider entered={entered} terrainReady={terrainReady}>
          <div className="atmosphere" aria-hidden="true">
            <div className="ambient-gold" />
            <div className="ambient-bronze" />
            <Surface mode="terrain" />
            <div className="noise" />
          </div>
          <AtmosphereLayers />

          {/* Swiss Architectural Vertical Grid Lines Framing the Monograph Layout */}
          <div className="arch-grid-overlay" aria-hidden="true">
            <div className="arch-grid-inner">
              <span className="arch-grid-col" />
              <span className="arch-grid-col hidden md:block" />
              <span className="arch-grid-col hidden lg:block" />
              <span className="arch-grid-col" />
            </div>
          </div>

          <a
            href="#about"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            Skip to content
          </a>
          <Effects />
          <Navigation />
          <main className="relative z-10">
            <Hero revealed={heroRevealed} />
            <Marquee />
            <About />
            <Achievements />
            <Olympiads />
            <LazyChessSection />
            <LazyLeadershipSection />
            <Beyond />
            <Projects />
            <Footer />
          </main>
        </MotionProvider>
      </div>
    </div>
  );
}
