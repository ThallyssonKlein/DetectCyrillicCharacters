import { renderHook } from "@testing-library/react";
import { useAnalysis } from "#hooks/useAnalysis.ts";
import { analyze, countFindings, toAsciiDomains, type Analysis } from "#lib/detect.ts";

jest.mock("#lib/detect.ts");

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

describe("useAnalysis", () => {
  it("should return the analysis, addresses and counts of the input", () => {
    const textAnalysis = makeTextAnalysis();
    const domains = [{ original: "example" }];
    jest.mocked(analyze).mockReturnValue(textAnalysis);
    jest.mocked(toAsciiDomains).mockReturnValue(domains);
    jest.mocked(countFindings).mockReturnValue([]);

    const { result } = renderHook(() => useAnalysis("typed text"));

    expect(result.current).toEqual({ textAnalysis, domains, findingCounts: [] });
    expect(analyze).toHaveBeenCalledWith("typed text");
    expect(toAsciiDomains).toHaveBeenCalledWith("typed text");
    expect(countFindings).toHaveBeenCalledWith(textAnalysis.chars);
  });

  it("should analyze again only when the input changes", () => {
    jest.mocked(analyze).mockReturnValue(makeTextAnalysis());
    jest.mocked(toAsciiDomains).mockReturnValue([]);
    jest.mocked(countFindings).mockReturnValue([]);
    const { rerender } = renderHook((input: string) => useAnalysis(input), { initialProps: "first" });

    rerender("first");
    expect(analyze).toHaveBeenCalledTimes(1);

    rerender("second");
    expect(analyze).toHaveBeenCalledTimes(2);
    expect(analyze).toHaveBeenLastCalledWith("second");
  });
});
