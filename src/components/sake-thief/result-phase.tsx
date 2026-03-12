"use client";

import { NeonButton } from "@/components/ui/neon-button";
import { Player } from "@/types";

type Props = {
  players: Player[];
  thiefId: string;
  votes: Record<string, number>;
  onPlayAgain: () => void;
};

export function ResultPhase({ players, thiefId, votes, onPlayAgain }: Props) {
  const thief = players.find((p) => p.id === thiefId)!;
  const sorted = players
    .map((p) => ({ ...p, voteCount: votes[p.id] || 0 }))
    .sort((a, b) => b.voteCount - a.voteCount);
  const topVoted = sorted[0];
  const caught = topVoted.id === thiefId;

  return (
    <div className="animate-fade-in space-y-6 py-8">
      <h2 className="text-center text-2xl font-bold text-neon-magenta text-glow-magenta">
        結果発表
      </h2>
      <div className="text-center">
        <p className="text-lg text-gray-400">酒泥棒は...</p>
        <p className="mt-2 text-5xl font-bold text-neon-magenta animate-pulse-neon">
          {thief.name}
        </p>
      </div>
      <div className="space-y-2">
        <p className="text-center text-lg font-bold">投票結果</p>
        {sorted.map((p) => (
          <div
            key={p.id}
            className={`flex justify-between rounded-lg border px-4 py-2 ${
              p.id === thiefId
                ? "border-neon-magenta bg-neon-magenta/10"
                : "border-gray-700"
            }`}
          >
            <span>{p.name}</span>
            <span>{p.voteCount} 票</span>
          </div>
        ))}
      </div>
      <p className="text-center text-2xl font-bold">
        {caught ? "泥棒を見つけた！" : "泥棒の勝ち！"}
      </p>
      <NeonButton color="magenta" className="w-full" onClick={onPlayAgain}>
        もう一回
      </NeonButton>
    </div>
  );
}
