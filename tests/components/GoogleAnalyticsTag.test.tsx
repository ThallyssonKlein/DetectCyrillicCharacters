import { GoogleAnalytics } from "@next/third-parties/google";
import { render } from "@testing-library/react";
import { GoogleAnalyticsTag } from "#components/GoogleAnalyticsTag.tsx";
import { useConsentStatus } from "#hooks/useConsentStatus.ts";
import { setAnalyticsEnabled } from "#lib/analytics.ts";

jest.mock("@next/third-parties/google");
jest.mock("#hooks/useConsentStatus.ts");
jest.mock("#lib/analytics.ts");

const MEASUREMENT_ID = "G-TEST123";

describe("GoogleAnalyticsTag", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GA_ID;
  });

  it("should load Google Analytics after consent", () => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(useConsentStatus).mockReturnValue("accepted");
    jest.mocked(GoogleAnalytics).mockReturnValue(<></>);

    render(<GoogleAnalyticsTag />);

    expect(jest.mocked(GoogleAnalytics).mock.calls[0][0]).toEqual({ gaId: MEASUREMENT_ID });
    expect(setAnalyticsEnabled).toHaveBeenCalledWith(MEASUREMENT_ID, true);
  });

  it.each(["rejected", "undecided"] as const)("should not load Google Analytics while consent is %s", (status) => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(useConsentStatus).mockReturnValue(status);

    render(<GoogleAnalyticsTag />);

    expect(GoogleAnalytics).not.toHaveBeenCalled();
    expect(setAnalyticsEnabled).toHaveBeenCalledWith(MEASUREMENT_ID, false);
  });

  it("should not load Google Analytics without a measurement ID", () => {
    jest.mocked(useConsentStatus).mockReturnValue("accepted");

    render(<GoogleAnalyticsTag />);

    expect(GoogleAnalytics).not.toHaveBeenCalled();
    expect(setAnalyticsEnabled).not.toHaveBeenCalled();
  });
});
