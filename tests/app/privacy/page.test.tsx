import { render, screen } from "@testing-library/react";
import PrivacyPage, { metadata } from "#app/privacy/page.tsx";

const CONTACT_EMAIL = "thallyssonklein@gmail.com";

describe("PrivacyPage", () => {
  it("should name the controller and offer the contact e-mail as a link", () => {
    render(<PrivacyPage />);

    expect(screen.getByText(/Thallysson Klein Flor/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: CONTACT_EMAIL })).toHaveAttribute("href", `mailto:${CONTACT_EMAIL}`);
  });

  it.each([
    "Who is responsible",
    "What is processed, why and for how long",
    "Who receives the data",
    "Your rights",
    "Children and adolescents",
  ])("should have the section %s", (heading) => {
    render(<PrivacyPage />);

    expect(screen.getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();
  });

  it("should lead back to the detector", () => {
    render(<PrivacyPage />);

    expect(screen.getByRole("link", { name: "Back to the detector" })).toHaveAttribute("href", "/");
  });

  it("should declare its own canonical URL instead of inheriting the home page one", () => {
    expect(metadata.alternates?.canonical).toBe("/privacy");
  });
});
