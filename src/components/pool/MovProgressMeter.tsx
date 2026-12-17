"use client";

import React from "react";
import { motion } from "framer-motion";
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
        <div className="flex items-center gap-1.5 font-extrabold text-[#0F1117]">
          <Sparkles className="h-3.5 w-3.5 text-[#FF5200]" />
          <span>Batch Cart: {formatINR(mov.currentBatchValueINR)}</span>
        </div>

        {mov.nextTier ? (
          <span className="font-semibold text-[#FF5200]">
            Add {formatINR(mov.amountToNextTierINR)} to unlock{" "}
            <strong className="text-[#008756]">{mov.nextTier.badgeText}</strong>
          </span>
        ) : (
          <span className="font-bold text-[#00A86B]">
            All 4 Mega Pool Tiers Unlocked!
          </span>
        )}
      </div>

      {/* Animated Shimmer Swiggy Flame -> Emerald Bar */}
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#FFF1E8]">
        <motion.div
          initial={false}
          animate={{ width: `${mov.overallProgressPercent}%` }}
          transition={{ type: "spring", stiffness: 220, damping: 24 }}
          className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#FF5200] via-[#FF7A1A] to-[#00A86B]"
        >
          <div className="animate-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        </motion.div>
      </div>

      {/* Visual Tier Markers with Celebration Glow */}
      {!compact && (
        <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4">
          {mov.tiers.map((tier) => (
            <motion.div
              key={tier.id}
              animate={tier.unlocked ? { scale: [1, 1.02, 1] } : undefined}
              transition={{ duration: 0.35 }}
              className={cn(
                "rounded-2xl border px-3 py-2.5 transition-all",
                tier.unlocked
                  ? "border-[#00A86B]/40 bg-gradient-to-br from-[#E5F8F0] to-white shadow-[0_6px_16px_-6px_rgba(0,168,107,0.3)]"
                  : "border-[#0F1117]/8 bg-white"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-bold text-[#0F1117]">
                  {formatINR(tier.thresholdINR)}
                </span>
                {tier.unlocked ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00A86B]" />
                ) : (
                  <Lock className="h-3 w-3 text-[#535665]/60" />
                )}
              </div>
              <p
                className={cn(
                  "mt-0.5 text-[11px] font-extrabold",
                  tier.unlocked ? "text-[#008756]" : "text-[#535665]"
                )}
              >
                {tier.badgeText}
              </p>
              <p className="text-[10px] text-[#535665] line-clamp-1">
                {tier.title}
              </p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
