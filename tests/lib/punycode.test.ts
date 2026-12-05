import assert from "node:assert/strict";
import { decodePunycode } from "#lib/punycode.ts";

it("reports the function, the reason and the label when decoding fails", () => {
  const cases = [
    ["\u00fc-abc", "non-ASCII character before the delimiter"],
    ["z", "label ends in the middle of a number"],
    ["ab_c", "invalid digit"],
    ["99999999999999999999", "number overflow"],
    ["999999a", "code point out of range"],
  ];
  for (const [label, reason] of cases) {
    assert.throws(() => decodePunycode(label), {
      message: `[decodePunycode] ${reason} in label: ${label}`,
    });
  }
});
