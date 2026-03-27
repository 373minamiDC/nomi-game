"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import gachaItems from "@/data/gacha-items.json";

type Rank = "N" | "R" | "SR" | "SSR";

type GachaItem = {
  text: string;
  rank: Rank;
};

type Phase = "idle" | "cranking" | "dropping" | "opening" | "result";

const rankConfig: Record<Rank, { label: string; color: string; glow: string; bg: string }> = {
  N: {
    label: "N",
    color: "text-gray-400",
    glow: "",
    bg: "from-gray-600 to-gray-500",
  },
  R: {
    label: "R",
    color: "text-blue-400",
    glow: "drop-shadow-[0_0_8px_#60a5fa]",
    bg: "from-blue-600 to-blue-400",
  },
  SR: {
    label: "SR",
    color: "text-yellow-400",
    glow: "drop-shadow-[0_0_12px_#facc15]",
    bg: "from-yellow-500 to-amber-400",
  },
  SSR: {
    label: "SSR",
    color: "text-pink-400",
    glow: "drop-shadow-[0_0_16px_#f472b6]",
    bg: "from-pink-500 to-rose-400",
  },
};

const capsuleColors = [
  "from-red-500 to-red-400",
  "from-blue-500 to-blue-400",
  "from-green-500 to-green-400",
  "from-yellow-500 to-yellow-400",
  "from-purple-500 to-purple-400",
  "from-pink-500 to-pink-400",
];

export function GachaMachine() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<GachaItem | null>(null);
  const [capsuleColor, setCapsuleColor] = useState(capsuleColors[0]);
  const [history, setHistory] = useState<GachaItem[]>([]);

  const roll = useCallback(() => {
    if (phase !== "idle" && phase !== "result") return;

    const item = gachaItems[Math.floor(Math.random() * gachaItems.length)] as GachaItem;
    const color = capsuleColors[Math.floor(Math.random() * capsuleColors.length)];
    setResult(item);
    setCapsuleColor(color);

    // Animation sequence
    setPhase("cranking");
    setTimeout(() => setPhase("dropping"), 800);
    setTimeout(() => setPhase("opening"), 1600);
    setTimeout(() => {
      setPhase("result");
      setHistory((prev) => [item, ...prev].slice(0, 10));
    }, 2400);
  }, [phase]);

  const rc = result ? rankConfig[result.rank] : null;

  return (
    <div className="animate-fade-in space-y-6">
      <Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white">
        ← ゲーム選択に戻る
      </Link>

      <h1 className="text-center text-3xl font-bold text-glow-magenta text-neon-magenta">
        闇ガチャ
      </h1>
      <p className="text-center text-sm text-gray-400">
        運命のカプセルを回せ…逃げられない。
      </p>

      {/* Gacha Machine */}
      <div className="relative mx-auto flex flex-col items-center">
        {/* Machine body */}
        <div className="relative w-64 rounded-t-[60px] border-2 border-neon-magenta/30 bg-dark-card px-6 pb-4 pt-8 shadow-neon-magenta">
          {/* Glass dome with mini capsules */}
          <div className="relative mx-auto h-40 w-40 overflow-hidden rounded-full border-2 border-white/10 bg-gradient-to-b from-white/5 to-transparent">
            <div className={`absolute inset-0 flex flex-wrap items-center justify-center gap-1 p-3 transition-transform duration-500 ${phase === "cranking" ? "animate-shake" : ""}`}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-5 w-5 rounded-full bg-gradient-to-br ${capsuleColors[i % capsuleColors.length]} opacity-80`}
                />
              ))}
            </div>
            {/* Glass shine */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/20 via-transparent to-transparent" />
          </div>

          {/* Crank handle area */}
          <div className="mt-4 flex justify-center">
            <button
              onClick={roll}
              disabled={phase !== "idle" && phase !== "result"}
              className="group relative"
            >
              {/* Handle base */}
              <div className="flex items-center gap-2">
                <div className="h-3 w-12 rounded bg-gray-600" />
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-full border-2 border-neon-magenta bg-gradient-to-br from-neon-magenta/30 to-neon-magenta/10 text-2xl font-bold text-neon-magenta shadow-neon-magenta transition-all
                    ${phase === "idle" || phase === "result" ? "hover:scale-110 active:rotate-180 active:scale-90 cursor-pointer" : "opacity-50"}
                    ${phase === "cranking" ? "animate-spin" : ""}
                  `}
                >
                  ◎
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Machine base / output slot */}
        <div className="w-64 rounded-b-2xl border-2 border-t-0 border-neon-magenta/20 bg-dark-card px-6 py-3">
          <div className="mx-auto h-10 w-20 rounded-b-xl border-2 border-t-0 border-gray-600 bg-black/50" />
        </div>

        {/* Capsule animation area */}
        <div className="relative h-32 w-full">
          {(phase === "dropping" || phase === "opening" || phase === "result") && (
            <div
              className={`absolute left-1/2 -translate-x-1/2 transition-all duration-700 ease-out
                ${phase === "dropping" ? "top-0 scale-100" : "top-4 scale-100"}
              `}
            >
              {phase === "dropping" && (
                <div className={`h-16 w-16 rounded-full bg-gradient-to-br ${capsuleColor} shadow-lg animate-bounce`}>
                  <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-white/30" />
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 via-transparent to-transparent" />
                </div>
              )}

              {(phase === "opening") && (
                <div className="flex flex-col items-center gap-2">
                  {/* Split capsule top */}
                  <div className={`h-8 w-16 rounded-t-full bg-gradient-to-br ${capsuleColor} opacity-80 animate-capsule-open-top`} />
                  {/* Light burst */}
                  <div className={`h-4 w-4 rounded-full ${rc?.bg ? `bg-gradient-to-br ${rc.bg}` : "bg-white"} animate-ping`} />
                  {/* Split capsule bottom */}
                  <div className={`h-8 w-16 rounded-b-full bg-gradient-to-br ${capsuleColor} opacity-60 animate-capsule-open-bottom`} />
                </div>
              )}

              {phase === "result" && rc && result && (
                <div className="animate-fade-in text-center">
                  <div className={`mb-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${rc.color} ${rc.glow} border border-current`}>
                    {rc.label}
                  </div>
                  <div className={`rounded-2xl border bg-dark-card p-5 ${
                    result.rank === "SSR"
                      ? "border-pink-400/50 shadow-[0_0_20px_#f472b6aa]"
                      : result.rank === "SR"
                        ? "border-yellow-400/40 shadow-[0_0_15px_#facc1566]"
                        : result.rank === "R"
                          ? "border-blue-400/30 shadow-[0_0_10px_#60a5fa44]"
                          : "border-gray-600/30"
                  }`}>
                    <p className="text-lg font-bold leading-relaxed">{result.text}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Roll button */}
      <div className="text-center">
        <button
          onClick={roll}
          disabled={phase !== "idle" && phase !== "result"}
          className={`rounded-xl border-2 border-neon-magenta px-8 py-3 text-lg font-bold text-neon-magenta shadow-neon-magenta transition-all
            ${phase === "idle" || phase === "result" ? "hover:bg-neon-magenta/10 active:scale-95" : "opacity-40 cursor-not-allowed"}
          `}
        >
          {phase === "idle" ? "ガチャを回す" : phase === "result" ? "もう一回回す" : "ガチャ中…"}
        </button>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-gray-500">履歴</h2>
          <div className="space-y-1">
            {history.map((item, i) => {
              const r = rankConfig[item.rank];
              return (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className={`w-8 text-xs font-bold ${r.color}`}>{r.label}</span>
                  <span className="text-gray-400">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
