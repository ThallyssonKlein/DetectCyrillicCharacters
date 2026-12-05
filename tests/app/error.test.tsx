import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ErrorPage from "#app/error.tsx";

describe("ErrorPage", () => {
  it("should explain the failure and warn against trusting the text", () => {
    render(<ErrorPage retry={jest.fn()} />);

    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByText(/Do not trust the text/)).toBeInTheDocument();
  });

  it("should retry when the button is clicked", async () => {
    const retry = jest.fn();
    const user = userEvent.setup();
    render(<ErrorPage retry={retry} />);

    await user.click(screen.getByRole("button", { name: "Try again" }));

    expect(retry).toHaveBeenCalledTimes(1);
  });
});
