import { render, screen, fireEvent } from "@testing-library/react";
import { VotingPhase } from "@/components/sake-thief/voting-phase";

const players = [
  { id: "1", name: "太郎" },
  { id: "2", name: "花子" },
  { id: "3", name: "次郎" },
];

describe("VotingPhase", () => {
  it("lets current voter pick a suspect and move to next voter", () => {
    const onComplete = vi.fn();
    render(<VotingPhase players={players} onComplete={onComplete} />);
    expect(screen.getByText(/太郎/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "太郎" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "花子" }));
    expect(screen.getByText(/花子/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "次郎" }));
    expect(screen.getByText(/次郎/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "太郎" }));
    expect(onComplete).toHaveBeenCalledWith({ "1": 1, "2": 1, "3": 1 });
  });
});
