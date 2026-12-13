import robots from "#app/robots.ts";

const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "Google-Extended",
];

function readRules() {
  const { rules } = robots();
  return Array.isArray(rules) ? rules : [rules];
}

function readUserAgents(rule: { userAgent?: string | string[] }) {
  return Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent];
}

describe("robots", () => {
  it("should allow every crawler to access the whole site", () => {
    const everyoneRule = readRules().find((rule) => readUserAgents(rule).includes("*"));

    expect(everyoneRule).toMatchObject({ allow: "/" });
    expect(everyoneRule?.disallow).toBeUndefined();
  });

  it.each(AI_CRAWLERS)("should explicitly allow %s to access the whole site", (crawler) => {
    const crawlerRule = readRules().find((rule) => readUserAgents(rule).includes(crawler));

    expect(crawlerRule).toMatchObject({ allow: "/" });
    expect(crawlerRule?.disallow).toBeUndefined();
  });

  it("should point crawlers to the sitemap on the primary host", () => {
    expect(robots().sitemap).toBe("https://www.glyphcheck.com/sitemap.xml");
  });
});
