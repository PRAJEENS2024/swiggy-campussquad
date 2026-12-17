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
  veg: "bg-[#E5F8F0] text-[#008756] border-[#00A86B]/25",
  "non-veg": "bg-[#FFF0EE] text-[#C8372D] border-[#C8372D]/20",
  egg: "bg-[#FFF8E6] text-[#A86A00] border-[#D99B26]/25",
  jain: "bg-[#EAF6FF] text-[#0E6BA8] border-[#0E6BA8]/20",
  savings: "bg-[#E5F8F0] text-[#008756] border-[#00A86B]/25",
  "mcp-live": "bg-[#E5F8F0] text-[#008756] border-[#00A86B]/35",
  "mcp-sandbox": "bg-[#EFEBFD] text-[#5B3DF5] border-[#5B3DF5]/25",
  dineout: "bg-[#EFEBFD] text-[#5B3DF5] border-[#5B3DF5]/25",
  orange: "bg-[#FFF1E8] text-[#E64500] border-[#FF5200]/25",
  neutral: "bg-[#0F1117]/5 text-[#535665] border-[#0F1117]/10",
};

function DietaryMarker({ variant }: { variant: BadgeVariant }) {
  if (variant === "veg" || variant === "jain") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-3 w-3 items-center justify-center rounded-[3px] border border-[#00A86B] bg-white"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#00A86B]" />
      </span>
    );
  }
  if (variant === "non-veg") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-3 w-3 items-center justify-center rounded-[3px] border border-[#C8372D] bg-white"
      >
        <span className="h-0 w-0 border-l-[3px] border-r-[3px] border-b-[5px] border-l-transparent border-r-transparent border-b-[#C8372D]" />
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
        className="h-2 w-2 rounded-full bg-[#00A86B] animate-pulse-soft"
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
