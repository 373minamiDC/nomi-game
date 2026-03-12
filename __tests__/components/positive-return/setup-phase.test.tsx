import { render, screen, fireEvent } from "@testing-library/react";
import { SetupPhase } from "@/components/positive-return/setup-phase";

describe("PositiveReturn SetupPhase", () => {
  it("allows adding players and starting", () => {
    const onComplete = vi.fn();
    render(<SetupPhase onComplete={onComplete} />);
    const input = screen.getByPlaceholderText("名前を入力");
    fireEvent.change(input, { target: { value: "太郎" } });
    fireEvent.click(screen.getByRole("button", { name: "追加" }));
    fireEvent.change(input, { target: { value: "花子" } });
    fireEvent.click(screen.getByRole("button", { name: "追加" }));
    fireEvent.click(screen.getByRole("button", { name: "ゲーム開始" }));
    expect(onComplete).toHaveBeenCalled();
  });
});
