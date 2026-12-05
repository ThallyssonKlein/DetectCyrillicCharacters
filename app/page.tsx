"use client";

import { useMemo, useState } from "react";
import { analyze, reveal, toAsciiDomains, type Finding } from "../lib/detect.ts";

// Escapes de propósito: assim fica visível no código o que cada exemplo contém.
const EXAMPLES = [
  { label: "Um “a” falso", value: "https://аpple.com" },
  { label: "Tudo cirílico", value: "аррӏе.com" },
  { label: "Punycode", value: "xn--80ak6aa92e.com" },
  { label: "Caractere invisível", value: "pay​pal.com" },
  { label: "Normal", value: "https://google.com" },
];

const VERDICTS = {
  danger: "🚨 Suspeito: não confie neste endereço ou texto",
  warning: "⚠️ Atenção: contém caracteres de outro alfabeto",
  clean: "✅ Nenhum caractere suspeito encontrado",
};

export default function Home() {
  const [input, setInput] = useState("");
  const result = useMemo(() => analyze(input), [input]);
  const domains = useMemo(() => toAsciiDomains(input), [input]);

  const table = useMemo(() => {
    const rows = new Map<string, Finding & { count: number }>();
    for (const { finding } of result.chars) {
      if (!finding) continue;
      const row = rows.get(finding.code) ?? { ...finding, count: 0 };
      row.count++;
      rows.set(finding.code, row);
    }
    return [...rows.values()];
  }, [result]);

  return (
    <main>
      <h1>Detector de caracteres cirílicos</h1>
      <p className="muted">
        Cole um domínio, link, e-mail ou texto. A análise roda no seu navegador: nada é enviado.
      </p>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Cole aqui…"
        aria-label="Texto para analisar"
        rows={4}
        spellCheck={false}
        autoFocus
      />

      <div className="examples">
        <span className="muted">Exemplos:</span>
        {EXAMPLES.map((example) => (
          <button key={example.label} type="button" onClick={() => setInput(example.value)}>
            {example.label}
          </button>
        ))}
      </div>

      {input.trim() && (
        <section aria-live="polite">
          <div className={`verdict ${result.verdict}`}>
            <strong>{VERDICTS[result.verdict]}</strong>
            {result.reasons.map((reason) => (
              <p key={reason}>{reason}</p>
            ))}
          </div>

          {result.decoded.map((item, i) => (
            <p key={i}>
              <code>{item.from}</code> é exibido como <code>{reveal(item.to)}</code>
            </p>
          ))}
          {result.invalidPunycode.length > 0 && (
            <p>Punycode inválido: <code>{result.invalidPunycode.join(", ")}</code></p>
          )}

          {table.length > 0 && (
            <>
              <h2>Onde estão</h2>
              <div className="box" dir="ltr">
                {result.chars.map(({ char, finding, level }, i) =>
                  finding ? (
                    <mark key={i} className={level} title={`${finding.code} · ${finding.category}`}>
                      {reveal(char)}
                    </mark>
                  ) : (
                    char
                  ),
                )}
              </div>

              {result.looksLike !== result.chars.map((c) => c.char).join("") && (
                <>
                  <h2>O que aparenta ser</h2>
                  <div className="box" dir="ltr">{result.looksLike}</div>
                </>
              )}
            </>
          )}

          {domains.length > 0 && (
            <>
              <h2>Endereço real (Punycode)</h2>
              <ul>
                {domains.map((domain) => (
                  <li key={domain.original}>
                    <code>{reveal(domain.original)}</code> → <code>{domain.ascii}</code>
                  </li>
                ))}
              </ul>
            </>
          )}

          {table.length > 0 && (
            <>
              <h2>Detalhes</h2>
              <div className="scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Caractere</th>
                      <th>Código</th>
                      <th>Tipo</th>
                      <th>Imita</th>
                      <th>Vezes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((row) => (
                      <tr key={row.code}>
                        <td>{reveal(row.char)}</td>
                        <td><code>{row.code}</code></td>
                        <td>{row.category}</td>
                        <td>{row.lookalike ?? "—"}</td>
                        <td>{row.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      <footer className="muted">
        Um resultado limpo não garante que o site é seguro. Esta ferramenta não detecta trocas entre
        caracteres comuns (como “rn” no lugar de “m” ou “1” no lugar de “l”) nem domínios apenas
        parecidos.
      </footer>
    </main>
  );
}
