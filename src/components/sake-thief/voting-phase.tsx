"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { Player } from "@/types";

type Props = {
  players: Player[];
  onComplete: (votes: Record<string, number>) => void;
};

export function VotingPhase({ players, onComplete }: Props) {
  const [voterIndex, setVoterIndex] = useState(0);
  const [votes, setVotes] = useState<Record<string, number>>({});

  const currentVoter = players[voterIndex];
  const candidates = players.filter((p) => p.id !== currentVoter.id);

  function castVote(suspectId: string) {
    const updated = { ...votes, [suspectId]: (votes[suspectId] || 0) + 1 };
    if (voterIndex + 1 >= players.length) {
      onComplete(updated);
    } else {
      setVotes(updated);
      setVoterIndex((i) => i + 1);
    }
  }

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-center text-2xl font-bold text-neon-magenta text-glow-magenta">
        投票タイム
      </h2>
      <p className="text-center text-xl">
        <span className="font-bold">{currentVoter.name}</span> の番
      </p>
      <p className="text-center text-gray-400">誰が酒泥棒だと思う？</p>
      <div className="space-y-3">
        {candidates.map((c) => (
          <NeonButton
            key={c.id}
            color="magenta"
            className="w-full"
            onClick={() => castVote(c.id)}
          >
            {c.name}
          </NeonButton>
        ))}
      </div>
    </div>
  );
}
