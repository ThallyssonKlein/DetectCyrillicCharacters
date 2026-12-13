import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "#app/page.tsx";
import { useAnalysis, type InputAnalysis } from "#hooks/useAnalysis.ts";
import { trackEvent } from "#lib/analytics.ts";

jest.mock("#hooks/useAnalysis.ts");
jest.mock("#lib/analytics.ts");

const CLEAN_MESSAGE = "✅ No suspicious characters found";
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
  it("should explain the problem below the tool even before anything is typed", () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());

    render(<Home />);

    expect(screen.getByRole("heading", { level: 2, name: "What is a homograph attack?" })).toBeInTheDocument();
  });

  it("should show no report before anything is typed", () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());

    render(<Home />);

    expect(screen.queryByText(CLEAN_MESSAGE)).not.toBeInTheDocument();
  });

  it("should analyze the typed text and show the report", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.type(screen.getByRole("textbox", { name: "Text to analyze" }), "abc");

    expect(useAnalysis).toHaveBeenLastCalledWith("abc");
    expect(screen.getByText(CLEAN_MESSAGE)).toBeInTheDocument();
  });

  it("should show no report for a blank text", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.type(screen.getByRole("textbox", { name: "Text to analyze" }), "   ");

    expect(screen.queryByText(CLEAN_MESSAGE)).not.toBeInTheDocument();
  });

  it("should fill the text box with the chosen example", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: "A fake “a”" }));

    expect(screen.getByRole("textbox", { name: "Text to analyze" })).toHaveValue(`https://${CYRILLIC_A}pple.com`);
  });

  it("should track a paste without any of the pasted text", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("textbox", { name: "Text to analyze" }));
    await user.paste("secret.com");

    expect(jest.mocked(trackEvent).mock.calls).toEqual([[{ name: "text_pasted" }]]);
  });

  it("should track which example was chosen", async () => {
    jest.mocked(useAnalysis).mockReturnValue(makeInputAnalysis());
    const user = userEvent.setup();
    render(<Home />);

    await user.click(screen.getByRole("button", { name: "Normal" }));

    expect(trackEvent).toHaveBeenCalledWith({ name: "example_selected", params: { example: "Normal" } });
  });
});
