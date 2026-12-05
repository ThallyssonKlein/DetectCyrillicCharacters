import { decodePunycode } from "./punycode.ts";

export type Category =
  | "Cirílico"
  | "Grego"
  | "Armênio"
  | "Cherokee"
  | "Outro alfabeto"
  | "Latino incomum"
  | "Largura total / estilizado"
  | "Barra falsa"
  | "Invisível / controle";

export type Level = "danger" | "warning";

export interface Finding {
  char: string;
  code: string; // "U+0430"
  category: Category;
  lookalike?: string; // caractere comum que ele imita
}

export interface Char {
  char: string;
  finding?: Finding;
  level?: Level;
}

export interface Analysis {
  chars: Char[]; // texto analisado (com os rótulos xn-- já decodificados)
  verdict: "clean" | Level;
  reasons: string[];
  looksLike: string; // como o texto "aparenta" ser, em caracteres comuns
  decoded: { from: string; to: string }[];
  invalidPunycode: string[];
}

// Sósias mais comuns. Não é a tabela completa de "confusables" do Unicode.
const LOOKALIKES: Record<string, string> = {};
function addLookalikes(from: string, to: string) {
  [...from].forEach((char, i) => (LOOKALIKES[char] = to[i]));
}
// cirílico
addLookalikes("аеорсухіјѕԁԛԝһӏԍѵѡүҽгпь", "aeopcyxijsdqwhlGvwyernb");
addLookalikes("АВЕКМНОРСТХУЅІЈӀҮԌԚԜ", "ABEKMHOPCTXYSIJlYGQW");
// grego
addLookalikes("οανρικυχ", "oavpikux");
addLookalikes("ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ", "ABEZHIKMNOPTYX");
// armênio
addLookalikes("օսոհցզՏՕ", "ounhgqSO");
// latino
addLookalikes("ɑɡıɩ", "agii");

const SCRIPTS: [RegExp, Category][] = [
  [/\p{Script=Cyrillic}/u, "Cirílico"],
  [/\p{Script=Greek}/u, "Grego"],
  [/\p{Script=Armenian}/u, "Armênio"],
  [/\p{Script=Cherokee}/u, "Cherokee"],
];

// Escritas que se misturam com latim em texto legítimo (ex.: "iPhone用").
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

const INVISIBLE: [number, number][] = [
  [0x00ad, 0x00ad], [0x034f, 0x034f], [0x061c, 0x061c], [0x115f, 0x1160],
  [0x17b4, 0x17b5], [0x180e, 0x180e], [0x200b, 0x200f], [0x202a, 0x202e],
  [0x2060, 0x2064], [0x2066, 0x206f], [0x3164, 0x3164], [0xfeff, 0xfeff],
  [0xffa0, 0xffa0], [0xe0000, 0xe007f],
];

export function codeLabel(char: string): string {
  return "U+" + char.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0");
}

export function isInvisible(char: string): boolean {
  const cp = char.codePointAt(0)!;
  return INVISIBLE.some(([start, end]) => cp >= start && cp <= end);
}

/** Troca caracteres invisíveis por um marcador legível. */
export function reveal(text: string): string {
  return Array.from(text, (c) => (isInvisible(c) ? `⟨${codeLabel(c)}⟩` : c)).join("");
}

// ZWJ/ZWNJ são legítimos dentro de emojis compostos.
function isEmojiJoiner(chars: string[], i: number): boolean {
  if (chars[i] !== "‍") return false;
  return /[\p{Extended_Pictographic}\p{Emoji_Modifier}️]/u.test(chars[i - 1] ?? "")
    && /\p{Extended_Pictographic}/u.test(chars[i + 1] ?? "");
}

