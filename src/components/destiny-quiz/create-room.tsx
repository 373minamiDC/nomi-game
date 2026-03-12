"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NeonButton } from "@/components/ui/neon-button";
import { NeonInput } from "@/components/ui/neon-input";
import { createRoom, joinRoom } from "@/lib/room";

export function CreateRoom() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const room = await createRoom();
      const player = await joinRoom(room.id, name.trim());
      localStorage.setItem("playerId", player.id);
      localStorage.setItem("playerName", name.trim());
      router.push(`/destiny-quiz/host/${room.code}?roomId=${room.id}`);
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <NeonInput
        color="cyan"
        placeholder="あなたの名前"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <NeonButton
        color="cyan"
        className="w-full"
        onClick={handleCreate}
        disabled={!name.trim() || loading}
      >
        {loading ? "作成中..." : "ルームを作成"}
      </NeonButton>
    </div>
  );
}
