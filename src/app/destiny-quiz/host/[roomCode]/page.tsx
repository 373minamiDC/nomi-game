"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { WaitingRoom } from "@/components/destiny-quiz/waiting-room";
import { QuestionSelect } from "@/components/destiny-quiz/question-select";
import { AnswerReveal } from "@/components/destiny-quiz/answer-reveal";
import { DestinyResult } from "@/components/destiny-quiz/destiny-result";
import { NeonButton } from "@/components/ui/neon-button";
import {
  subscribeToPlayers,
  getPlayersInRoom,
  setRoomQuestion,
  updateRoomStatus,
  resetPlayerAnswers,
} from "@/lib/room";

type Phase = "waiting" | "question" | "answering" | "reveal" | "result";
type PlayerData = { id: string; name: string; answer: string | null };

export default function HostPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const roomCode = params.roomCode as string;
  const roomId = searchParams.get("roomId")!;

  const [phase, setPhase] = useState<Phase>("waiting");
  const [players, setPlayers] = useState<PlayerData[]>([]);
  const [question, setQuestion] = useState("");

  useEffect(() => {
    getPlayersInRoom(roomId).then(setPlayers);
    const channel = subscribeToPlayers(roomId, setPlayers);
    return () => {
      channel.unsubscribe();
    };
  }, [roomId]);

  function handleStart() {
    setPhase("question");
  }

  async function handleSelectQuestion(q: string) {
    setQuestion(q);
    await setRoomQuestion(roomId, q);
    setPhase("answering");
  }

  const answeredCount = players.filter((p) => p.answer).length;
  const allAnswered = players.length > 0 && answeredCount === players.length;

  async function handleReveal() {
    await updateRoomStatus(roomId, "revealed");
    setPhase("reveal");
  }

  function handleShowResult() {
    setPhase("result");
  }

  async function handleNextRound() {
    await resetPlayerAnswers(roomId);
    await updateRoomStatus(roomId, "waiting");
    setPlayers((prev) => prev.map((p) => ({ ...p, answer: null })));
    setPhase("question");
  }

  function handleEnd() {
    router.push("/destiny-quiz");
  }

  return (
    <div>
      {phase === "waiting" && (
        <WaitingRoom
          roomCode={roomCode}
          players={players}
          onStart={handleStart}
        />
      )}
      {phase === "question" && (
        <QuestionSelect onSelect={handleSelectQuestion} />
      )}
      {phase === "answering" && (
        <div className="animate-fade-in space-y-6 text-center">
          <div className="rounded-2xl border border-neon-cyan/30 bg-dark-card p-6 shadow-neon-cyan">
            <p className="text-xl font-bold text-neon-cyan">{question}</p>
          </div>
          <p className="text-2xl font-bold">
            {answeredCount} / {players.length} 回答済み
          </p>
          <NeonButton
            color="cyan"
            className="w-full"
            disabled={!allAnswered}
            onClick={handleReveal}
          >
            {allAnswered ? "オープン！" : "回答を待っています..."}
          </NeonButton>
        </div>
      )}
      {phase === "reveal" && (
        <div className="space-y-6">
          <AnswerReveal question={question} players={players} />
          <NeonButton color="cyan" className="w-full" onClick={handleShowResult}>
            結果を見る
          </NeonButton>
        </div>
      )}
      {phase === "result" && (
        <DestinyResult
          players={players}
          onNextRound={handleNextRound}
          onEnd={handleEnd}
        />
      )}
    </div>
  );
}
