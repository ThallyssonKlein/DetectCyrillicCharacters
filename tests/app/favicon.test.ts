import { readFileSync } from "node:fs";
import { join } from "node:path";

const FAVICON_PATH = join(process.cwd(), "app", "favicon.ico");
const ICO_HEADER_BYTES = 6;
const ICO_ENTRY_BYTES = 16;
const ICO_TYPE_ICON = 1;
const EXPECTED_SIZES = [16, 32, 48];

function readIconSizes(file: Buffer): number[] {
  const imageCount = file.readUInt16LE(4);
  return Array.from({ length: imageCount }, (_, position) => file.readUInt8(ICO_HEADER_BYTES + position * ICO_ENTRY_BYTES));
}

describe("favicon.ico", () => {
  it("should be a real ICO file, not a renamed image", () => {
    const file = readFileSync(FAVICON_PATH);

    expect(file.readUInt16LE(0)).toBe(0);
    expect(file.readUInt16LE(2)).toBe(ICO_TYPE_ICON);
  });

  it("should hold the sizes browsers ask for", () => {
    const file = readFileSync(FAVICON_PATH);

    expect(readIconSizes(file)).toEqual(EXPECTED_SIZES);
  });
});
