"use client";

import { useState, useEffect } from "react";
import { NeonColor } from "@/types";

type Props = {
  seconds: number;
  color: NeonColor;
  onComplete: () => void;
};

const glowClasses: Record<NeonColor, string> = {
  cyan: "text-glow-cyan text-neon-cyan",
  magenta: "text-glow-magenta text-neon-magenta",
  purple: "text-glow-purple text-neon-purple",
};

export function Timer({ seconds, color, onComplete }: Props) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) {
      onComplete();
      return;
    }
    const id = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [remaining, onComplete]);

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const display = `${minutes}:${secs.toString().padStart(2, "0")}`;

  return (
    <div className={`text-center text-7xl font-bold ${glowClasses[color]} ${remaining <= 10 ? "animate-pulse-neon" : ""}`}>
      {display}
    </div>
  );
}
