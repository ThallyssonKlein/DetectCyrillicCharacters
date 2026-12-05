import { sendGAEvent } from "@next/third-parties/google";
import { setAnalyticsEnabled, trackEvent } from "#lib/analytics.ts";
import { readConsent } from "#lib/consent.ts";

jest.mock("@next/third-parties/google");
jest.mock("#lib/consent.ts");

const MEASUREMENT_ID = "G-TEST123";

describe("analytics", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GA_ID;
  });

  it("should send the event after consent", () => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(readConsent).mockReturnValue("accepted");

    trackEvent({ name: "text_pasted" });

    expect(sendGAEvent).toHaveBeenCalledWith("event", "text_pasted", {});
  });

  it.each(["rejected", "undecided"] as const)("should send nothing while consent is %s", (choice) => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(readConsent).mockReturnValue(choice);

    trackEvent({ name: "text_pasted" });

    expect(sendGAEvent).not.toHaveBeenCalled();
  });

  it("should send nothing without a measurement ID", () => {
    jest.mocked(readConsent).mockReturnValue("accepted");

    trackEvent({ name: "text_pasted" });

    expect(sendGAEvent).not.toHaveBeenCalled();
  });

  it("should remove only the analytics cookies when disabled", () => {
    document.cookie = "_ga=1; path=/";
    document.cookie = "theme=dark; path=/";

    setAnalyticsEnabled(MEASUREMENT_ID, false);

    expect(document.cookie).toBe("theme=dark");
    expect(window).toHaveProperty([`ga-disable-${MEASUREMENT_ID}`], true);
  });

  it("should lift the opt-out when enabled", () => {
    setAnalyticsEnabled(MEASUREMENT_ID, true);

    expect(window).toHaveProperty([`ga-disable-${MEASUREMENT_ID}`], false);
  });
});
