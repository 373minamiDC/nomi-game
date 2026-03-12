"use client";

import { NeonButton } from "@/components/ui/neon-button";

type Player = { id: string; name: string };

type Props = {
  roomCode: string;
  players: Player[];
  onStart: () => void;
};

export function WaitingRoom({ roomCode, players, onStart }: Props) {
  return (
    <div className="animate-fade-in space-y-6">
      <div className="text-center">
        <p className="text-gray-400">ルームコード</p>
        <p className="text-6xl font-bold text-neon-cyan text-glow-cyan tracking-widest">
          {roomCode}
        </p>
        <p className="mt-2 text-gray-400">このコードを共有してください</p>
      </div>
      <div className="space-y-2">
        <p className="text-lg font-bold">参加者 ({players.length}人)</p>
        {players.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-neon-cyan/30 bg-dark-card px-4 py-2"
          >
            {p.name}
          </div>
        ))}
      </div>
      <NeonButton
        color="cyan"
        className="w-full"
        disabled={players.length < 2}
        onClick={onStart}
      >
        ゲーム開始
      </NeonButton>
    </div>
  );
}
