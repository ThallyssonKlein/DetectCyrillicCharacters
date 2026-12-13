import { SECURITY_HEADERS } from "#lib/securityHeaders.ts";

function readHeaderValue(key: string): string | undefined {
  return SECURITY_HEADERS.find((header) => header.key === key)?.value;
}

describe("SECURITY_HEADERS", () => {
  it("should stop browsers from guessing the type of a file", () => {
    expect(readHeaderValue("X-Content-Type-Options")).toBe("nosniff");
  });

  it("should forbid other sites from embedding the page in a frame", () => {
    expect(readHeaderValue("X-Frame-Options")).toBe("DENY");
  });

  it("should send only the origin, and only over HTTPS, to other sites", () => {
    expect(readHeaderValue("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
  });

  it("should turn off camera, microphone and geolocation, which the site never uses", () => {
    expect(readHeaderValue("Permissions-Policy")).toBe("camera=(), microphone=(), geolocation=()");
  });

  it("should not restrict where scripts load from, so analytics keeps working", () => {
    expect(readHeaderValue("Content-Security-Policy")).toBeUndefined();
  });

  it("should set each header only once", () => {
    const keys = SECURITY_HEADERS.map((header) => header.key);

    expect(new Set(keys).size).toBe(keys.length);
  });
});
