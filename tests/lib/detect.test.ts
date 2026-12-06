/**
 * Address conversion depends on the URL implementation; jsdom ships a different one.
 * @jest-environment node
 */
import assert from "node:assert/strict";
import { analyze, countFindings, revealInvisibles, toAsciiDomains } from "#lib/detect.ts";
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
  for (const text of ["google.com", "façade.co.uk", "São Tomé's café isn't suspicious, nº 2!", "São façade", "👨‍👩‍👧"]) {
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
  assert.deepEqual(toAsciiDomains("see https://аpple.com/x now"), [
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
  assert.deepEqual(toAsciiDomains("caf\u00e9:\u00e9. done"), []);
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

it("flags a homograph host written with percent-encoded bytes", () => {
  const link = "https://%D0%B0pple.com/login";
  assert.equal(verdictOf(link), "danger");
  assert.equal(toAsciiDomains(link)[0].ascii, "xn--pple-43d.com");
  assert.equal(verdictOf("https://%78n--pple-43d.com/"), "danger");
});

it("leaves percent-encoded text that resolves to a plain host alone", () => {
  assert.equal(verdictOf("pa%79pal.com"), "clean");
  assert.deepEqual(toAsciiDomains("pa%79pal.com"), []);
  assert.deepEqual(toAsciiDomains("see file%20name.txt now"), []);
  assert.doesNotThrow(() => analyze("https://%D0%.com"));
  assert.equal(verdictOf("https://%D0%.com"), "clean");
});

it("flags an xn-- link whose prefix only the URL parser normalizes", () => {
  for (const link of [
    "http://x\u207F--microsft-sbh.com/login",
    "http://\u02E3\u207F--microsft-sbh.com/login",
    "http://xn--micro\u017Fft-sbh.com/login",
  ]) {
    assert.equal(verdictOf(link), "danger", link);
  }
  assert.deepEqual(analyze("http://x\u207F--microsft-sbh.com/").decodedLabels, [
    { from: "xn--microsft-sbh", to: decodePunycode("microsft-sbh") },
  ]);
});

it("never reports an undecodable Punycode label as clean", () => {
  const analysis = analyze("xn--999999999.com");
  assert.equal(analysis.verdict, "warning");
  assert.ok(analysis.reasons.length > 0);
});

it("keeps legitimate internationalized domains clean", () => {
  assert.equal(verdictOf("m\u00FCnchen.de"), "clean");
});

it("treats ideographic and halfwidth full stops as dots in an address", () => {
  for (const dot of ["\u3002", "\uFF61", "\uFF0E"]) {
    const text = `Visit \u0430\u0440\u0440\u04CF\u0435${dot}com now`;
    assert.equal(verdictOf(text), "danger", dot);
    assert.equal(toAsciiDomains(text)[0].ascii, "xn--80ak6aa92e.com", dot);
  }
  assert.equal(verdictOf("Visit \u0261oogle\u3002com now"), "danger");
});

it("keeps CJK sentences that end with an ideographic full stop unchanged", () => {
  const text = "\u3067\u3059\u3002Apple \u4F60\u597D\u3002Hello";
  assert.equal(verdictOf(text), "warning");
  assert.deepEqual(toAsciiDomains(text), []);
});

it("flags every default-ignorable invisible character, not only listed ranges", () => {
  for (const hidden of ["\uFE00", "\u{E0100}", "\u180B", "\u2800", "\u2065", "\uFFF0"]) {
    assert.equal(verdictOf(`pay${hidden}pal.com`), "danger", hidden.codePointAt(0)?.toString(16));
  }
  assert.equal(verdictOf("hello \u{E0100}\u{E0101}\u{E0102} world"), "danger");
  assert.equal(revealInvisibles("a\u{E0100}b"), "a\u27E8U+E0100\u27E9b");
});

it("does not flag the emoji presentation selector inside an emoji or keycap", () => {
  for (const text of ["\u2764\uFE0F", "1\uFE0F\u20E3", "#\uFE0F\u20E3", "\u00A9\uFE0F"]) {
    assert.equal(verdictOf(text), "clean", text);
  }
  assert.equal(verdictOf("pay\uFE0Fpal.com"), "danger");
});
