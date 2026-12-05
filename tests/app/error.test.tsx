import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorPage from "#app/error.tsx";

describe("ErrorPage", () => {
  it("should explain the failure and warn against trusting the text", () => {
    render(<ErrorPage retry={jest.fn()} />);

    expect(screen.getByRole("heading", { name: "Algo deu errado" })).toBeInTheDocument();
    expect(screen.getByText(/Não confie no texto/)).toBeInTheDocument();
  });

  it("should retry when the button is clicked", async () => {
    const retry = jest.fn();
    const user = userEvent.setup();
    render(<ErrorPage retry={retry} />);

    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(retry).toHaveBeenCalledTimes(1);
  });
});
