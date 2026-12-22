import type { MetadataRoute } from "next";
import { BASE_URL } from "@/lib/constants";

export const dynamic = "force-static";

const BASE_DISALLOW = [
  "/api/",
  "/admin/",
  "/private/",
  "/s/",
  "/cdn-cgi/",
  "/search",
  "/search/",
];

/**
 * GriffinKit Robots Policy:
 * Explicitly ALLOW all major search engines and AI Search Bots / LLM Crawlers
 * (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Gemini, etc.)
 * to crawl and index all standard tools and guides.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Googlebot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Bingbot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Yandex", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Slurp", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "DuckDuckBot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Baiduspider", allow: "/", disallow: BASE_DISALLOW },
      // AI Search & LLM Crawlers (GEO)
      { userAgent: "GPTBot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "ChatGPT-User", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "ClaudeBot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "PerplexityBot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Google-Extended", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Bytespider", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "CCBot", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "anthropic-ai", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "Gemini", allow: "/", disallow: BASE_DISALLOW },
      { userAgent: "YouBot", allow: "/", disallow: BASE_DISALLOW },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
