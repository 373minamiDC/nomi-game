"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { findRoomByCode, joinRoom } from "@/lib/room";

export function JoinRoom() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleJoin() {
    if (!code.trim() || !name.trim()) return;
    setLoading(true);
    setError("");
    try {
      const room = await findRoomByCode(code.trim());
      const player = await joinRoom(room.id, name.trim());
      localStorage.setItem("playerId", player.id);
      localStorage.setItem("playerName", name.trim());
      router.push(`/destiny-quiz/play/${room.code}?roomId=${room.id}`);
    } catch (e) {
      setError("ルームが見つかりません");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <NeonInput
        color="cyan"
        placeholder="ルームコード（4桁）"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        maxLength={4}
      />
      <NeonInput
        color="cyan"
        placeholder="あなたの名前"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      {error && <p className="text-red-400 text-center">{error}</p>}
      <NeonButton
        color="cyan"
        className="w-full"
        onClick={handleJoin}
        disabled={!code.trim() || !name.trim() || loading}
      >
        {loading ? "参加中..." : "ルームに参加"}
      </NeonButton>
    </div>
  );
}
