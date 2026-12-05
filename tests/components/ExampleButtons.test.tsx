import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExampleButtons } from "#components/ExampleButtons.tsx";

const CYRILLIC_A = String.fromCodePoint(0x0430);

describe("ExampleButtons", () => {
  it("should select the text of the clicked example", async () => {
    const onSelect = jest.fn();
    const user = userEvent.setup();
    render(<ExampleButtons onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "Um “a” falso" }));

    expect(onSelect).toHaveBeenCalledWith(`https://${CYRILLIC_A}pple.com`);
  });
});
