import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "gain" | "loss" | "neutral" | "info";
}

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold",
        {
          "bg-emerald-500/15 text-emerald-400": variant === "gain",
          "bg-red-500/15 text-red-400": variant === "loss",
          "bg-gray-700 text-gray-300": variant === "neutral",
          "bg-blue-500/15 text-blue-400": variant === "info",
        },
        className
      )}
      {...props}
    />
  );
}
