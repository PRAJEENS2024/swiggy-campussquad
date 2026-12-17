"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "dineout"
  | "savings"
  | "secondary"
  | "glass"
  | "outline"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "ref" | "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "btn-shine bg-gradient-to-r from-[#FF5200] via-[#FF681A] to-[#FF7A1A] text-white shadow-[0_12px_28px_-6px_rgba(255,82,0,0.42)] hover:brightness-[1.04]",
  dineout:
    "btn-shine bg-gradient-to-r from-[#5B3DF5] to-[#7C3AED] text-white shadow-[0_12px_28px_-6px_rgba(91,61,245,0.38)] hover:brightness-[1.06]",
  savings:
    "btn-shine bg-gradient-to-r from-[#00A86B] to-[#059669] text-white shadow-[0_10px_22px_-6px_rgba(0,168,107,0.35)] hover:brightness-[1.04]",
  secondary:
    "bg-[#0F1117] text-white border border-white/10 hover:bg-[#1A1E29] shadow-sm",
  glass:
    "border border-white/18 bg-white/10 text-white backdrop-blur-md hover:bg-white/18 hover:border-white/30 shadow-sm",
  outline:
    "border border-[#0F1117]/12 bg-white text-[#0F1117] hover:border-[#FF5200]/45 hover:bg-[#FFF7F2] shadow-[0_1px_2px_rgba(15,17,23,0.04)]",
  ghost:
    "bg-transparent text-[#535665] hover:bg-[#0F1117]/5 hover:text-[#0F1117]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3.5 text-xs rounded-xl gap-1.5",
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
    const isDisabled = Boolean(disabled || isLoading);

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        whileHover={isDisabled ? undefined : { y: -1 }}
        transition={{ type: "spring", stiffness: 420, damping: 24 }}
        className={cn(
          "inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap",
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
      </motion.button>
    );
  }
);

Button.displayName = "Button";
