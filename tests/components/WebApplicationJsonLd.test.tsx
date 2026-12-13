import { render } from "@testing-library/react";
import { WebApplicationJsonLd } from "#components/WebApplicationJsonLd.tsx";

const JSON_LD_SELECTOR = 'script[type="application/ld+json"]';

function readJsonLdText(container: HTMLElement): string {
  return container.querySelector(JSON_LD_SELECTOR)?.textContent ?? "";
}

describe("WebApplicationJsonLd", () => {
  it("should describe the site as a web application using only facts the site already states", () => {
    const { container } = render(<WebApplicationJsonLd />);

    expect(JSON.parse(readJsonLdText(container))).toEqual({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Cyrillic Character Detector",
      url: "https://www.glyphcheck.com/",
      description: "Paste a domain, link or text and find characters that imitate common letters.",
      applicationCategory: "SecurityApplication",
    });
  });

  it("should render a single structured data block", () => {
    const { container } = render(<WebApplicationJsonLd />);

    expect(container.querySelectorAll(JSON_LD_SELECTOR)).toHaveLength(1);
  });
});
