import { serializeJsonLd } from "#lib/serializeJsonLd.ts";

describe("serializeJsonLd", () => {
  it("should produce JSON that parses back to the same data", () => {
    const data = { "@type": "WebApplication", name: "Detector" };

    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });

  it("should escape less-than signs so a value cannot close the script tag", () => {
    const data = { name: "</script><script>alert(1)</script>" };

    const serialized = serializeJsonLd(data);

    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual(data);
  });
});
