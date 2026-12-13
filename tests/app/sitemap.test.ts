import sitemap from "#app/sitemap.ts";

describe("sitemap", () => {
  it("should list the home page on the primary host", () => {
    expect(sitemap()).toEqual([{ url: "https://www.glyphcheck.com/" }]);
  });
});
