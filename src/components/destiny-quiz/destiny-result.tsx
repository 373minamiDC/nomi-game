"use client";

import { NeonButton } from "@/components/ui/neon-button";

type PlayerAnswer = { id: string; name: string; answer: string | null };

type Props = {
  players: PlayerAnswer[];
  onNextRound: () => void;
  onEnd: () => void;
};

function computeMatches(players: PlayerAnswer[]) {
  const groups: Record<string, string[]> = {};
  players.forEach((p) => {
    const key = (p.answer || "").trim().toLowerCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(p.name);
  });
  return Object.values(groups).filter((g) => g.length >= 2);
}

function getDestinyTitle(matchCount: number, totalPlayers: number): string {
  if (matchCount === totalPlayers) return "パーフェクトディスティニー";
  if (matchCount >= 4) return "クアドラプルディスティニー";
  if (matchCount === 3) return "トリプルディスティニー";
  if (matchCount === 2) return "ダブルディスティニー";
  return "ノーディスティニー";
}

export function DestinyResult({ players, onNextRound, onEnd }: Props) {
  const matches = computeMatches(players);
  const maxMatch = matches.reduce((max, g) => Math.max(max, g.length), 0);
  const title = maxMatch >= 2
    ? getDestinyTitle(maxMatch, players.length)
    : "ノーディスティニー";

  return (
    <div className="animate-fade-in space-y-6 py-4">
      <p
        className={`text-center text-4xl font-bold animate-pulse-neon ${
          maxMatch >= 2
            ? "text-neon-cyan text-glow-cyan"
            : "text-gray-500"
        }`}
      >
        {title}
      </p>
      {matches.length > 0 && (
        <div className="space-y-2">
          {matches.map((group, i) => (
            <div
              key={i}
              className="rounded-lg border border-neon-cyan bg-neon-cyan/10 px-4 py-2 text-center"
            >
              <span className="font-bold">{group.join(" & ")}</span>
              <span className="text-gray-400"> が一致！</span>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-4">
        <NeonButton color="cyan" className="flex-1" onClick={onNextRound}>
          次のお題
        </NeonButton>
        <NeonButton color="magenta" className="flex-1" onClick={onEnd}>
          終了
        </NeonButton>
      </div>
    </div>
  );
}
