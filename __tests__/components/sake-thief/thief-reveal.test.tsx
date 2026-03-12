import { render, screen, fireEvent } from "@testing-library/react";
import { ThiefReveal } from "@/components/sake-thief/thief-reveal";

describe("ThiefReveal", () => {
  it("shows thief name and calls onConfirm", () => {
    const onConfirm = vi.fn();
    render(<ThiefReveal thiefName="太郎" onConfirm={onConfirm} />);
    expect(screen.getByText("あなたが酒泥棒です")).toBeInTheDocument();
    expect(screen.getByText("太郎")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "確認した" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
