import { render, screen } from "@testing-library/react";
import { VerdictBanner } from "#components/VerdictBanner.tsx";

describe("VerdictBanner", () => {
  it.each([
    ["danger", "🚨 Suspeito: não confie neste endereço ou texto"],
    ["warning", "⚠️ Atenção: contém caracteres de outro alfabeto"],
    ["clean", "✅ Nenhum caractere suspeito encontrado"],
  ] as const)("should show the message for the %s verdict", (verdict, message) => {
    render(<VerdictBanner verdict={verdict} reasons={[]} />);

    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it("should list every reason", () => {
    render(<VerdictBanner verdict="danger" reasons={["First reason", "Second reason"]} />);

    expect(screen.getByText("First reason")).toBeInTheDocument();
    expect(screen.getByText("Second reason")).toBeInTheDocument();
  });
});
