import { render, screen, fireEvent } from "@testing-library/react";
import { SetupPhase } from "@/components/sake-thief/setup-phase";

describe("SetupPhase", () => {
  it("allows adding player names and starting game", () => {
    const onComplete = vi.fn();
    render(<SetupPhase onComplete={onComplete} />);
    const input = screen.getByPlaceholderText("名前を入力");
    const addBtn = screen.getByRole("button", { name: "追加" });
    fireEvent.change(input, { target: { value: "太郎" } });
    fireEvent.click(addBtn);
    fireEvent.change(input, { target: { value: "花子" } });
    fireEvent.click(addBtn);
    expect(screen.getByText("太郎")).toBeInTheDocument();
    expect(screen.getByText("花子")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "ゲーム開始" }));
    expect(onComplete).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ name: "太郎" }),
        expect.objectContaining({ name: "花子" }),
      ])
    );
  });

  it("disables start button with fewer than 2 players", () => {
    render(<SetupPhase onComplete={vi.fn()} />);
    expect(screen.getByRole("button", { name: "ゲーム開始" })).toBeDisabled();
  });
});
