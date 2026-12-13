import { metadata } from "#app/layout.tsx";

jest.mock("#components/ConsentBanner.tsx", () => ({ ConsentBanner: () => null }));
jest.mock("#components/GoogleAnalyticsTag.tsx", () => ({ GoogleAnalyticsTag: () => null }));

const PRIMARY_HOST_URL = "https://www.glyphcheck.com/";

describe("root layout metadata", () => {
  it("should declare the primary host as the canonical URL of the home page", () => {
    const baseUrl = metadata.metadataBase;
    const canonicalPath = metadata.alternates?.canonical;

    expect(baseUrl).toBeInstanceOf(URL);
    expect(canonicalPath).toBe("/");
    expect(new URL(String(canonicalPath), baseUrl as URL).href).toBe(PRIMARY_HOST_URL);
  });
});
