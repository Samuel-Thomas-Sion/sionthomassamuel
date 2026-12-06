import { socialLinks } from "@/data/portfolio";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
  "Portfolio of Sion Thomas Samuel — student developer, hackathon winner, and chess player building AI, full-stack web apps, and research projects.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: siteUrl },
      { name: "twitter:card", content: "summary_large_image" },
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
          homeLocation: { "@type": "Place", name: "Hyderabad, India" },
          sameAs: socialLinks.map((l) => l.href),
        }),
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [entered, setEntered] = useState(false);
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Preloader onComplete={() => setEntered(true)} />
      <div data-portfolio-content inert={!entered} aria-hidden={!entered}>
      <MotionProvider entered={entered}>
      <div className="atmosphere" aria-hidden><Surface mode="terrain" /></div>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        Skip to content
      </a>
      <Effects />
      <Navigation />
      <SocialDock />
      <main className="relative z-10 lg:pl-[272px]">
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
