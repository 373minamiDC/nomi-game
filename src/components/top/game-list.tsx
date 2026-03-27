"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { NeonCard } from "@/components/ui/neon-card";
import { NeonColor } from "@/types";

type Game = {
  href: string;
  title: string;
  description: string;
  color: NeonColor;
};

const normalGames: Game[] = [
  {
    href: "/sake-thief",
    title: "酒泥棒",
    description: "バレずに飲み切れ！犯人を探し出せ！",
    color: "magenta",
  },
  {
    href: "/destiny-quiz",
    title: "ディスティニークイズ",
    description: "全員の回答が一致したら運命！",
    color: "cyan",
  },
  {
    href: "/positive-return",
    title: "ポジティブリターンチャレンジ",
    description: "悪口をポジティブに返せ！",
    color: "purple",
  },
];

const secretGames: Game[] = [
  {
    href: "/kings-game",
    title: "王様ゲーム",
    description: "王様の命令は絶対！過激な指令に従え！",
    color: "magenta",
  },
  {
    href: "/yamiuchi",
    title: "闇討ちショット",
    description: "指名された者は一気飲み！逃げられない！",
    color: "purple",
  },
  {
    href: "/yami-gacha",
    title: "闇ガチャ",
    description: "運命のカプセルを回せ…何が出るかは闇の中。",
    color: "cyan",
  },
];

const SECRET_PASSWORD = "9999";
const TAP_THRESHOLD = 5;
const TAP_TIMEOUT = 2000;

export function GameList() {
  const [isSecretMode, setIsSecretMode] = useState(false);
  const [showPasswordInput, setShowPasswordInput] = useState(false);
  const [password, setPassword] = useState("");
  const [tapCount, setTapCount] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [error, setError] = useState("");

  const handleTitleTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTapTime > TAP_TIMEOUT) {
      setTapCount(1);
    } else {
      setTapCount((prev) => prev + 1);
    }
    setLastTapTime(now);

    if (tapCount + 1 >= TAP_THRESHOLD) {
      if (isSecretMode) {
        setIsSecretMode(false);
        setShowPasswordInput(false);
        setTapCount(0);
        setPassword("");
        setError("");
      } else {
        setShowPasswordInput(true);
        setTapCount(0);
      }
    }
  }, [tapCount, lastTapTime, isSecretMode]);

  const handlePasswordSubmit = () => {
    if (password === SECRET_PASSWORD) {
      setIsSecretMode(true);
      setShowPasswordInput(false);
      setPassword("");
      setError("");
    } else {
      setError("パスワードが違います");
      setPassword("");
    }
  };

  const games = isSecretMode ? secretGames : normalGames;

  return (
    <div className="animate-fade-in space-y-6">
      <h1
        className={`text-center text-4xl font-bold select-none cursor-pointer ${
          isSecretMode
            ? "text-glow-magenta text-neon-magenta"
            : "text-glow-cyan text-neon-cyan"
        }`}
        onClick={handleTitleTap}
      >
        {isSecretMode ? "裏・飲みゲー" : "飲みゲー"}
      </h1>

      {isSecretMode && (
        <p className="text-center text-xs text-neon-magenta/60 animate-pulse-neon">
          🔓 裏モード解放中（タイトル5回タップで戻る）
        </p>
      )}

      {showPasswordInput && !isSecretMode && (
        <div className="animate-fade-in">
          <NeonCard color="magenta" className="space-y-3">
            <p className="text-sm text-gray-400">パスワードを入力してください</p>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
              placeholder="••••"
              className="w-full rounded-lg border border-neon-magenta/30 bg-dark-bg px-4 py-2 text-center text-lg tracking-widest text-white outline-none focus:border-neon-magenta/60"
              autoFocus
            />
            {error && (
              <p className="text-center text-sm text-red-400">{error}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowPasswordInput(false);
                  setPassword("");
                  setError("");
                }}
                className="flex-1 rounded-lg border border-gray-600 px-4 py-2 text-gray-400 hover:text-white"
              >
                キャンセル
              </button>
              <button
                onClick={handlePasswordSubmit}
                className="flex-1 rounded-lg border border-neon-magenta/50 bg-neon-magenta/10 px-4 py-2 text-neon-magenta hover:bg-neon-magenta/20"
              >
                解放する
              </button>
            </div>
          </NeonCard>
        </div>
      )}

      <p className="text-center text-gray-400">
        {isSecretMode ? "禁断のゲームを選べ…" : "ゲームを選んでスタート！"}
      </p>

      <div className="space-y-4">
        {games.map((g) => (
          <Link key={g.href} href={g.href}>
            <NeonCard
              color={g.color}
              className="mb-4 block transition-transform hover:scale-[1.02] active:scale-95"
            >
              <h2 className="text-2xl font-bold">{g.title}</h2>
              <p className="mt-1 text-gray-400">{g.description}</p>
            </NeonCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
