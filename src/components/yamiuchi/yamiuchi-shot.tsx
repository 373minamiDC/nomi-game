"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Player } from "@/types";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { NeonCard } from "@/components/ui/neon-card";
import { PlayerList } from "@/components/ui/player-list";

type Phase = "setup" | "spinning" | "result";

export function YamiuchiShot() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [players, setPlayers] = useState<Player[]>([]);
  const [name, setName] = useState("");
  const [targetName, setTargetName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [streak, setStreak] = useState<string[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function addPlayer() {
    if (!name.trim()) return;
    setPlayers((prev) => [...prev, { id: crypto.randomUUID(), name: name.trim() }]);
    setName("");
  }

  function spin() {
    const target = players[Math.floor(Math.random() * players.length)];
    setTargetName(target.name);
    setPhase("spinning");

    let count = 0;
    const totalTicks = 20;

    intervalRef.current = setInterval(() => {
      const randomPlayer = players[Math.floor(Math.random() * players.length)];
      setDisplayName(randomPlayer.name);
      count++;

      if (count >= totalTicks) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplayName(target.name);
        setPhase("result");
        setStreak((prev) => [target.name, ...prev].slice(0, 10));
      }
    }, 100 + count * 15);

    // Cleanup: use a cascading setTimeout for deceleration effect
    if (intervalRef.current) clearInterval(intervalRef.current);

    let tick = 0;
    function nextTick() {
      if (tick >= totalTicks) {
        setDisplayName(target.name);
        setPhase("result");
        setStreak((prev) => [target.name, ...prev].slice(0, 10));
        return;
      }
      const randomPlayer = players[Math.floor(Math.random() * players.length)];
      setDisplayName(randomPlayer.name);
      tick++;
      setTimeout(nextTick, 80 + tick * 20);
    }
    nextTick();
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="animate-fade-in space-y-6">
      <Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white transition-colors">
        ← ゲーム選択に戻る
      </Link>

      {phase === "setup" && (
        <div className="animate-fade-in space-y-6">
          <h2 className="text-center text-3xl font-bold text-neon-purple text-glow-purple">
            闇討ちショット
          </h2>
          <p className="text-center text-gray-400">参加者の名前を入力してください</p>
          <div className="flex gap-2">
            <NeonInput
              color="purple"
              placeholder="名前を入力"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addPlayer()}
            />
            <NeonButton color="purple" onClick={addPlayer} disabled={!name.trim()}>
              追加
            </NeonButton>
          </div>
          <PlayerList players={players} color="purple" />
          <NeonButton
            color="purple"
            className="w-full"
            disabled={players.length < 2}
            onClick={() => spin()}
          >
            闇討ち開始！
          </NeonButton>
        </div>
      )}

      {(phase === "spinning" || phase === "result") && (
        <div className="animate-fade-in space-y-6">
          <h2 className="text-center text-3xl font-bold text-neon-purple text-glow-purple">
            闇討ちショット
          </h2>

          <div className="text-center">
            <p className="mb-2 text-gray-400">
              {phase === "spinning" ? "ターゲット選定中…" : "ターゲット決定！"}
            </p>
            <NeonCard
              color="purple"
              className={`text-center ${phase === "spinning" ? "animate-pulse-neon" : ""}`}
            >
              <p className={`text-4xl font-bold transition-all ${
                phase === "result" ? "text-neon-purple text-glow-purple scale-110" : "text-white"
              }`}>
                {displayName}
              </p>
            </NeonCard>
          </div>

          {phase === "result" && (
            <div className="animate-fade-in space-y-4">
              <NeonCard color="magenta" className="text-center">
                <p className="text-2xl font-bold text-neon-magenta">🍺 一気飲み！！</p>
                <p className="mt-1 text-gray-400">逃げられない…飲め！</p>
              </NeonCard>

              <NeonButton color="purple" className="w-full" onClick={spin}>
                次の闇討ち
              </NeonButton>
              <NeonButton
                color="cyan"
                className="w-full"
                onClick={() => {
                  setPhase("setup");
                  setPlayers([]);
                  setStreak([]);
                }}
              >
                最初からやり直す
              </NeonButton>
            </div>
          )}

          {/* Hit history */}
          {streak.length > 0 && phase === "result" && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-gray-500">闇討ち履歴</h3>
              <div className="space-y-1">
                {streak.map((name, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="text-neon-purple">💀</span>
                    <span className="text-gray-400">{name}</span>
                    {i === 0 && <span className="text-xs text-neon-magenta">← NEW</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
