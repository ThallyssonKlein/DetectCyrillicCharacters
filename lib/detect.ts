import { decodePunycode } from "./punycode.ts";

// Most common lookalikes. Not the full Unicode "confusables" table.
// Each entry pairs imitating characters with the Latin ones they imitate, position by position.
const LOOKALIKE_PAIRS: [string, string][] = [
  // Cyrillic
  ["аеорсухіјѕԁԛԝһӏԍѵѡүҽгпь", "aeopcyxijsdqwhlGvwyernb"],
  ["АВЕКМНОРСТХУЅІЈӀҮԌԚԜ", "ABEKMHOPCTXYSIJlYGQW"],
  // Greek
  ["οανρικυχ", "oavpikux"],
  ["ΑΒΕΖΗΙΚΜΝΟΡΤΥΧ", "ABEZHIKMNOPTYX"],
  // Armenian
  ["օսոհցզՏՕ", "ounhgqSO"],
  // Latin
  ["ɑɡıɩ", "agii"],
];

const LOOKALIKES: Record<string, string> = Object.fromEntries(
  LOOKALIKE_PAIRS.flatMap(([imitators, latinEquivalents]) =>
    Array.from(imitators, (char, position): [string, string] => [char, latinEquivalents[position]]),
  ),
);

const LISTED_SCRIPTS: [RegExp, Category][] = [
  [/\p{Script=Cyrillic}/u, "cyrillic"],
  [/\p{Script=Greek}/u, "greek"],
  [/\p{Script=Armenian}/u, "armenian"],
  [/\p{Script=Cherokee}/u, "cherokee"],
];

