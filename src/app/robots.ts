import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const PRIVATE_PATHS = [
  "/academy/",
  "/dashboard/",
  "/login",
  "/set-password",
  "/shop/cart",
  "/shop/checkout",
  "/shop/success",
  "/education/checkout/",
  "/education/success",
  "/api/",
];

/** Crawlers that answer engines and AI search use. Allowed on public pages. */
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

function publicRule(userAgent: string) {
  return {
    userAgent,
    allow: "/",
    disallow: PRIVATE_PATHS,
  };
}

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [publicRule("*"), ...AI_CRAWLERS.map((userAgent) => publicRule(userAgent))],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
