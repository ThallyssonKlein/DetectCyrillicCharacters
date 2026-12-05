import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "#app/page.tsx";
import { useAnalysis, type InputAnalysis } from "#hooks/useAnalysis.ts";

jest.mock("#hooks/useAnalysis.ts");

const CLEAN_MESSAGE = "✅ Nenhum caractere suspeito encontrado";
const CYRILLIC_A = String.fromCodePoint(0x0430);

function makeInputAnalysis(overrides?: Partial<InputAnalysis>): InputAnalysis {
  const textAnalysis = {
    chars: [],
    verdict: "clean" as const,
    reasons: [],
    lookalikeText: "",
    decodedLabels: [],
    invalidLabels: [],
  };
  return { textAnalysis, domains: [], findingCounts: [], ...overrides };
}

describe("Home", () => {
  it("should show no report before anything is typed", () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());

    render(<Home />);

    expect(screen.queryByText(CLEAN_MESSAGE)).not.toBeInTheDocument();
  });

  it("should analyze the typed text and show the report", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.type(screen.getByRole("textbox", { name: "Texto para analisar" }), "abc");

    expect(useAnalysis).toHaveBeenLastCalledWith("abc");
    expect(screen.getByText(CLEAN_MESSAGE)).toBeInTheDocument();
  });

  it("should show no report for a blank text", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.type(screen.getByRole("textbox", { name: "Texto para analisar" }), "   ");

    expect(screen.queryByText(CLEAN_MESSAGE)).not.toBeInTheDocument();
  });

  it("should fill the text box with the chosen example", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Um “a” falso" }));

    expect(screen.getByRole("textbox", { name: "Texto para analisar" })).toHaveValue(`https://${CYRILLIC_A}pple.com`);
  });
});
