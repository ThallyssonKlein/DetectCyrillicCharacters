import { render, screen } from "@testing-library/react";
import { RealAddresses } from "#components/RealAddresses.tsx";
import type { DomainConversion } from "#lib/detect.ts";

const CYRILLIC_A = String.fromCodePoint(0x0430);

function makeConversion(overrides?: Partial<DomainConversion>): DomainConversion {
  return { original: `${CYRILLIC_A}pple.com`, ascii: "xn--pple-43d.com", ...overrides };
}

describe("RealAddresses", () => {
  it("should render nothing when there are no addresses", () => {
    const { container } = render(<RealAddresses domains={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should show the real form of an address", () => {
    render(<RealAddresses domains={[makeConversion()]} />);

    expect(screen.getByRole("listitem")).toHaveTextContent(`${CYRILLIC_A}pple.com → xn--pple-43d.com`);
  });

  it("should say so when an address cannot be converted", () => {
    render(<RealAddresses domains={[makeConversion({ ascii: undefined })]} />);

    expect(screen.getByText("não foi possível converter este endereço")).toBeInTheDocument();
  });
});
