"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { submitAnswer } from "@/lib/room";

type Props = {
  playerId: string;
  question: string;
  onSubmitted: () => void;
};

export function AnswerInput({ playerId, question, onSubmitted }: Props) {
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!answer.trim()) return;
    setLoading(true);
    await submitAnswer(playerId, answer.trim());
    onSubmitted();
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-2xl border border-neon-cyan/30 bg-dark-card p-6 text-center shadow-neon-cyan">
        <p className="text-xl font-bold text-neon-cyan">{question}</p>
      </div>
      <NeonInput
        color="cyan"
        placeholder="あなたの回答を入力"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />
      <NeonButton
        color="cyan"
        className="w-full"
        disabled={!answer.trim() || loading}
        onClick={handleSubmit}
      >
        {loading ? "送信中..." : "回答する"}
      </NeonButton>
    </div>
  );
}
