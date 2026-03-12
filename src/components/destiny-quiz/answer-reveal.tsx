"use client";

type PlayerAnswer = { id: string; name: string; answer: string | null };

type Props = {
  question: string;
  players: PlayerAnswer[];
};

export function AnswerReveal({ question, players }: Props) {
  return (
    <div className="animate-fade-in space-y-6">
      <div className="rounded-2xl border border-neon-cyan/30 bg-dark-card p-6 text-center shadow-neon-cyan">
        <p className="text-xl font-bold text-neon-cyan">{question}</p>
      </div>
      <div className="space-y-3">
        {players.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-neon-cyan/30 bg-dark-card px-4 py-3"
          >
            <p className="text-sm text-gray-400">{p.name}</p>
            <p className="text-xl font-bold">{p.answer || "未回答"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
