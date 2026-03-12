"use client";

import { useState } from "react";
import Link from "next/link";
import { Player } from "@/types";
import { SetupPhase } from "@/components/positive-return/setup-phase";
import { ChallengePhase } from "@/components/positive-return/challenge-phase";
import { NeonButton } from "@/components/ui/neon-button";
import presetPrompts from "@/data/positive-prompts.json";

type Phase = "setup" | "challenge";

function shuffleArray<T>(arr: T[]): T[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function PositiveReturnPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [prompts, setPrompts] = useState<string[]>([]);
  const [promptIndex, setPromptIndex] = useState(0);
  const [customPrompt, setCustomPrompt] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  function handleSetupComplete(p: Player[]) {
    setPlayers(p);
    setPrompts(shuffleArray(presetPrompts));
    setPhase("challenge");
  }

  function handleJudge(passed: boolean) {
    if (passed) {
      const nextPlayer = playerIndex + 1;
      if (nextPlayer >= players.length) {
        setPlayerIndex(0);
      } else {
        setPlayerIndex(nextPlayer);
      }
    }
    const nextPrompt = promptIndex + 1;
    if (nextPrompt >= prompts.length) {
      setPromptIndex(0);
      setPrompts(shuffleArray(presetPrompts));
    } else {
      setPromptIndex(nextPrompt);
    }
  }

  function addCustomPrompt() {
    if (!customPrompt.trim()) return;
    setPrompts((prev) => [...prev, customPrompt.trim()]);
    setCustomPrompt("");
    setShowCustomInput(false);
  }

  function handlePlayAgain() {
    setPhase("setup");
    setPlayers([]);
    setPlayerIndex(0);
    setPromptIndex(0);
  }

  return (
    <div>
      <Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white transition-colors">
        ← ゲーム選択に戻る
      </Link>
      {phase === "setup" && <SetupPhase onComplete={handleSetupComplete} />}
      {phase === "challenge" && (
        <div className="space-y-4">
          <ChallengePhase
            playerName={players[playerIndex].name}
            prompt={prompts[promptIndex]}
            onJudge={handleJudge}
          />
          {!showCustomInput ? (
            <button
              className="w-full text-center text-gray-500 underline"
              onClick={() => setShowCustomInput(true)}
            >
              お題を追加する
            </button>
          ) : (
            <div className="flex gap-2 px-4">
              <input
                className="flex-1 rounded-lg border border-neon-purple/50 bg-transparent px-3 py-2 text-white outline-none"
                placeholder="カスタムお題を入力"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCustomPrompt()}
              />
              <NeonButton color="purple" onClick={addCustomPrompt}>
                追加
              </NeonButton>
            </div>
          )}
          <NeonButton
            color="purple"
            className="w-full"
            onClick={handlePlayAgain}
          >
            終了する
          </NeonButton>
        </div>
      )}
    </div>
  );
}
