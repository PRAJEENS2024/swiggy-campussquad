"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { useDemoTour } from "@/context/DemoTourContext";
import { cn } from "@/lib/utils";

interface DemoResetButtonProps {
  compact?: boolean;
  className?: string;
}

export function DemoResetButton({
  compact = false,
  className,
}: DemoResetButtonProps) {
  const { isResetting, resetDemoEnvironment } = useDemoTour();

  return (
    <button
      type="button"
      disabled={isResetting}
      onClick={() => void resetDemoEnvironment()}
      title="Reset seeded pools, squad outings, and Swiggy MCP sandbox state"
      aria-label="Reset demo environment"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7E2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#535665] transition hover:border-[#FC8019]/50 hover:text-[#1B1E24] disabled:opacity-50 cursor-pointer",
        className
      )}
    >
      <RotateCcw
        className={cn("h-3.5 w-3.5 text-[#FC8019]", isResetting && "animate-spin")}
      />
      {!compact && <span>{isResetting ? "Resetting..." : "Reset Demo"}</span>}
    </button>
  );
}
