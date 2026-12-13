import { metadata } from "#app/layout.tsx";

jest.mock("#components/ConsentBanner.tsx", () => ({ ConsentBanner: () => null }));
jest.mock("#components/GoogleAnalyticsTag.tsx", () => ({ GoogleAnalyticsTag: () => null }));

const PRIMARY_HOST_URL = "https://www.glyphcheck.com/";
const SITE_TITLE = "Cyrillic Character Detector";

describe("root layout metadata", () => {
  it("should declare the primary host as the canonical URL of the home page", () => {
    const baseUrl = metadata.metadataBase;
    const canonicalPath = metadata.alternates?.canonical;

    expect(baseUrl).toBeInstanceOf(URL);
    expect(canonicalPath).toBe("/");
    expect(new URL(String(canonicalPath), baseUrl as URL).href).toBe(PRIMARY_HOST_URL);
  });

  it("should describe the page for link previews with the same title and description as the page", () => {
    expect(metadata.openGraph).toMatchObject({
      title: SITE_TITLE,
      description: metadata.description,
      url: "/",
      siteName: SITE_TITLE,
      type: "website",
    });
  });

  it("should ask X for a large image card with the same title and description", () => {
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: SITE_TITLE,
      description: metadata.description,
    });
  });
});
