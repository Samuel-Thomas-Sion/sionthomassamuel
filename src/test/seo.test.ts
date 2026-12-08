import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import server from "@/server";

const CANONICAL_ORIGIN = "https://sionthomassamuel.lovable.app";

describe("Search Console & crawler readiness", () => {
  it("ships a clean, valid public/sitemap.xml pointing to the canonical URL", () => {
    const xml = readFileSync(resolve(process.cwd(), "public/sitemap.xml"), "utf8");
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).not.toMatch(/Temporary indexing block|noindex|Disallow/i);
    expect(xml).toContain(`<loc>${CANONICAL_ORIGIN}/</loc>`);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain("</urlset>");
  });

  it("ships public/robots.txt allowing crawling and declaring the sitemap", () => {
    const robots = readFileSync(resolve(process.cwd(), "public/robots.txt"), "utf8");
    expect(robots).toContain("User-agent: *");
    expect(robots).toContain("Allow: /");
    expect(robots).not.toMatch(/Disallow:\s*\/\s*$/m);
    expect(robots).toContain(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`);
  });

  it("serves /sitemap.xml, /robots.txt, and trailing-slash redirect from the Worker entry", async () => {
    const sitemapRes = await server.fetch(
      new Request(`${CANONICAL_ORIGIN}/sitemap.xml`, { method: "GET" }),
      {},
      {},
    );
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.headers.get("content-type")).toBe("application/xml; charset=utf-8");
    const sitemapBody = await sitemapRes.text();
    expect(sitemapBody).toContain(`<loc>${CANONICAL_ORIGIN}/</loc>`);

    const headRes = await server.fetch(
      new Request(`${CANONICAL_ORIGIN}/sitemap.xml`, { method: "HEAD" }),
      {},
      {},
    );
    expect(headRes.status).toBe(200);
    expect(headRes.headers.get("content-type")).toBe("application/xml; charset=utf-8");

    const slashRes = await server.fetch(
      new Request(`${CANONICAL_ORIGIN}/sitemap.xml/`, { method: "GET" }),
      {},
      {},
    );
    expect(slashRes.status).toBe(301);
    expect(slashRes.headers.get("location")).toBe(`${CANONICAL_ORIGIN}/sitemap.xml`);

    const robotsRes = await server.fetch(
      new Request(`${CANONICAL_ORIGIN}/robots.txt`, { method: "GET" }),
      {},
      {},
    );
    expect(robotsRes.status).toBe(200);
    expect(robotsRes.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(await robotsRes.text()).toContain(`Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`);
  });
});
