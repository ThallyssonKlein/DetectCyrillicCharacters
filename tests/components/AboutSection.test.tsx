import { render, screen } from "@testing-library/react";
import { AboutSection } from "#components/AboutSection.tsx";

describe("AboutSection", () => {
  it("should explain what a homograph attack is under its own heading", () => {
    render(<AboutSection />);

    expect(screen.getByRole("heading", { level: 2, name: "What is a homograph attack?" })).toBeInTheDocument();
    expect(screen.getByText(/can pass for apple\.com/)).toBeInTheDocument();
  });

  it("should list every kind of character the detector checks", () => {
    render(<AboutSection />);

    const checkedKinds = screen.getAllByRole("listitem");

    expect(screen.getByRole("heading", { level: 2, name: "What this detector checks" })).toBeInTheDocument();
    expect(checkedKinds).toHaveLength(5);
    expect(checkedKinds[0]).toHaveTextContent("Cyrillic, Greek, Armenian and Cherokee letters");
    expect(checkedKinds[4]).toHaveTextContent("Punycode labels");
  });

  it("should state that the text is analyzed in the browser and never sent", () => {
    render(<AboutSection />);

    expect(screen.getByText(/runs in your browser and your text is never sent/)).toBeInTheDocument();
  });

  it("should warn that a clean result does not guarantee that a site is safe", () => {
    render(<AboutSection />);

    expect(screen.getByRole("heading", { level: 2, name: "What it does not detect" })).toBeInTheDocument();
    expect(screen.getByText(/A clean result does not guarantee that a site is safe/)).toBeInTheDocument();
  });
});
