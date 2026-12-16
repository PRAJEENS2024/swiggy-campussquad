import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "veg"
  | "non-veg"
  | "egg"
  | "jain"
  | "savings"
  | "mcp-live"
  | "mcp-sandbox"
  | "dineout"
  | "orange"
  | "neutral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  veg: "bg-[#E8F8F1] text-[#147A53] border-[#1BA672]/25",
  "non-veg": "bg-[#FFF0EE] text-[#C8372D] border-[#C8372D]/20",
  egg: "bg-[#FFF8E6] text-[#A86A00] border-[#D99B26]/25",
  jain: "bg-[#EAF6FF] text-[#0E6BA8] border-[#0E6BA8]/20",
  savings: "bg-[#E8F8F1] text-[#1BA672] border-[#1BA672]/25",
  "mcp-live": "bg-[#E8F8F1] text-[#147A53] border-[#1BA672]/35",
  "mcp-sandbox": "bg-[#F1EDFF] text-[#6C47FF] border-[#6C47FF]/25",
  dineout: "bg-[#F1EDFF] text-[#6C47FF] border-[#6C47FF]/25",
  orange: "bg-[#FFF1E6] text-[#D86304] border-[#FC8019]/25",
  neutral: "bg-[#1B1E24]/5 text-[#535665] border-[#ECE7E2]",
};

function DietaryMarker({ variant }: { variant: BadgeVariant }) {
  if (variant === "veg" || variant === "jain") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-3 w-3 items-center justify-center rounded-[3px] border border-[#1BA672] bg-white"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#1BA672]" />
      </span>
    );
  }
  if (variant === "non-veg") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-3 w-3 items-center justify-center rounded-[3px] border border-[#C8372D] bg-white"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#C8372D]" />
      </span>
    );
  }
  if (variant === "egg") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-3 w-3 items-center justify-center rounded-[3px] border border-[#D99B26] bg-white"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#D99B26]" />
      </span>
    );
  }
  if (variant === "mcp-live") {
    return (
      <span
        aria-hidden="true"
        className="h-2 w-2 rounded-full bg-[#1BA672] animate-pulse-soft"
      />
    );
  }
  return null;
}

export function Badge({
  className,
  variant = "neutral",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-5 whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      <DietaryMarker variant={variant} />
      {children}
    </span>
  );
}
