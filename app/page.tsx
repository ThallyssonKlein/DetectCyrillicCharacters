"use client";

import { useState, type ChangeEvent } from "react";
import { AnalysisReport } from "#components/AnalysisReport.tsx";
import { ExampleButtons, type Example } from "#components/ExampleButtons.tsx";
import { useAnalysis } from "#hooks/useAnalysis.ts";
import { trackEvent } from "#lib/analytics.ts";

const TEXTAREA_ROWS = 4;

export default function Home() {
  const [input, setInput] = useState("");
  const analysis = useAnalysis(input);

  const handleInputChange = (event: ChangeEvent<HTMLTextAreaElement>) => setInput(event.target.value);
  const handlePaste = () => trackEvent({ name: "text_pasted" });
  const handleExampleSelect = ({ label, value }: Example) => {
    setInput(value);
    trackEvent({ name: "example_selected", params: { example: label } });
  };

  return (
    <main>
      <h1>Cyrillic Character Detector</h1>
      <p className="muted">
        Paste a domain, link, email or text. The analysis runs in your browser: your text is never sent.
      </p>

      <textarea
        value={input}
        onChange={handleInputChange}
        onPaste={handlePaste}
        placeholder="Paste here…"
        aria-label="Text to analyze"
        rows={TEXTAREA_ROWS}
        spellCheck={false}
        autoFocus
      />

      <ExampleButtons onSelect={handleExampleSelect} />

      {input.trim() && <AnalysisReport {...analysis} />}

      <footer className="muted">
        A clean result does not guarantee that a site is safe. This tool does not detect swaps between
        common characters (such as “rn” for “m” or “1” for “l”) or domains that merely look similar.
      </footer>
    </main>
  );
}
