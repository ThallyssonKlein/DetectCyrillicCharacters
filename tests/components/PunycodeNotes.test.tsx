import { render, screen } from "@testing-library/react";
import { PunycodeNotes } from "#components/PunycodeNotes.tsx";

describe("PunycodeNotes", () => {
  it("should render nothing when there are no Punycode labels", () => {
    const { container } = render(<PunycodeNotes decodedLabels={[]} invalidLabels={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should show how each decoded label is displayed", () => {
    render(<PunycodeNotes decodedLabels={[{ from: "xn--mnchen-3ya", to: "münchen" }]} invalidLabels={[]} />);

    expect(screen.getByRole("paragraph")).toHaveTextContent("xn--mnchen-3ya is displayed as münchen");
  });

  it("should list the labels that are not valid Punycode", () => {
    render(<PunycodeNotes decodedLabels={[]} invalidLabels={["xn--one", "xn--two"]} />);

    expect(screen.getByRole("paragraph")).toHaveTextContent("Invalid Punycode: xn--one, xn--two");
  });
});
