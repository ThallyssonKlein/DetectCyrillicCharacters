import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConsentBanner } from "#components/ConsentBanner.tsx";
import { useConsentStatus } from "#hooks/useConsentStatus.ts";
import { saveConsent } from "#lib/consent.ts";

jest.mock("#hooks/useConsentStatus.ts");
jest.mock("#lib/consent.ts");

const MEASUREMENT_ID = "G-TEST123";

describe("ConsentBanner", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_GA_ID;
  });

  it.each([
    ["Accept", "accepted"],
    ["Reject", "rejected"],
  ])("should save the choice made with %s", async (button, choice) => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(useConsentStatus).mockReturnValue("undecided");
    const user = userEvent.setup();
    render(<ConsentBanner />);

    await user.click(screen.getByRole("button", { name: button }));

    expect(saveConsent).toHaveBeenCalledWith(choice);
  });

  it("should let a decided visitor change the choice and close again", async () => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(useConsentStatus).mockReturnValue("accepted");
    const user = userEvent.setup();
    render(<ConsentBanner />);

    await user.click(screen.getByRole("button", { name: "Cookie settings" }));
    await user.click(screen.getByRole("button", { name: "Reject" }));

    expect(saveConsent).toHaveBeenCalledWith("rejected");
    expect(screen.queryByRole("button", { name: "Reject" })).not.toBeInTheDocument();
  });

  it("should link to the privacy notice before the visitor chooses", () => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(useConsentStatus).mockReturnValue("undecided");

    render(<ConsentBanner />);

    expect(screen.getByRole("link", { name: "Privacy notice" })).toHaveAttribute("href", "/privacy");
  });

  it("should render nothing without a measurement ID", () => {
    jest.mocked(useConsentStatus).mockReturnValue("undecided");

    const { container } = render(<ConsentBanner />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should render nothing while the choice is loading", () => {
    process.env.NEXT_PUBLIC_GA_ID = MEASUREMENT_ID;
    jest.mocked(useConsentStatus).mockReturnValue("loading");

    const { container } = render(<ConsentBanner />);

    expect(container).toBeEmptyDOMElement();
  });
});
