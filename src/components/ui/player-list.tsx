import { Player, NeonColor } from "@/types";

const borderClasses: Record<NeonColor, string> = {
  cyan: "border-neon-cyan/30",
  magenta: "border-neon-magenta/30",
  purple: "border-neon-purple/30",
};

type Props = {
  players: Player[];
  color: NeonColor;
};

export function PlayerList({ players, color }: Props) {
  return (
    <ul className="space-y-2">
      {players.map((p) => (
        <li
          key={p.id}
          className={`rounded-lg border bg-dark-card px-4 py-2 text-lg ${borderClasses[color]}`}
        >
          {p.name}
        </li>
      ))}
    </ul>
  );
}