function classify(char: string): Finding | undefined {
  const cp = char.codePointAt(0)!;
  if (cp < 128) return;
  const found = (category: Category, lookalike?: string): Finding =>
    ({ char, code: codeLabel(char), category, lookalike });

  if (isInvisible(char)) return found("Invisível / controle");

  const fullwidth =
    (cp >= 0xff10 && cp <= 0xff19) || (cp >= 0xff21 && cp <= 0xff3a) ||
    (cp >= 0xff41 && cp <= 0xff5a) || [0xff0e, 0xff0f, 0xff1a, 0xff20].includes(cp);
  const math = cp >= 0x1d400 && cp <= 0x1d7ff;
  if (fullwidth || math) return found("Largura total / estilizado", char.normalize("NFKC"));

  if (cp === 0x2044 || cp === 0x2215) return found("Barra falsa", "/");

  for (const [regex, category] of SCRIPTS) {
    if (regex.test(char)) return found(category, LOOKALIKES[char]);
  }
  // Acentos comuns (ã, é, ç...) não caem aqui: só os sósias listados.
  if (LOOKALIKES[char]) return found("Latino incomum", LOOKALIKES[char]);
  // Qualquer outra letra não latina: nunca pode sair como "limpo".
  if (/\p{L}/u.test(char) && !/[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(char)) {
    return found("Outro alfabeto");
  }
}

function decodeLabels(input: string) {
  const decoded: Analysis["decoded"] = [];
  const invalidPunycode: string[] = [];
  const text = input.replace(/(?<![\p{L}\p{N}-])xn--[a-z0-9-]+/giu, (label) => {
    try {
      const to = decodePunycode(label.slice(4));
      decoded.push({ from: label, to });
      return to;
    } catch {
      invalidPunycode.push(label);
      return label;
    }
  });
  return { text, decoded, invalidPunycode };
}

export function analyze(input: string): Analysis {
  const { text, decoded, invalidPunycode } = decodeLabels(input);
  const raw = Array.from(text);
  const chars: Char[] = raw.map((char, i) => {
    const finding = isEmojiJoiner(raw, i) ? undefined : classify(char);
    return finding ? { char, finding, level: "warning" } : { char };
  });
  const reasons = new Set<string>();
  const markDanger = (items: Char[], reason: string) => {
    reasons.add(reason);
    for (const item of items) if (item.finding) item.level = "danger";
  };

  for (const item of chars) {
    const category = item.finding?.category;
    if (category === "Invisível / controle") {
      markDanger([item], "Há caracteres invisíveis ou que invertem a direção do texto.");
    } else if (category === "Largura total / estilizado" || category === "Barra falsa") {
      markDanger([item], "Há caracteres que imitam letras ou símbolos comuns.");
    }
  }

  // Blocos separados por espaço; dentro deles, "palavras" (rótulos de domínio etc.).
  const singleBlock = !/\s/u.test(text.trim());
  let offset = 0;
  for (const block of text.split(/(\s+)/u)) {
    const looksLikeDomain = /[\p{L}\p{N}]\.\p{L}{2,}/u.test(block);
    for (const match of block.matchAll(/[\p{L}\p{M}\p{N}\p{Cf}]+/gu)) {
      const start = offset + Array.from(block.slice(0, match.index)).length;
      const word = chars.slice(start, start + Array.from(match[0]).length);
      const letters = word.filter((c) => /\p{L}/u.test(c.char) && !isInvisible(c.char));
      const foreign = letters.filter((c) => SCRIPTS.some(([regex]) => regex.test(c.char)));
      const hasLatin = letters.some((c) => /\p{Script=Latin}/u.test(c.char));

      if (looksLikeDomain) {
        const odd = word.filter((c) => c.finding?.category === "Latino incomum");
        if (odd.length > 0) markDanger(odd, `"${reveal(match[0])}" usa uma letra latina incomum num endereço.`);
        if (hasLatin && letters.some((c) => c.finding?.category === "Outro alfabeto" && !CJK.test(c.char))) {
          markDanger(word, `"${reveal(match[0])}" mistura letras latinas com outro alfabeto.`);
        }
      }
      if (foreign.length === 0) continue;

      if (hasLatin) {
        markDanger(word, `"${reveal(match[0])}" mistura letras latinas com outro alfabeto.`);
      } else if (
        (looksLikeDomain || singleBlock) &&
        foreign.length === letters.length &&
        letters.every((c) => LOOKALIKES[c.char])
      ) {
        markDanger(word, `"${reveal(match[0])}" é feito só de letras que imitam o alfabeto latino.`);
      }
    }
    offset += Array.from(block).length;
  }

  const hasFindings = chars.some((c) => c.finding);
  const verdict = chars.some((c) => c.level === "danger") ? "danger" : hasFindings ? "warning" : "clean";
  if (verdict === "warning") {
    reasons.add("Há caracteres fora do padrão latino. Pode ser texto legítimo em outro idioma.");
  }

  const looksLike = chars
    .map((c) => (c.finding?.category === "Invisível / controle" ? "" : c.finding?.lookalike ?? c.char))
    .join("");

  return { chars, verdict, reasons: [...reasons], looksLike, decoded, invalidPunycode };
}

/** Forma real (xn--) de cada endereço presente no texto, como o navegador resolve. */
export function toAsciiDomains(input: string): { original: string; ascii: string }[] {
  const results = new Map<string, string>();
  for (const block of input.split(/\s+/u)) {
    if (!block.includes(".") || !/[^\x00-\x7f]/.test(block)) continue;
    const address = block.replace(/^[("'<\[]+|[)"'>\],;:!?.]+$/g, "");
    try {
      const url = /^[a-z][a-z0-9+.-]*:\/\//i.test(address)
        ? new URL(address)
        : new URL("http://" + address.replace(/^mailto:/i, ""));
      // esquemas não "especiais" não convertem o host, então reaproveita via http
      const host = new URL("http://" + decodeURIComponent(url.hostname)).hostname;
      if (host.includes("xn--")) results.set(address, host);
    } catch {
      // não é um endereço válido
    }
  }
  return [...results].map(([original, ascii]) => ({ original, ascii }));
}
