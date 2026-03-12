import { InputHTMLAttributes } from "react";
import { NeonColor } from "@/types";

const borderColors: Record<NeonColor, string> = {
  cyan: "border-neon-cyan/50 focus:border-neon-cyan focus:shadow-neon-cyan",
  magenta: "border-neon-magenta/50 focus:border-neon-magenta focus:shadow-neon-magenta",
  purple: "border-neon-purple/50 focus:border-neon-purple focus:shadow-neon-purple",
};

type Props = InputHTMLAttributes<HTMLInputElement> & {
  color: NeonColor;
};

export function NeonInput({ color, className = "", ...props }: Props) {
  return (
    <input
      className={`w-full rounded-xl border bg-transparent px-4 py-3 text-lg text-white
        outline-none transition-all placeholder:text-gray-500
        ${borderColors[color]} ${className}`}
      {...props}
    />
  );
}
