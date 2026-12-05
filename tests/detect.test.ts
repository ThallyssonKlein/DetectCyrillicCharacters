import assert from "node:assert/strict";
import { test } from "node:test";
import { analyze, toAsciiDomains } from "../lib/detect.ts";
import { decodePunycode } from "../lib/punycode.ts";

const verdict = (text: string) => analyze(text).verdict;

test("mistura de latino com cirílico", () => {
  const result = analyze("аpple.com");
  assert.equal(result.verdict, "danger");
  assert.equal(result.looksLike, "apple.com");
  assert.equal(result.chars[0].finding?.code, "U+0430");
});

test("domínio inteiro em cirílico imitando latino", () => {
  const result = analyze("https://аррӏе.com/login");
  assert.equal(result.verdict, "danger");
  assert.equal(result.looksLike, "https://apple.com/login");
});

test("punycode é decodificado e analisado", () => {
  const result = analyze("xn--80ak6aa92e.com");
  assert.equal(result.verdict, "danger");
  assert.equal(result.decoded[0].to, "аррӏе");
  assert.equal(decodePunycode("mnchen-3ya"), "münchen");
  assert.deepEqual(analyze("xn--999999999.com").invalidPunycode, ["xn--999999999"]);
});

test("texto latino, inclusive acentuado e com emoji composto, não é marcado", () => {
  for (const text of ["google.com", "ação.com.br", "José não é suspeito, nº 2!", "ação", "👨‍👩‍👧"]) {
    assert.equal(verdict(text), "clean", text);
  }
});

test("texto russo comum é só atenção", () => {
  assert.equal(verdict("привет, как дела со мной"), "warning");
});

test("sósia latino num domínio é perigo", () => {
  assert.equal(verdict("p\u0251ypal.com"), "danger");
  assert.equal(verdict("kap\u0131"), "warning");
});

test("alfabetos fora da lista nunca saem como limpos", () => {
  assert.equal(verdict("paypa\ua4f2.com"), "danger");
  assert.equal(verdict("\ua4f2"), "warning");
  assert.equal(verdict("iPhone用ケース"), "warning");
  assert.equal(verdict("abc株式会社.jp"), "warning");
});

test("invisíveis e largura total", () => {
  assert.equal(verdict("pay​pal.com"), "danger");
  assert.equal(verdict("abc‮gpj.exe"), "danger");
  assert.equal(verdict("ｇoogle.com"), "danger");
});

test("posições continuam certas depois de emoji", () => {
  const result = analyze("😀 pаypal");
  assert.deepEqual(result.chars.filter((c) => c.level === "danger").map((c) => c.char), ["а"]);
});

test("forma ASCII do domínio", () => {
  assert.deepEqual(toAsciiDomains("veja https://аpple.com/x agora"), [
    { original: "https://аpple.com/x", ascii: "xn--pple-43d.com" },
  ]);
  assert.equal(toAsciiDomains("user@аpple.com")[0].ascii, "xn--pple-43d.com");
  assert.deepEqual(toAsciiDomains("google.com"), []);
});
