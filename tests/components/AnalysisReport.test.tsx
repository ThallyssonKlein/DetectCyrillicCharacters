import { render, screen } from "@testing-library/react";
import { AnalysisReport } from "#components/AnalysisReport.tsx";
import type { InputAnalysis } from "#hooks/useAnalysis.ts";
import type { Analysis, Finding } from "#lib/detect.ts";

const CYRILLIC_A = String.fromCodePoint(0x0430);

function makeTextAnalysis(overrides?: Partial<Analysis>): Analysis {
  return {
    chars: [{ char: "a" }],
    verdict: "clean",
    reasons: [],
    lookalikeText: "a",
    decodedLabels: [],
    invalidLabels: [],
    ...overrides,
  };
}

function makeInputAnalysis(overrides?: Partial<InputAnalysis>): InputAnalysis {
  return { textAnalysis: makeTextAnalysis(), domains: [], findingCounts: [], ...overrides };
}

describe("AnalysisReport", () => {
  it("should show only the verdict for a clean text", () => {
    render(<AnalysisReport {...makeInputAnalysis()} />);

    expect(screen.getByText("✅ Nenhum caractere suspeito encontrado")).toBeInTheDocument();
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("should show every section for a suspicious text", () => {
    const finding: Finding = { char: CYRILLIC_A, codePointLabel: "U+0430", category: "cyrillic", lookalike: "a" };
    const textAnalysis = makeTextAnalysis({
      chars: [{ char: CYRILLIC_A, finding, level: "danger" }],
      verdict: "danger",
    });
    const analysis = makeInputAnalysis({
      textAnalysis,
      domains: [{ original: `${CYRILLIC_A}.com`, ascii: "xn--80a.com" }],
      findingCounts: [{ ...finding, count: 1 }],
    });

    render(<AnalysisReport {...analysis} />);

    const headings = screen.getAllByRole("heading").map((heading) => heading.textContent);
    expect(headings).toEqual(["Onde estão", "O que aparenta ser", "Endereço real (Punycode)", "Detalhes"]);
  });
});
