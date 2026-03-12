import { NeonColor } from "@/types";

const borderColors: Record<NeonColor, string> = {
  cyan: "border-neon-cyan/30 shadow-neon-cyan",
  magenta: "border-neon-magenta/30 shadow-neon-magenta",
  purple: "border-neon-purple/30 shadow-neon-purple",
};

type Props = {
  color: NeonColor;
  children: React.ReactNode;
  className?: string;
};

export function NeonCard({ color, children, className = "" }: Props) {
  return (
    <div
      className={`rounded-2xl border bg-dark-card p-6 ${borderColors[color]} ${className}`}
    >
      {children}
    </div>
  );
}
