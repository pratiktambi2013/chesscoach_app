import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}

const variantClass: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-slateboard-800 text-ivory-50 hover:bg-slateboard-700 focus-visible:ring-slateboard-400",
  secondary:
    "bg-wood-500 text-ivory-50 hover:bg-wood-600 focus-visible:ring-wood-300",
  ghost:
    "bg-transparent text-slateboard-800 hover:bg-slateboard-100 focus-visible:ring-slateboard-300",
  danger:
    "bg-red-700 text-white hover:bg-red-600 focus-visible:ring-red-400",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", type = "button", ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50",
          variantClass[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";