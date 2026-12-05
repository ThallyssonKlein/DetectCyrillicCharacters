import { readConsent, saveConsent, subscribeToConsent } from "#lib/consent.ts";

describe("consent", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    saveConsent("rejected");
    window.localStorage.clear();
  });

  it("should be undecided before any choice", () => {
    expect(readConsent()).toBe("undecided");
  });

  it("should remember the saved choice", () => {
    saveConsent("accepted");

    expect(readConsent()).toBe("accepted");
  });

  it("should ignore an unknown stored value", () => {
    window.localStorage.setItem("analytics.consent", "maybe");

    expect(readConsent()).toBe("undecided");
  });

  it("should be undecided when storage cannot be read", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(readConsent()).toBe("undecided");
  });

  it("should keep the choice in memory when storage cannot be written", () => {
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    saveConsent("accepted");

    expect(readConsent()).toBe("accepted");
  });

  it("should notify subscribers until they unsubscribe", () => {
    const listener = jest.fn();
    const unsubscribe = subscribeToConsent(listener);

    saveConsent("accepted");
    window.dispatchEvent(new Event("storage"));
    unsubscribe();
    saveConsent("rejected");

    expect(listener).toHaveBeenCalledTimes(2);
  });
});
