import Link from "next/link";
import { NeonCard } from "@/components/ui/neon-card";
import { NeonColor } from "@/types";

const games: { href: string; title: string; description: string; color: NeonColor }[] = [
  {
    href: "/sake-thief",
    title: "酒泥棒",
    description: "バレずに飲み切れ！犯人を探し出せ！",
    color: "magenta",
  },
  {
    href: "/destiny-quiz",
    title: "ディスティニークイズ",
    description: "全員の回答が一致したら運命！",
    color: "cyan",
  },
  {
    href: "/positive-return",
    title: "ポジティブリターンチャレンジ",
    description: "悪口をポジティブに返せ！",
    color: "purple",
  },
];

export default function TopPage() {
  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-center text-4xl font-bold text-glow-cyan text-neon-cyan">
        飲みゲー
      </h1>
      <p className="text-center text-gray-400">ゲームを選んでスタート！</p>
      <div className="space-y-4">
        {games.map((g) => (
          <Link key={g.href} href={g.href}>
            <NeonCard color={g.color} className="block transition-transform hover:scale-[1.02] active:scale-95 mb-4">
              <h2 className="text-2xl font-bold">{g.title}</h2>
              <p className="mt-1 text-gray-400">{g.description}</p>
            </NeonCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
