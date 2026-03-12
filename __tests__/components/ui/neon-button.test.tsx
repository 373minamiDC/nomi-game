import { render, screen, fireEvent } from "@testing-library/react";
import { NeonButton } from "@/components/ui/neon-button";

describe("NeonButton", () => {
  it("renders with label and handles click", () => {
    const onClick = vi.fn();
    render(<NeonButton color="cyan" onClick={onClick}>Start</NeonButton>);
    const button = screen.getByRole("button", { name: "Start" });
    expect(button).toBeInTheDocument();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is disabled when disabled prop is true", () => {
    render(<NeonButton color="magenta" disabled>Go</NeonButton>);
    expect(screen.getByRole("button", { name: "Go" })).toBeDisabled();
  });
});
