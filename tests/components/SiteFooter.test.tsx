import { render, screen } from "@testing-library/react";
import { SiteFooter } from "#components/SiteFooter.tsx";

describe("SiteFooter", () => {
  it("should link to the privacy notice", () => {
    render(<SiteFooter />);

    expect(screen.getByRole("link", { name: "Privacy notice" })).toHaveAttribute("href", "/privacy");
  });
});
