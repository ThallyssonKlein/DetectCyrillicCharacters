import { render, screen } from "@testing-library/react";
import { CharacterTable } from "#components/CharacterTable.tsx";
import type { FindingCount } from "#lib/detect.ts";

const CYRILLIC_A = String.fromCodePoint(0x0430);
const ZERO_WIDTH_SPACE = String.fromCodePoint(0x200b);

function makeRow(overrides?: Partial<FindingCount>): FindingCount {
  return { char: CYRILLIC_A, codePointLabel: "U+0430", category: "cyrillic", lookalike: "a", count: 1, ...overrides };
}

describe("CharacterTable", () => {
  it("should render nothing when there are no rows", () => {
    const { container } = render(<CharacterTable rows={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should describe each character in its own row", () => {
    render(<CharacterTable rows={[makeRow({ count: 3 })]} />);

    expect(screen.getByRole("row", { name: `${CYRILLIC_A} U+0430 Cirílico a 3` })).toBeInTheDocument();
  });

  it("should mark an invisible character and show a placeholder when it imitates nothing", () => {
    const row = makeRow({
      char: ZERO_WIDTH_SPACE,
      codePointLabel: "U+200B",
      category: "invisibleOrControl",
      lookalike: undefined,
    });

    render(<CharacterTable rows={[row]} />);

    expect(screen.getByRole("row", { name: "⟨U+200B⟩ U+200B Invisível / controle — 1" })).toBeInTheDocument();
  });
});
