"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { PlayerList } from "@/components/ui/player-list";
import { Player } from "@/types";

type Props = {
  onComplete: (players: Player[]) => void;
};

export function SetupPhase({ onComplete }: Props) {
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState("");

  function addPlayer() {
    if (!name.trim()) return;
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name: name.trim() }]);
    setName("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") addPlayer();
  }

  return (
    <div className="animate-fade-in space-y-6">
      <h2 className="text-center text-3xl font-bold text-neon-purple text-glow-purple">
        ポジティブリターン
      </h2>
      <p className="text-center text-gray-400">参加者の名前を入力してください</p>
      <div className="flex gap-2">
        <NeonInput
          color="purple"
          placeholder="名前を入力"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <NeonButton color="purple" onClick={addPlayer} disabled={!name.trim()}>
          追加
        </NeonButton>
      </div>
      <PlayerList players={players} color="purple" />
      <NeonButton
        color="purple"
        className="w-full"
        disabled={players.length < 1}
        onClick={() => onComplete(players)}
      >
        ゲーム開始
      </NeonButton>
    </div>
  );
}
