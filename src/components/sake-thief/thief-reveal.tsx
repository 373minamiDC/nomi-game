"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { Player } from "@/types";

type Props = {
  players: Player[];
  thiefId: string;
  onComplete: () => void;
};

export function ThiefReveal({ players, thiefId, onComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const currentPlayer = players[currentIndex];
  const isThief = currentPlayer.id === thiefId;
  const isLast = currentIndex + 1 >= players.length;

  function handleReveal() {
    setRevealed(true);
  }

  function handleNext() {
    setRevealed(false);
    if (isLast) {
      onComplete();
    } else {
      setCurrentIndex((i) => i + 1);
    }
  }

  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-12">
      {!revealed ? (
        <>
          <p className="text-2xl font-bold">{currentPlayer.name} さん</p>
          <p className="text-gray-400">他の人は見ないでください</p>
          <NeonButton color="magenta" onClick={handleReveal}>
            役職を確認する
          </NeonButton>
        </>
      ) : (
        <>
          <p className="text-lg text-gray-400">{currentPlayer.name} さんの役職</p>
          {isThief ? (
            <>
              <p className="text-4xl font-bold text-neon-magenta text-glow-magenta animate-pulse-neon">
                酒泥棒
              </p>
              <p className="text-gray-400">3分間、バレないように飲み切れ！</p>
            </>
          ) : (
            <>
              <p className="text-4xl font-bold text-neon-cyan text-glow-cyan">
                市民
              </p>
              <p className="text-gray-400">泥棒を見つけ出せ！</p>
            </>
          )}
          <NeonButton color="magenta" onClick={handleNext}>
            {isLast ? "全員確認完了 → スタート" : "次の人へ渡す"}
          </NeonButton>
        </>
      )}
      <p className="text-sm text-gray-600">
        {currentIndex + 1} / {players.length} 人目
      </p>
    </div>
  );
}
