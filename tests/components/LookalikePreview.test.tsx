import { render, screen } from "@testing-library/react";
import { LookalikePreview } from "#components/LookalikePreview.tsx";

const CYRILLIC_A = String.fromCodePoint(0x0430);

describe("LookalikePreview", () => {
  it("should render nothing when the text looks like itself", () => {
    const { container } = render(<LookalikePreview chars={[{ char: "a" }]} lookalikeText="a" />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should show what the text appears to be", () => {
    render(<LookalikePreview chars={[{ char: CYRILLIC_A }, { char: "b" }]} lookalikeText="ab" />);

    expect(screen.getByRole("heading", { name: "O que aparenta ser" })).toBeInTheDocument();
    expect(screen.getByText("ab")).toBeInTheDocument();
  });
});
