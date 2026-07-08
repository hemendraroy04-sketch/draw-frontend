import { cn } from "../../lib/cn";
import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "accent" | "guessed" | "muted";
  className?: string;
}

const variants = {
  primary: "bg-primary/15 text-primary-dark border-primary/30 font-display",
  secondary: "bg-secondary/40 text-secondary-dark border-secondary font-display",
  accent: "bg-accent/40 text-accent-dark border-accent font-display",
  guessed: "bg-guessed-muted text-guessed border-guessed/40 font-display",
  muted: "bg-surface text-muted border-border",
};

export function Badge({ children, variant = "muted", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
