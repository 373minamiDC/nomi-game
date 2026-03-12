"use client";

import { Timer } from "@/components/ui/timer";

type Props = {
  onComplete: () => void;
};

export function TimerPhase({ onComplete }: Props) {
  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-12">
      <h2 className="text-2xl font-bold text-neon-magenta text-glow-magenta">
        話し合いタイム
      </h2>
      <Timer seconds={180} color="magenta" onComplete={onComplete} />
      <p className="text-gray-400">泥棒はバレないように飲み切れ！</p>
    </div>
  );
}
