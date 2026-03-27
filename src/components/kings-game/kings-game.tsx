"use client";

import { useState } from "react";
import Link from "next/link";
import { Player } from "@/types";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { NeonCard } from "@/components/ui/neon-card";
import { PlayerList } from "@/components/ui/player-list";
import orders from "@/data/kings-orders.json";

type Phase = "setup" | "draw" | "order";

export function KingsGame() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState("");
  const [kingName, setKingName] = useState("");
  const [assignments, setAssignments] = useState<{ number: number; name: string }[]>([]);
  const [currentOrder, setCurrentOrder] = useState("");
  const [revealed, setRevealed] = useState(false);

  function addPlayer() {
    if (!name.trim()) return;
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name: name.trim() }]);
    setName("");
  }

  function startGame() {
    drawRound();
  }

  function drawRound() {
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    const king = shuffled[0];
    const others = shuffled.slice(1).map((p, i) => ({ number: i + 1, name: p.name }));

    setKingName(king.name);
    setAssignments(others);
    setCurrentOrder(orders[Math.floor(Math.random() * orders.length)]);
    setRevealed(false);
    setPhase("draw");
  }

  function revealOrder() {
    setRevealed(true);
    setPhase("order");
  }

  return (
    <div className="animate-fade-in space-y-6">
      <Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white transition-colors">
        ← ゲーム選択に戻る
      </Link>

      {phase === "setup" && (
        <div className="animate-fade-in space-y-6">
          <h2 className="text-center text-3xl font-bold text-neon-magenta text-glow-magenta">
            王様ゲーム
          </h2>
          <p className="text-center text-gray-400">参加者の名前を入力してください</p>
          <div className="flex gap-2">
            <NeonInput
              color="magenta"
              placeholder="名前を入力"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPlayer()}
            />
            <NeonButton color="magenta" onClick={addPlayer} disabled={!name.trim()}>
              追加
            </NeonButton>
          </div>
          <PlayerList players={players} color="magenta" />
          <NeonButton
            color="magenta"
            className="w-full"
            disabled={players.length < 3}
            onClick={startGame}
          >
            ゲーム開始（3人以上）
          </NeonButton>
        </div>
      )}

      {phase === "draw" && (
        <div className="animate-fade-in space-y-6">
          <h2 className="text-center text-3xl font-bold text-neon-magenta text-glow-magenta">
            👑 王様は…
          </h2>
          <NeonCard color="magenta" className="text-center">
            <p className="text-4xl font-bold text-neon-magenta">{kingName}</p>
            <p className="mt-2 text-gray-400">あなたが王様です！</p>
          </NeonCard>

          <NeonCard color="purple" className="space-y-2">
            <p className="text-sm font-bold text-gray-400">番号の割り当て（王様以外に見せないで！）</p>
            {assignments.map((a) => (
              <div key={a.number} className="flex justify-between border-b border-gray-700/50 py-1 text-lg">
                <span className="text-neon-purple font-bold">{a.number}番</span>
                <span className="text-gray-300">{a.name}</span>
              </div>
            ))}
          </NeonCard>

          <div className="space-y-3">
            <p className="text-center text-gray-400">命令の例：</p>
            <NeonCard color="cyan" className="text-center">
              <p className="text-lg font-bold text-neon-cyan">{currentOrder}</p>
            </NeonCard>
            <p className="text-center text-xs text-gray-500">
              この命令を使っても、自分で考えてもOK！
            </p>
          </div>

          <NeonButton color="magenta" className="w-full" onClick={revealOrder}>
            番号を公開する！
          </NeonButton>
        </div>
      )}

      {phase === "order" && revealed && (
        <div className="animate-fade-in space-y-6">
          <h2 className="text-center text-3xl font-bold text-neon-magenta text-glow-magenta">
            正体公開！
          </h2>

          <NeonCard color="magenta" className="space-y-2">
            {assignments.map((a) => (
              <div key={a.number} className="flex justify-between border-b border-gray-700/50 py-2 text-xl">
                <span className="text-neon-magenta font-bold">{a.number}番</span>
                <span className="font-bold">{a.name}</span>
              </div>
            ))}
          </NeonCard>

          <NeonButton color="magenta" className="w-full" onClick={drawRound}>
            次のラウンドへ
          </NeonButton>
          <NeonButton
            color="purple"
            className="w-full"
            onClick={() => {
              setPhase("setup");
              setPlayers([]);
            }}
          >
            最初からやり直す
          </NeonButton>
        </div>
      )}
    </div>
  );
}
