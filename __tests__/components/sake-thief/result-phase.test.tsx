import { render, screen } from "@testing-library/react";
import { ResultPhase } from "@/components/sake-thief/result-phase";

const players = [
  { id: "1", name: "太郎" },
  { id: "2", name: "花子" },
  { id: "3", name: "次郎" },
];

describe("ResultPhase", () => {
  it("shows the thief and vote results", () => {
    render(
      <ResultPhase
        players={players}
        thiefId="2"
        votes={{ "1": 1, "2": 2 }}
        onPlayAgain={vi.fn()}
      />
    );
    expect(screen.getAllByText("花子").length).toBeGreaterThan(0);
    expect(screen.getByText(/酒泥棒は/)).toBeInTheDocument();
  });
});
