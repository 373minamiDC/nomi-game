"use client";

import { NeonButton } from "@/components/ui/neon-button";

type Props = {
  playerName: string;
  prompt: string;
  onJudge: (passed: boolean) => void;
};

export function ChallengePhase({ playerName, prompt, onJudge }: Props) {
  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-8">
      <p className="text-lg text-gray-400">挑戦者</p>
      <p className="text-3xl font-bold">{playerName}</p>
      <div className="w-full rounded-2xl border border-neon-purple/30 bg-dark-card p-8 text-center shadow-neon-purple">
        <p className="text-2xl font-bold text-neon-purple text-glow-purple">
          {prompt}
        </p>
      </div>
      <p className="text-gray-400">ポジティブに返してください！</p>
      <div className="flex w-full gap-4">
        <NeonButton color="cyan" className="flex-1" onClick={() => onJudge(true)}>
          ナイスポジティブ！
        </NeonButton>
        <NeonButton color="magenta" className="flex-1" onClick={() => onJudge(false)}>
          もう一回！
        </NeonButton>
      </div>
    </div>
  );
}
