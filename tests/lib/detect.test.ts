/**
 * Address conversion depends on the URL implementation; jsdom ships a different one.
 * @jest-environment node
 */
import assert from "node:assert/strict";
import { analyze, countFindings, toAsciiDomains } from "#lib/detect.ts";
import { decodePunycode } from "#lib/punycode.ts";

const verdictOf = (text: string) => analyze(text).verdict;

it("flags Latin mixed with Cyrillic", () => {
  const analysis = analyze("аpple.com");
  assert.equal(analysis.verdict, "danger");
  assert.equal(analysis.lookalikeText, "apple.com");
  assert.equal(analysis.chars[0].finding?.codePointLabel, "U+0430");
});

it("flags an all-Cyrillic domain imitating Latin", () => {
  const analysis = analyze("https://аррӏе.com/login");
  assert.equal(analysis.verdict, "danger");
  assert.equal(analysis.lookalikeText, "https://apple.com/login");
});

it("decodes and analyzes Punycode", () => {
  const analysis = analyze("xn--80ak6aa92e.com");
  assert.equal(analysis.verdict, "danger");
  assert.equal(analysis.decodedLabels[0].to, "аррӏе");
  assert.equal(decodePunycode("mnchen-3ya"), "münchen");
  assert.deepEqual(analyze("xn--999999999.com").invalidLabels, ["xn--999999999"]);
});

it("does not flag Latin text, accents or composed emojis", () => {
  for (const text of ["google.com", "ação.com.br", "José não é suspeito, nº 2!", "ação", "👨‍👩‍👧"]) {
    assert.equal(verdictOf(text), "clean", text);
  }
});

it("reports ordinary Russian text as a warning only", () => {
  assert.equal(verdictOf("привет, как дела со мной"), "warning");
});

it("treats a Latin lookalike in a domain as danger", () => {
  assert.equal(verdictOf("p\u0251ypal.com"), "danger");
  assert.equal(verdictOf("kap\u0131"), "warning");
});

it("never reports unlisted scripts as clean", () => {
  assert.equal(verdictOf("paypa\ua4f2.com"), "danger");
  assert.equal(verdictOf("\ua4f2"), "warning");
  assert.equal(verdictOf("iPhone用ケース"), "warning");
  assert.equal(verdictOf("abc株式会社.jp"), "warning");
});

it("flags invisible and fullwidth characters", () => {
  assert.equal(verdictOf("pay​pal.com"), "danger");
  assert.equal(verdictOf("abc‮gpj.exe"), "danger");
  assert.equal(verdictOf("ｇoogle.com"), "danger");
});

it("keeps positions correct after an emoji", () => {
  const analysis = analyze("😀 pаypal");
  assert.deepEqual(analysis.chars.filter((character) => character.level === "danger").map((character) => character.char), ["а"]);
});

it("returns the ASCII form of a domain", () => {
  assert.deepEqual(toAsciiDomains("veja https://аpple.com/x agora"), [
    { original: "https://аpple.com/x", ascii: "xn--pple-43d.com" },
  ]);
  assert.equal(toAsciiDomains("user@аpple.com")[0].ascii, "xn--pple-43d.com");
  assert.deepEqual(toAsciiDomains("google.com"), []);
});

it("keeps an address that cannot be converted, without an ASCII form", () => {
  assert.deepEqual(toAsciiDomains("\u0430pple.com:99999"), [{ original: "\u0430pple.com:99999" }]);
  assert.deepEqual(toAsciiDomains("https://\u0430bc\u202Egpj.com"), [{ original: "https://\u0430bc\u202Egpj.com" }]);
});

it("ignores unconvertible words that are not addresses", () => {
  assert.deepEqual(toAsciiDomains("n\u00e3o:\u00e9. certo"), []);
});

it("counts each suspicious character once, in order of first appearance", () => {
  const rows = countFindings(analyze("раyрal").chars);
  assert.deepEqual(
    rows.map((row) => [row.codePointLabel, row.count]),
    [["U+0440", 2], ["U+0430", 1]],
  );
  assert.equal(rows[0].lookalike, "p");
});

it("returns no rows when there is nothing suspicious", () => {
  assert.deepEqual(countFindings(analyze("google.com").chars), []);
});
