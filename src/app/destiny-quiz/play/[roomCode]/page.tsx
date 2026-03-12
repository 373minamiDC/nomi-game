"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AnswerInput } from "@/components/destiny-quiz/answer-input";
import { AnswerReveal } from "@/components/destiny-quiz/answer-reveal";
import { subscribeToRoom, subscribeToPlayers, getPlayersInRoom } from "@/lib/room";

type Phase = "waiting" | "answering" | "submitted" | "revealed";
type PlayerData = { id: string; name: string; answer: string | null };

export default function PlayerPage() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get("roomId")!;

  const [playerId, setPlayerId] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("waiting");
  const [question, setQuestion] = useState("");
  const [players, setPlayers] = useState<PlayerData[]>([]);

  useEffect(() => {
    setPlayerId(localStorage.getItem("playerId"));
  }, []);

  useEffect(() => {
    const roomChannel = subscribeToRoom(roomId, (room) => {
      if (room.status === "answering" && room.current_question) {
        setQuestion(room.current_question);
        setPhase("answering");
      }
      if (room.status === "revealed") {
        getPlayersInRoom(roomId).then((p) => {
          setPlayers(p);
          setPhase("revealed");
        });
      }
      if (room.status === "waiting") {
        setPhase("waiting");
        setQuestion("");
      }
    });

    const playerChannel = subscribeToPlayers(roomId, setPlayers);

    return () => {
      roomChannel.unsubscribe();
      playerChannel.unsubscribe();
    };
  }, [roomId]);

  return (
    <div>
      {phase === "waiting" && (
        <div className="animate-fade-in py-20 text-center">
          <p className="text-2xl font-bold text-neon-cyan text-glow-cyan animate-pulse-neon">
            ホストがゲームを開始するのを待っています...
          </p>
        </div>
      )}
      {phase === "answering" && playerId && (
        <AnswerInput
          playerId={playerId}
          question={question}
          onSubmitted={() => setPhase("submitted")}
        />
      )}
      {phase === "submitted" && (
        <div className="animate-fade-in py-20 text-center">
          <p className="text-3xl font-bold text-neon-cyan">回答済み</p>
          <p className="mt-4 text-gray-400">他の人の回答を待っています...</p>
        </div>
      )}
      {phase === "revealed" && (
        <AnswerReveal question={question} players={players} />
      )}
    </div>
  );
}
