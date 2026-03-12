"use client";

import { NeonButton } from "@/components/ui/neon-button";

type Props = {
  thiefName: string;
  onConfirm: () => void;
};

export function ThiefReveal({ thiefName, onConfirm }: Props) {
  return (
    <div className="animate-fade-in flex flex-col items-center space-y-8 py-12">
      <p className="text-xl text-gray-400">この画面を1人だけ見てください</p>
      <p className="text-4xl font-bold text-neon-magenta text-glow-magenta">
        あなたが酒泥棒です
      </p>
      <p className="text-5xl font-bold">{thiefName}</p>
      <p className="text-gray-400">3分間、バレないように飲み切ってください！</p>
      <NeonButton color="magenta" onClick={onConfirm}>
        確認した
      </NeonButton>
    </div>
  );
}
