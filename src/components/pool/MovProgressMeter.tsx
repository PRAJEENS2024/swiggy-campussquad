"use client";

import React from "react";
import { CheckCircle2, Lock, Sparkles } from "lucide-react";
import { evaluateMovProgress } from "@/lib/pool/mov-engine";
import { cn, formatINR } from "@/lib/utils";

interface MovProgressMeterProps {
  currentBatchValueINR: number;
  compact?: boolean;
  className?: string;
}

export function MovProgressMeter({
  currentBatchValueINR,
  compact = false,
  className,
}: MovProgressMeterProps) {
  const mov = evaluateMovProgress(currentBatchValueINR);

  return (
    <div className={cn("space-y-2.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-bold text-[#1B1E24]">
          <Sparkles className="h-3.5 w-3.5 text-[#FC8019]" />
          <span>
            Batch Cart: {formatINR(mov.currentBatchValueINR)}
          </span>
        </div>

        {mov.nextTier ? (
          <span className="font-semibold text-[#FC8019]">
            Add {formatINR(mov.amountToNextTierINR)} to unlock{" "}
            <strong className="text-[#1BA672]">{mov.nextTier.badgeText}</strong>
          </span>
        ) : (
          <span className="font-bold text-[#1BA672]">
            All 4 Mega Pool Tiers Unlocked!
          </span>
        )}
      </div>

      {/* Animated Swiggy Orange -> Savings Green Bar */}
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#FFF1E6]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#FC8019] via-[#FF9933] to-[#1BA672] transition-all duration-500 ease-out"
          style={{ width: `${mov.overallProgressPercent}%` }}
        />
      </div>

      {/* Visual Tier Markers */}
      {!compact && (
        <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
          {mov.tiers.map((tier) => (
            <div
              key={tier.id}
              className={cn(
                "rounded-xl border px-2.5 py-2 transition-all",
                tier.unlocked
                  ? "border-[#1BA672]/35 bg-[#E8F8F1]/80"
                  : "border-[#ECE7E2] bg-white"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-bold text-[#1B1E24]">
                  {formatINR(tier.thresholdINR)}
                </span>
                {tier.unlocked ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1BA672]" />
                ) : (
                  <Lock className="h-3 w-3 text-[#535665]/60" />
                )}
              </div>
              <p
                className={cn(
                  "mt-0.5 text-[11px] font-bold",
                  tier.unlocked ? "text-[#147A53]" : "text-[#535665]"
                )}
              >
                {tier.badgeText}
              </p>
              <p className="text-[10px] text-[#535665] line-clamp-1">
                {tier.title}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
