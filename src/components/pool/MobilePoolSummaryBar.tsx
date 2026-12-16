"use client";

import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { usePoolStore } from "@/context/PoolContext";
import { computePoolBillSplit } from "@/lib/pool/bill-splitter";
import { formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { Button } from "@/components/ui/Button";

interface MobilePoolSummaryBarProps {
  pool: PoolDropWindow;
  onCheckoutClick: () => void;
}

export function MobilePoolSummaryBar({
  pool,
  onCheckoutClick,
}: MobilePoolSummaryBarProps) {
  const { paidStudentIdsByPool } = usePoolStore();

  if (pool.checkoutState?.isCheckedOut) {
    return null;
  }

  const split = computePoolBillSplit(
    pool,
    paidStudentIdsByPool[pool.id] ?? []
  );

  return (
    <div className="fixed inset-x-0 bottom-[60px] z-30 border-t border-[#ECE7E2] bg-white/95 px-4 py-2.5 backdrop-blur-md shadow-[0_-6px_20px_-6px_rgba(27,30,36,0.12)] lg:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-sm font-extrabold text-[#1B1E24]">
              {formatINR(split.totalPoolPayableINR)}
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#E8F8F1] px-2 py-0.5 text-[10px] font-bold text-[#147A53]">
              <Sparkles className="h-2.5 w-2.5" />
              Saved {formatINR(split.totalSquadSavingsINR)}
            </span>
          </div>
          <p className="truncate text-[11px] text-[#535665]">
            {pool.participants.length} hostellers • {pool.couponCode}
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={split.totalPoolFoodINR <= 0}
          onClick={onCheckoutClick}
          className="shrink-0"
        >
          <span>Split &amp; Pay</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
