import Link from "next/link";
import { NeonCard } from "@/components/ui/neon-card";
import { CreateRoom } from "@/components/destiny-quiz/create-room";
import { JoinRoom } from "@/components/destiny-quiz/join-room";

export default function DestinyQuizPage() {
  return (
    <div className="animate-fade-in space-y-8">
      <Link href="/" className="mb-4 inline-block text-gray-500 hover:text-white transition-colors">
        ← ゲーム選択に戻る
      </Link>
      <h2 className="text-center text-3xl font-bold text-neon-cyan text-glow-cyan">
        ディスティニークイズ
      </h2>

      <NeonCard color="cyan">
        <h3 className="mb-4 text-xl font-bold text-neon-cyan">ルームを作成</h3>
        <CreateRoom />
      </NeonCard>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-700" />
        <span className="text-gray-500">または</span>
        <div className="h-px flex-1 bg-gray-700" />
      </div>

      <NeonCard color="cyan">
        <h3 className="mb-4 text-xl font-bold text-neon-cyan">ルームに参加</h3>
        <JoinRoom />
      </NeonCard>
    </div>
  );
}
