import { render, screen } from "@testing-library/react";
import { ChallengePhase } from "@/components/positive-return/challenge-phase";

describe("ChallengePhase", () => {
  it("shows prompt and current player name", () => {
    render(
      <ChallengePhase
        playerName="太郎"
        prompt="髪型がださいよ"
        onJudge={vi.fn()}
      />
    );
    expect(screen.getByText("太郎")).toBeInTheDocument();
    expect(screen.getByText("髪型がださいよ")).toBeInTheDocument();
  });
});
