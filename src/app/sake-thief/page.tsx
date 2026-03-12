"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Player } from "@/types";
import { SetupPhase } from "@/components/sake-thief/setup-phase";
import { ThiefReveal } from "@/components/sake-thief/thief-reveal";
import { TimerPhase } from "@/components/sake-thief/timer-phase";
import { VotingPhase } from "@/components/sake-thief/voting-phase";
import { ResultPhase } from "@/components/sake-thief/result-phase";

type Phase = "setup" | "reveal" | "timer" | "voting" | "result";

export default function SakeThiefPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [thiefId, setThiefId] = useState("");
  const [votes, setVotes] = useState<Record<string, number>>({});

  function handleSetupComplete(p: Player[]) {
    setPlayers(p);
    const randomIndex = Math.floor(Math.random() * p.length);
    setThiefId(p[randomIndex].id);
    setPhase("reveal");
  }

  const handleTimerComplete = useCallback(() => setPhase("voting"), []);

  function handleVotingComplete(v: Record<string, number>) {
    setVotes(v);
    setPhase("result");
  }

  function handlePlayAgain() {
    setPhase("setup");
    setPlayers([]);
    setThiefId("");
    setVotes({});
  }

  const thief = players.find((p) => p.id === thiefId);

  return (
    <div>
      <Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white transition-colors">
        ← ゲーム選択に戻る
      </Link>
      {phase === "setup" && <SetupPhase onComplete={handleSetupComplete} />}
      {phase === "reveal" && (
        <ThiefReveal players={players} thiefId={thiefId} onComplete={() => setPhase("timer")} />
      )}
      {phase === "timer" && <TimerPhase onComplete={handleTimerComplete} />}
      {phase === "voting" && (
        <VotingPhase players={players} onComplete={handleVotingComplete} />
      )}
      {phase === "result" && (
        <ResultPhase
          players={players}
          thiefId={thiefId}
          votes={votes}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}
