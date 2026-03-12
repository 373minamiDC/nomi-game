import { render, screen, fireEvent } from "@testing-library/react";
import { ThiefReveal } from "@/components/sake-thief/thief-reveal";

const players = [
  { id: "1", name: "太郎" },
  { id: "2", name: "花子" },
];

describe("ThiefReveal", () => {
  it("cycles through players showing their roles", () => {
    const onComplete = vi.fn();
    render(<ThiefReveal players={players} thiefId="2" onComplete={onComplete} />);

    // Player 1: 太郎
    expect(screen.getByText("太郎 さん")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "役職を確認する" }));
    expect(screen.getByText("市民")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "次の人へ渡す" }));

    // Player 2: 花子 (thief)
    expect(screen.getByText("花子 さん")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "役職を確認する" }));
    expect(screen.getByText("酒泥棒")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "全員確認完了 → スタート" }));
    expect(onComplete).toHaveBeenCalledOnce();
  });
});
