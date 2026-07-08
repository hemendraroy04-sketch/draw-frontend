import { cn } from "../../lib/cn";
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "sm" | "md" | "lg";
}

const variants = {
  primary:
    "bg-primary hover:bg-primary-dark text-primary-foreground shadow-lg shadow-primary/20 font-display font-semibold",
  secondary:
    "bg-secondary/35 hover:bg-secondary/55 text-secondary-dark border border-secondary font-display font-semibold",
  ghost: "bg-transparent hover:bg-accent/20 text-text font-display",
  danger:
    "bg-danger-muted hover:bg-danger/15 text-danger border border-danger/30 font-display",
  accent:
    "bg-accent/30 hover:bg-accent/45 text-accent-dark border border-accent font-display font-semibold",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3 text-base",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
