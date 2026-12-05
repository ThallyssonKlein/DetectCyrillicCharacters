"use client";

import { useState, type ChangeEvent } from "react";
import { AnalysisReport } from "#components/AnalysisReport.tsx";
import { ExampleButtons } from "#components/ExampleButtons.tsx";
import { useAnalysis } from "#hooks/useAnalysis.ts";

const TEXTAREA_ROWS = 4;

export default function Home() {
  const [input, setInput] = useState("");
  const analysis = useAnalysis(input);

  const handleInputChange = (event: ChangeEvent<HTMLTextAreaElement>) => setInput(event.target.value);

  return (
    <main>
      <h1>Detector de caracteres cirílicos</h1>
      <p className="muted">
        Cole um domínio, link, e-mail ou texto. A análise roda no seu navegador: nada é enviado.
      </p>

      <textarea
        value={input}
        onChange={handleInputChange}
        placeholder="Cole aqui…"
        aria-label="Texto para analisar"
        rows={TEXTAREA_ROWS}
        spellCheck={false}
        autoFocus
      />

      <ExampleButtons onSelect={setInput} />

      {input.trim() && <AnalysisReport {...analysis} />}

      <footer className="muted">
        Um resultado limpo não garante que o site é seguro. Esta ferramenta não detecta trocas entre
        caracteres comuns (como “rn” no lugar de “m” ou “1” no lugar de “l”) nem domínios apenas
        parecidos.
      </footer>
    </main>
  );
}
