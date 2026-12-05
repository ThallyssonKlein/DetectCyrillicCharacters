import { render, screen } from "@testing-library/react";
import { HighlightedText } from "#components/HighlightedText.tsx";
import type { AnalyzedCharacter } from "#lib/detect.ts";

const CYRILLIC_A = String.fromCodePoint(0x0430);
const ZERO_WIDTH_SPACE = String.fromCodePoint(0x200b);

function makeSuspect(overrides?: Partial<AnalyzedCharacter>): AnalyzedCharacter {
  return {
    char: CYRILLIC_A,
    finding: { char: CYRILLIC_A, codePointLabel: "U+0430", category: "cyrillic", lookalike: "a" },
    level: "danger",
    ...overrides,
  };
}

describe("HighlightedText", () => {
  it("should render nothing when no character is suspicious", () => {
    const { container } = render(<HighlightedText chars={[{ char: "a" }]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should highlight only the suspicious character, with its code and type", () => {
    render(<HighlightedText chars={[makeSuspect(), { char: "b" }]} />);

    const highlight = screen.getByTitle("U+0430 · Cyrillic");
    expect(highlight).toHaveTextContent(CYRILLIC_A);
    expect(highlight).toHaveClass("danger");
    expect(highlight.parentElement).toHaveTextContent(`${CYRILLIC_A}b`);
  });

  it("should show a marker in place of an invisible character", () => {
    const invisible = makeSuspect({
      char: ZERO_WIDTH_SPACE,
      finding: { char: ZERO_WIDTH_SPACE, codePointLabel: "U+200B", category: "invisibleOrControl" },
    });

    render(<HighlightedText chars={[invisible]} />);

    expect(screen.getByText("⟨U+200B⟩")).toBeInTheDocument();
  });
});
