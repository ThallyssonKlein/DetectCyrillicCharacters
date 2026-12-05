// Punycode decoder (RFC 3492). Takes the label WITHOUT the "xn--" prefix.
// Browsers can only encode (through URL), not decode.

// Parameter values fixed by RFC 3492, section 5.
const BASE = 36;
const THRESHOLD_MIN = 1;
const THRESHOLD_MAX = 26;
const SKEW = 38;
const DAMP = 700;
const DELTA_DIVISOR_AFTER_FIRST = 2;
const DELIMITER = "-";
const INITIAL_BIAS = 72;
const INITIAL_CODE_POINT = 128;
const MAX_CODE_POINT = 0x10ffff;
const DIGITS = "abcdefghijklmnopqrstuvwxyz0123456789";

interface IntegerReadRequest {
  label: string;
  position: number;
  start: number;
  bias: number;
}

interface BiasAdaptation {
  delta: number;
  length: number;
  isFirst: boolean;
}

export function decodePunycode(input: string): string {
  const outputCodePoints = readBasicCodePoints(input);
  const delimiter = input.lastIndexOf(DELIMITER);
  let position = delimiter > 0 ? delimiter + 1 : 0;
  let codePoint = INITIAL_CODE_POINT;
  let index = 0;
  let bias = INITIAL_BIAS;

  while (position < input.length) {
    const { total, nextPosition } = readInteger({ label: input, position, start: index, bias });
    const length = outputCodePoints.length + 1;
    bias = adaptBias({ delta: total - index, length, isFirst: index === 0 });
    codePoint += Math.floor(total / length);
    if (codePoint > MAX_CODE_POINT) throw createDecodeError(input, "code point out of range");

    index = total % length;
    outputCodePoints.splice(index, 0, codePoint);
    index += 1;
    position = nextPosition;
  }
  return String.fromCodePoint(...outputCodePoints);
}

function readBasicCodePoints(label: string): number[] {
  const delimiter = label.lastIndexOf(DELIMITER);
  const codePoints = [...label.slice(0, Math.max(delimiter, 0))].map((char) => char.codePointAt(0)!);
  if (codePoints.some((codePoint) => codePoint >= INITIAL_CODE_POINT)) {
    throw createDecodeError(label, "non-ASCII character before the delimiter");
  }
  return codePoints;
}

// Reads one variable-length integer and adds it to `start`.
function readInteger({ label, position, start, bias }: IntegerReadRequest): { total: number; nextPosition: number } {
  let total = start;
  let weight = 1;
  let cursor = position;
  for (let step = BASE; ; step += BASE) {
    if (cursor >= label.length) throw createDecodeError(label, "label ends in the middle of a number");
    const digit = DIGITS.indexOf(label[cursor++].toLowerCase());
    if (digit < 0) throw createDecodeError(label, "invalid digit");

    total += digit * weight;
    const threshold = Math.min(Math.max(step - bias, THRESHOLD_MIN), THRESHOLD_MAX);
    if (digit < threshold) return { total, nextPosition: cursor };

    weight *= BASE - threshold;
    if (!Number.isSafeInteger(total) || !Number.isSafeInteger(weight)) throw createDecodeError(label, "number overflow");
  }
}

function adaptBias({ delta, length, isFirst }: BiasAdaptation): number {
  let scaled = Math.floor(delta / (isFirst ? DAMP : DELTA_DIVISOR_AFTER_FIRST));
  scaled += Math.floor(scaled / length);
  let offset = 0;
  while (scaled > ((BASE - THRESHOLD_MIN) * THRESHOLD_MAX) >> 1) {
    scaled = Math.floor(scaled / (BASE - THRESHOLD_MIN));
    offset += BASE;
  }
  return offset + Math.floor(((BASE - THRESHOLD_MIN + 1) * scaled) / (scaled + SKEW));
}

function createDecodeError(label: string, reason: string): Error {
  return new Error(`[decodePunycode] ${reason} in label: ${label}`);
}
