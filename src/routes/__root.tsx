import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Sion Thomas Samuel — Student Developer, Chess Player & AI Researcher" },
      {
        name: "description",
        content:
          "Portfolio of Sion Thomas Samuel — student developer, HridhAi Hackathon 2026 winner, Olympiad medalist, and competitive chess player from Hyderabad, India.",
      },
      { name: "author", content: "Sion Thomas Samuel" },
      {
        name: "google-site-verification",
        content: "o4-2-IMv94YDRLauUBUSyW6iwOYe_YzOd0iw2x739ek",
      },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Sion Thomas Samuel" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/brand-icon.png", type: "image/png" },
      {
        rel: "sitemap",
        type: "application/xml",
        title: "Sitemap",
        href: "https://sionthomassamuel.vercel.app/sitemap.xml",
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600;1,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap";

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="bg-background" style={{ backgroundColor: "#050507" }} suppressHydrationWarning>
      <head>
        <HeadContent />
        <link rel="preload" as="style" href={GOOGLE_FONTS_HREF} />
        <link
          id="google-fonts-stylesheet"
          rel="stylesheet"
          href={GOOGLE_FONTS_HREF}
          media="print"
          onLoad={(e) => {
            e.currentTarget.media = "all";
          }}
        />
        <noscript>
          <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
        </noscript>
      </head>
      <body style={{ backgroundColor: "#050507", color: "#FAFAFA" }} suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
