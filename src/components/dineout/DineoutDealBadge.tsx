"use client";

import React from "react";
import { Percent, Sparkles } from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import type { PerHeadCostBreakdown } from "@/types/dineout";

export function DineoutDealBadge({
  discountPercent,
  dineCashCreditINR,
  className,
}: {
  discountPercent: number;
  dineCashCreditINR?: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <span className="inline-flex items-center gap-1 rounded-full bg-[#6C47FF] px-2.5 py-0.5 text-[11px] font-bold text-white">
        <Percent className="h-3 w-3" />
        Dineout {discountPercent}% OFF
      </span>
      {dineCashCreditINR && dineCashCreditINR > 0 ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#1BA672]/30 bg-[#E8F8F1] px-2 py-0.5 text-[10px] font-bold text-[#147A53]">
          <Sparkles className="h-2.5 w-2.5" />
          +{formatINR(dineCashCreditINR)} DineCash
        </span>
      ) : null}
    </div>
  );
}

export function PerHeadSavingsPill({
  breakdown,
  className,
}: {
  breakdown: PerHeadCostBreakdown;
  className?: string;
}) {
  const withinBudget = breakdown.budgetStatus === "Within Budget";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs",
        withinBudget
          ? "border-[#1BA672]/30 bg-[#E8F8F1]/80 text-[#147A53]"
          : "border-amber-300 bg-amber-50 text-amber-800",
        className
      )}
    >
      <span className="font-display text-sm font-extrabold">
        {formatINR(breakdown.netPerHeadINR)}/head
      </span>
      <span className="text-[11px] line-through opacity-65">
        {formatINR(breakdown.regularWalkInPerHeadINR)}
      </span>
      <span className="rounded-md bg-white/80 px-1.5 py-0.5 text-[10px] font-bold">
        {breakdown.budgetStatus}
      </span>
    </div>
  );
}
