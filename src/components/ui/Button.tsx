import React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "dineout"
  | "savings"
  | "secondary"
  | "outline"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#FC8019] text-white hover:bg-[#E56F0C] shadow-[0_10px_26px_-6px_rgba(252,128,25,0.36)] active:scale-[0.98]",
  dineout:
    "bg-[#6C47FF] text-white hover:bg-[#5835E8] shadow-[0_10px_26px_-6px_rgba(108,71,255,0.34)] active:scale-[0.98]",
  savings:
    "bg-[#1BA672] text-white hover:bg-[#169162] shadow-sm active:scale-[0.98]",
  secondary:
    "bg-[#1B1E24] text-white hover:bg-[#2A2E37] shadow-sm active:scale-[0.98]",
  outline:
    "border border-[#ECE7E2] bg-white text-[#1B1E24] hover:border-[#FC8019]/50 hover:bg-[#FFF7F2]",
  ghost:
    "bg-transparent text-[#535665] hover:bg-[#1B1E24]/5 hover:text-[#1B1E24]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-base rounded-2xl gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019]/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
