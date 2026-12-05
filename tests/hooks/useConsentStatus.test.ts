import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server.node";
import { useConsentStatus } from "#hooks/useConsentStatus.ts";
import { readConsent, subscribeToConsent } from "#lib/consent.ts";

jest.mock("#lib/consent.ts");

describe("useConsentStatus", () => {
  it("should follow the choice when it changes", () => {
    let notify = () => {};
    jest.mocked(subscribeToConsent).mockImplementation((listener) => {
      notify = listener;
      return () => {};
    });
    jest.mocked(readConsent).mockReturnValue("undecided");
    const { result } = renderHook(() => useConsentStatus());

    jest.mocked(readConsent).mockReturnValue("accepted");
    act(() => notify());

    expect(result.current).toBe("accepted");
  });

  it("should be loading on the server, where the choice is unknown", () => {
    const Probe = () => createElement("p", null, useConsentStatus());

    expect(renderToString(createElement(Probe))).toBe("<p>loading</p>");
  });
});
