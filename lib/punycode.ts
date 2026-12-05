// Decodificador Punycode (RFC 3492). Recebe o rótulo SEM o prefixo "xn--".
// O navegador só sabe codificar (via URL), não decodificar.
export function decodePunycode(input: string): string {
  const base = 36, tMin = 1, tMax = 26, skew = 38, damp = 700;
  let n = 128, i = 0, bias = 72;

  const delimiter = input.lastIndexOf("-");
  const output = [...input.slice(0, Math.max(delimiter, 0))].map((c) => c.codePointAt(0)!);
  if (output.some((c) => c >= 128)) throw new Error("punycode inválido");

  let pos = delimiter > 0 ? delimiter + 1 : 0;
  while (pos < input.length) {
    const oldI = i;
    let w = 1;
    for (let k = base; ; k += base) {
      if (pos >= input.length) throw new Error("punycode inválido");
      const digit = "abcdefghijklmnopqrstuvwxyz0123456789".indexOf(input[pos++].toLowerCase());
      if (digit < 0) throw new Error("punycode inválido");
      i += digit * w;
      const t = k <= bias ? tMin : k >= bias + tMax ? tMax : k - bias;
      if (digit < t) break;
      w *= base - t;
      if (!Number.isSafeInteger(i) || !Number.isSafeInteger(w)) throw new Error("punycode inválido");
    }

    const length = output.length + 1;
    let delta = Math.floor((i - oldI) / (oldI === 0 ? damp : 2));
    delta += Math.floor(delta / length);
    let k = 0;
    while (delta > ((base - tMin) * tMax) >> 1) {
      delta = Math.floor(delta / (base - tMin));
      k += base;
    }
    bias = k + Math.floor(((base - tMin + 1) * delta) / (delta + skew));

    n += Math.floor(i / length);
    i %= length;
    if (n > 0x10ffff) throw new Error("punycode inválido");
    output.splice(i++, 0, n);
  }
  return String.fromCodePoint(...output);
}