const PUNYCODE_PREFIX = "xn--";
const PUNYCODE_LABEL_PATTERN = /(?<![\p{L}\p{N}-])xn--[a-z0-9-]+/giu;
const DEFAULT_SCHEME = "http://";
const SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
const MAILTO_PATTERN = /^mailto:/i;
const SURROUNDING_PUNCTUATION_PATTERN = /^[("'<\[]+|[)"'>\],;:!?.]+$/g;

const FIRST_NON_ASCII_CODE_POINT = 128;
const NON_ASCII_PATTERN = /[^\x00-\x7f]/;
const CODE_POINT_LABEL_PREFIX = "U+";
const CODE_POINT_LABEL_DIGITS = 4;
const HEXADECIMAL_RADIX = 16;

const LETTER_PATTERN = /\p{L}/u;
const LATIN_PATTERN = /\p{Script=Latin}/u;
const LATIN_OR_SHARED_PATTERN = /[\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u;

const ZERO_WIDTH_JOINER = "\u200D";
const EMOJI_VARIATION_SELECTOR = "\uFE0F";
const PICTOGRAPHIC_PATTERN = /\p{Extended_Pictographic}/u;
// U+FE0F is the variation selector that asks for emoji presentation.
const EMOJI_BEFORE_JOINER_PATTERN = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F]/u;
const KEYCAP_BASE_PATTERN = /[0-9#*]/;
const COMBINING_KEYCAP = "\u20E3";

const STYLED_CHARACTER_RANGES: [number, number][] = [
  // Fullwidth digits, uppercase and lowercase letters
  [0xff10, 0xff19], [0xff21, 0xff3a], [0xff41, 0xff5a],
  // Fullwidth punctuation used in addresses: . / : @
  [0xff0e, 0xff0f], [0xff1a, 0xff1a], [0xff20, 0xff20],
  // Mathematical alphanumeric symbols
  [0x1d400, 0x1d7ff],
];
// Fraction slash and division slash
const FAKE_SLASH_CODE_POINTS = [0x2044, 0x2215];

const DOMAIN_PATTERN = /[\p{L}\p{N}]\.\p{L}{2,}/u;
const CJK_SCRIPT_CLASS = "\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}";
const ASCII_DOT = ".";
// URL parsing turns U+3002, U+FF0E and U+FF61 into dots, but U+3002 also ends CJK sentences,
// so it only counts between letters that are not CJK.
const HOST_DOT_PATTERN = new RegExp(
  `(?<=[\\p{L}\\p{N}])(?<![${CJK_SCRIPT_CLASS}])[\\u3002\\uFF0E\\uFF61](?=\\p{L}{2})(?![${CJK_SCRIPT_CLASS}])`,
  "gu",
);
const PERCENT_ESCAPE_PATTERN = /%[0-9a-f]{2}/i;

const WORD_PATTERN = /[\p{L}\p{M}\p{N}\p{Cf}]+/gu;

const CHARACTER_REASONS: Partial<Record<Category, string>> = {
  invisibleOrControl: "There are invisible characters or characters that reverse the text direction.",
  fullwidthOrStyled: "There are characters that imitate common letters or symbols.",
  fakeSlash: "There are characters that imitate common letters or symbols.",
};

const WARNING_REASON = "There are non-Latin characters. It may be legitimate text in another language.";
const INVALID_LABEL_REASON = "There are Punycode labels that cannot be decoded.";

const VERDICTS_BY_SEVERITY: Analysis["verdict"][] = ["clean", "warning", "danger"];

// Scripts that legitimately mix with Latin (e.g. "iPhone用").
const CJK_PATTERN = new RegExp(`[${CJK_SCRIPT_CLASS}]`, "u");

// U+2800 (blank Braille) draws nothing but is not default-ignorable.
const INVISIBLE_PATTERN = /[\p{Default_Ignorable_Code_Point}\u2800]/u;

export type Category =
  | "cyrillic"
  | "greek"
  | "armenian"
  | "cherokee"
  | "otherScript"
  | "unusualLatin"
  | "fullwidthOrStyled"
  | "fakeSlash"
  | "invisibleOrControl";

export type Level = "danger" | "warning";

export interface Finding {
  char: string;
  codePointLabel: string;
  category: Category;
  lookalike?: string; // common character it imitates
}

export interface AnalyzedCharacter {
  char: string;
  finding?: Finding;
  level?: Level;
}

export interface DomainConversion {
  original: string;
  ascii?: string; // absent when the address cannot be converted
}

export interface FindingCount extends Finding {
  count: number;
}

export interface Analysis {
  chars: AnalyzedCharacter[]; // analyzed text (xn-- labels already decoded)
  verdict: "clean" | Level;
  reasons: string[];
  lookalikeText: string;
  decodedLabels: { from: string; to: string }[];
  invalidLabels: string[];
}

interface DecodingAttempt {
  from: string;
  to?: string; // absent when the label is not valid Punycode
}

interface Block {
  text: string;
  start: number; // position in code points
}

interface Word extends Block {
  chars: AnalyzedCharacter[];
  isInDomain: boolean;
}

interface Danger {
  positions: number[];
  reason: string;
}

export function analyze(input: string): Analysis {
  const resolvedAnalyses = toAsciiDomains(input).flatMap(({ ascii }) => (ascii ? [analyzeText(ascii)] : []));
  return mergeResolvedAnalyses(analyzeText(input), resolvedAnalyses);
}

function analyzeText(input: string): Analysis {
  const { text, decodedLabels, invalidLabels } = decodeLabels(input);
  const classified = classifyText(text);
  const dangers = [...findDeceptiveCharacters(classified), ...findDeceptiveWords(text, classified)];
  const chars = applyDangers(classified, dangers);
  const verdict = resolveVerdict(chars);
  const reasons = listReasons(dangers, verdict);

  return { chars, verdict, reasons, lookalikeText: toLookalikeText(chars), decodedLabels, invalidLabels };
}

export function countFindings(chars: AnalyzedCharacter[]): FindingCount[] {
  const findings = chars.flatMap((character) => (character.finding ? [character.finding] : []));
  // A single pass: pasted CJK text has thousands of distinct codes.
  const rows = findings.reduce((byCode, finding) => {
    const count = (byCode.get(finding.codePointLabel)?.count ?? 0) + 1;
    return byCode.set(finding.codePointLabel, { ...finding, count });
  }, new Map<string, FindingCount>());

  return [...rows.values()];
}

/** Real (xn--) form of each address in the text, as the browser resolves it. */
export function toAsciiDomains(input: string): DomainConversion[] {
  const conversions = extractAddresses(input).flatMap(convertAddress);
  return [...new Map(conversions.map((conversion) => [conversion.original, conversion])).values()];
}

/** Replaces invisible characters with a readable marker. */
export function revealInvisibles(text: string): string {
  return Array.from(text, (char) => (isInvisible(char) ? `⟨${formatCodePoint(char)}⟩` : char)).join("");
}

export function isInvisible(char: string): boolean {
  return INVISIBLE_PATTERN.test(char);
}

export function formatCodePoint(char: string): string {
  const hexadecimal = char.codePointAt(0)!.toString(HEXADECIMAL_RADIX).toUpperCase();
  return CODE_POINT_LABEL_PREFIX + hexadecimal.padStart(CODE_POINT_LABEL_DIGITS, "0");
}

// A browser resolves an address before the user sees it, so the host it resolves to is analyzed as well.
function mergeResolvedAnalyses(textAnalysis: Analysis, resolvedAnalyses: Analysis[]): Analysis {
  const analyses = [textAnalysis, ...resolvedAnalyses];
  const invalidLabels = unique(analyses.flatMap((analysis) => analysis.invalidLabels));
  const hasInvalidLabel = invalidLabels.length > 0;
  const verdicts = analyses.map((analysis) => analysis.verdict);
  const reasons = unique(analyses.flatMap((analysis) => analysis.reasons));
  const decodedLabels = analyses.flatMap((analysis) => analysis.decodedLabels);

  return {
    ...textAnalysis,
    verdict: mostSevere(hasInvalidLabel ? [...verdicts, "warning"] : verdicts),
    reasons: hasInvalidLabel ? [...reasons, INVALID_LABEL_REASON] : reasons,
    decodedLabels: [...new Map(decodedLabels.map((label) => [label.from, label])).values()],
    invalidLabels,
  };
}

function unique<Item>(items: Item[]): Item[] {
  return [...new Set(items)];
}

function mostSevere(verdicts: Analysis["verdict"][]): Analysis["verdict"] {
  return verdicts.reduce((worst, next) =>
    VERDICTS_BY_SEVERITY.indexOf(next) > VERDICTS_BY_SEVERITY.indexOf(worst) ? next : worst,
  );
}

function decodeLabels(input: string) {
  const attempts = Array.from(input.matchAll(PUNYCODE_LABEL_PATTERN), ([label]) => attemptDecoding(label));
  const decodedByLabel = new Map(attempts.map(({ from, to }) => [from, to]));
  const text = input.replace(PUNYCODE_LABEL_PATTERN, (label) => decodedByLabel.get(label) ?? label);
  const decodedLabels = attempts.flatMap(({ from, to }) => (to === undefined ? [] : [{ from, to }]));
  const invalidLabels = attempts.flatMap(({ from, to }) => (to === undefined ? [from] : []));

  return { text, decodedLabels, invalidLabels };
}

function attemptDecoding(label: string): DecodingAttempt {
  try {
    return { from: label, to: decodePunycode(label.slice(PUNYCODE_PREFIX.length)) };
  } catch {
    // Reported to the user as an invalid label.
    return { from: label };
  }
}

function classifyText(text: string): AnalyzedCharacter[] {
  const textCharacters = Array.from(text);
  return textCharacters.map((char, position) => {
    const finding = isEmojiSequenceCharacter(textCharacters, position) ? undefined : classifyCharacter(char);
    return finding ? { char, finding, level: "warning" } : { char };
  });
}

function isEmojiSequenceCharacter(textCharacters: string[], position: number): boolean {
  return isEmojiJoiner(textCharacters, position) || isEmojiVariationSelector(textCharacters, position);
}

// The emoji presentation selector is legitimate after an emoji and inside keycaps such as 1\uFE0F\u20E3.
function isEmojiVariationSelector(textCharacters: string[], position: number): boolean {
  if (textCharacters[position] !== EMOJI_VARIATION_SELECTOR) return false;
  const previous = textCharacters[position - 1] ?? "";
  if (PICTOGRAPHIC_PATTERN.test(previous)) return true;

  return KEYCAP_BASE_PATTERN.test(previous) && textCharacters[position + 1] === COMBINING_KEYCAP;
}

// ZWJ is legitimate inside composed emojis.
function isEmojiJoiner(textCharacters: string[], position: number): boolean {
  if (textCharacters[position] !== ZERO_WIDTH_JOINER) return false;
  return EMOJI_BEFORE_JOINER_PATTERN.test(textCharacters[position - 1] ?? "")
    && PICTOGRAPHIC_PATTERN.test(textCharacters[position + 1] ?? "");
}

function classifyCharacter(char: string): Finding | undefined {
  const codePoint = char.codePointAt(0)!;
  if (codePoint < FIRST_NON_ASCII_CODE_POINT) return;
  const createFinding = (category: Category, lookalike?: string): Finding =>
    ({ char, codePointLabel: formatCodePoint(char), category, lookalike });

  if (isInvisible(char)) return createFinding("invisibleOrControl");
  if (isStyledCharacter(codePoint)) return createFinding("fullwidthOrStyled", char.normalize("NFKC"));
  if (isFakeSlash(codePoint)) return createFinding("fakeSlash", "/");

  const matchedScript = LISTED_SCRIPTS.find(([regex]) => regex.test(char));
  if (matchedScript) return createFinding(matchedScript[1], LOOKALIKES[char]);
  // Common accents (ã, é, ç...) never match here: only the listed lookalikes.
  if (LOOKALIKES[char]) return createFinding("unusualLatin", LOOKALIKES[char]);
  // Any other non-Latin letter must never be reported as "clean".
  if (isNonLatinLetter(char)) return createFinding("otherScript");
}

function isStyledCharacter(codePoint: number): boolean {
  return isInRanges(codePoint, STYLED_CHARACTER_RANGES);
}

function isInRanges(codePoint: number, ranges: [number, number][]): boolean {
  return ranges.some(([start, end]) => codePoint >= start && codePoint <= end);
}

function isFakeSlash(codePoint: number): boolean {
  return FAKE_SLASH_CODE_POINTS.includes(codePoint);
}

function isNonLatinLetter(char: string): boolean {
  return LETTER_PATTERN.test(char) && !LATIN_OR_SHARED_PATTERN.test(char);
}

function findDeceptiveCharacters(chars: AnalyzedCharacter[]): Danger[] {
  return chars.flatMap((character, position) => {
    const reason = character.finding && CHARACTER_REASONS[character.finding.category];
    return reason ? [{ positions: [position], reason }] : [];
  });
}

function findDeceptiveWords(text: string, chars: AnalyzedCharacter[]): Danger[] {
  const isSingleBlock = !/\s/u.test(text.trim());
  return splitWords(text, chars).flatMap((word) => findWordDangers(word, isSingleBlock));
}

// Words (domain labels etc.) live inside whitespace-separated blocks.
function splitWords(text: string, chars: AnalyzedCharacter[]): Word[] {
  return splitBlocks(text).flatMap((block) => wordsInBlock(block, chars));
}

function splitBlocks(text: string): Block[] {
  return text.split(/(\s+)/u).reduce<Block[]>((blocks, blockText) => {
    const previous = blocks.at(-1);
    const start = previous ? previous.start + Array.from(previous.text).length : 0;
    blocks.push({ text: blockText, start });
    return blocks;
  }, []);
}

function wordsInBlock(block: Block, chars: AnalyzedCharacter[]): Word[] {
  const isInDomain = DOMAIN_PATTERN.test(withAsciiDots(block.text));
  return Array.from(block.text.matchAll(WORD_PATTERN), (match) => {
    const start = block.start + Array.from(block.text.slice(0, match.index)).length;
    const end = start + Array.from(match[0]).length;
    return { text: match[0], start, chars: chars.slice(start, end), isInDomain };
  });
}

function findWordDangers(word: Word, isSingleBlock: boolean): Danger[] {
  return [
    ...findUnusualLatinInDomain(word),
    ...findOtherScriptInDomain(word),
    ...findListedScriptTrick(word, isSingleBlock),
  ];
}

function findUnusualLatinInDomain(word: Word): Danger[] {
  if (!word.isInDomain) return [];
  const positions = positionsWhere(word, (character) => character.finding?.category === "unusualLatin");
  if (positions.length === 0) return [];

  return [{ positions, reason: `"${revealInvisibles(word.text)}" uses an unusual Latin letter in an address.` }];
}

function findOtherScriptInDomain(word: Word): Danger[] {
  if (!word.isInDomain || !hasLatinLetter(word)) return [];
  const hasOtherScript = lettersOf(word).some(
    (character) => character.finding?.category === "otherScript" && !CJK_PATTERN.test(character.char),
  );

  return hasOtherScript ? [mixedScriptsDanger(word)] : [];
}

function findListedScriptTrick(word: Word, isSingleBlock: boolean): Danger[] {
  const letters = lettersOf(word);
  if (!letters.some(isListedScriptLetter)) return [];
  if (hasLatinLetter(word)) return [mixedScriptsDanger(word)];
  if (!word.isInDomain && !isSingleBlock) return [];

  const isWholeWordFake = letters.every((letter) => isListedScriptLetter(letter) && LOOKALIKES[letter.char]);
  return isWholeWordFake ? [wholeScriptDanger(word)] : [];
}

function isListedScriptLetter({ char }: AnalyzedCharacter): boolean {
  return LISTED_SCRIPTS.some(([regex]) => regex.test(char));
}

function lettersOf(word: Word): AnalyzedCharacter[] {
  return word.chars.filter((character) => LETTER_PATTERN.test(character.char) && !isInvisible(character.char));
}

function hasLatinLetter(word: Word): boolean {
  return lettersOf(word).some((character) => LATIN_PATTERN.test(character.char));
}

function positionsWhere(word: Word, isAffected: (character: AnalyzedCharacter) => boolean): number[] {
  return word.chars.flatMap((character, offset) => (isAffected(character) ? [word.start + offset] : []));
}

function mixedScriptsDanger(word: Word): Danger {
  return {
    positions: positionsWhere(word, () => true),
    reason: `"${revealInvisibles(word.text)}" mixes Latin letters with another alphabet.`,
  };
}

function wholeScriptDanger(word: Word): Danger {
  return {
    positions: positionsWhere(word, () => true),
    reason: `"${revealInvisibles(word.text)}" is made entirely of letters that imitate the Latin alphabet.`,
  };
}

// Only characters with a finding can be dangerous, even inside a dangerous word.
function applyDangers(chars: AnalyzedCharacter[], dangers: Danger[]): AnalyzedCharacter[] {
  const dangerousPositions = new Set(dangers.flatMap((danger) => danger.positions));
  return chars.map((character, position) =>
    character.finding && dangerousPositions.has(position) ? { ...character, level: "danger" } : character,
  );
}

function resolveVerdict(chars: AnalyzedCharacter[]): Analysis["verdict"] {
  if (chars.some((character) => character.level === "danger")) return "danger";
  if (chars.some((character) => character.finding)) return "warning";
  return "clean";
}

function listReasons(dangers: Danger[], verdict: Analysis["verdict"]): string[] {
  const reasons = new Set(dangers.map((danger) => danger.reason));
  return verdict === "warning" ? [...reasons, WARNING_REASON] : [...reasons];
}

function toLookalikeText(chars: AnalyzedCharacter[]): string {
  return chars
    .map((character) => (character.finding?.category === "invisibleOrControl" ? "" : character.finding?.lookalike ?? character.char))
    .join("");
}

function extractAddresses(input: string): string[] {
  const blocks = input.split(/\s+/u).filter(isAddressCandidate);
  return blocks.map((block) => block.replace(SURROUNDING_PUNCTUATION_PATTERN, ""));
}

function isAddressCandidate(block: string): boolean {
  if (!withAsciiDots(block).includes(ASCII_DOT)) return false;

  return NON_ASCII_PATTERN.test(block) || PERCENT_ESCAPE_PATTERN.test(block);
}

function withAsciiDots(text: string): string {
  return text.replace(HOST_DOT_PATTERN, ASCII_DOT);
}

function convertAddress(address: string): DomainConversion[] {
  try {
    const host = toAsciiHost(address);
    return host.includes(PUNYCODE_PREFIX) ? [{ original: address, ascii: host }] : [];
  } catch {
    // Shown to the user as unconvertible. Other words containing a dot are not addresses.
    return isUnconvertibleAddress(address) ? [{ original: address }] : [];
  }
}

function isUnconvertibleAddress(address: string): boolean {
  return NON_ASCII_PATTERN.test(address) && DOMAIN_PATTERN.test(withAsciiDots(address));
}

function toAsciiHost(address: string): string {
  const url = SCHEME_PATTERN.test(address)
    ? new URL(address)
    : new URL(DEFAULT_SCHEME + address.replace(MAILTO_PATTERN, ""));
  // Non-"special" schemes do not convert the host, so parse it again as http.
  return new URL(DEFAULT_SCHEME + decodeURIComponent(url.hostname)).hostname;
}
