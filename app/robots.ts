import type { MetadataRoute } from "next";
import { SITEMAP_URL } from "#lib/siteMetadata.ts";

const ALLOW_EVERYTHING = "/";

const OPENAI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User"];
const ANTHROPIC_CRAWLERS = ["ClaudeBot", "Claude-User", "Claude-SearchBot"];
// Google-Extended is a robots.txt token for Gemini, not a crawler: Googlebot does the crawling.
const GOOGLE_AI_TOKENS = ["Google-Extended"];
const AI_CRAWLERS = [...OPENAI_CRAWLERS, ...ANTHROPIC_CRAWLERS, ...GOOGLE_AI_TOKENS];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ALLOW_EVERYTHING },
      // A crawler with its own group ignores the "*" group, so the AI crawlers repeat the same rule.
      { userAgent: AI_CRAWLERS, allow: ALLOW_EVERYTHING },
    ],
    sitemap: SITEMAP_URL,
  };
}
