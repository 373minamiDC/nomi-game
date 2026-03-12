import { ButtonHTMLAttributes } from "react";
import { NeonColor } from "@/types";

const colorStyles: Record<NeonColor, string> = {
  cyan: "border-neon-cyan text-neon-cyan shadow-neon-cyan hover:bg-neon-cyan/10",
  magenta: "border-neon-magenta text-neon-magenta shadow-neon-magenta hover:bg-neon-magenta/10",
  purple: "border-neon-purple text-neon-purple shadow-neon-purple hover:bg-neon-purple/10",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  color: NeonColor;
};

export function NeonButton({ color, className = "", children, ...props }: Props) {
  return (
    <button
      className={`rounded-xl border-2 px-6 py-3 text-lg font-bold transition-all
        disabled:opacity-40 disabled:cursor-not-allowed
        ${colorStyles[color]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
