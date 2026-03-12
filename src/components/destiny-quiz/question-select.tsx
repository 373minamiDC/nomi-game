"use client";

import { useState } from "react";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import presetQuestions from "@/data/destiny-questions.json";

type Props = {
  onSelect: (question: string) => void;
};

export function QuestionSelect({ onSelect }: Props) {
  const [customQuestion, setCustomQuestion] = useState("");
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="animate-fade-in space-y-6">
      <h3 className="text-center text-xl font-bold text-neon-cyan">お題を選択</h3>
      <div className="space-y-3">
        {presetQuestions.map((q, i) => (
          <NeonButton
            key={i}
            color="cyan"
            className="w-full text-left text-base"
            onClick={() => onSelect(q)}
          >
            {q}
          </NeonButton>
        ))}
      </div>
      {!showCustom ? (
        <button
          className="w-full text-center text-gray-500 underline"
          onClick={() => setShowCustom(true)}
        >
          カスタムお題を入力
        </button>
      ) : (
        <div className="space-y-3">
          <NeonInput
            color="cyan"
            placeholder="カスタムお題を入力"
            value={customQuestion}
            onChange={(e) => setCustomQuestion(e.target.value)}
          />
          <NeonButton
            color="cyan"
            className="w-full"
            disabled={!customQuestion.trim()}
            onClick={() => onSelect(customQuestion.trim())}
          >
            このお題で開始
          </NeonButton>
        </div>
      )}
    </div>
  );
}
