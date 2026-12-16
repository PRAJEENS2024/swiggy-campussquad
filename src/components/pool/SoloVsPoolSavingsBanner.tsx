"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Sparkles, TrendingDown } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { usePoolStore } from "@/context/PoolContext";
import { computePoolBillSplit } from "@/lib/pool/bill-splitter";
import { formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface SoloVsPoolSavingsBannerProps {
  pool: PoolDropWindow;
}

export function SoloVsPoolSavingsBanner({
  pool,
}: SoloVsPoolSavingsBannerProps) {
  const { student } = useCampus();
  const { paidStudentIdsByPool } = usePoolStore();

  const split = computePoolBillSplit(
    pool,
    paidStudentIdsByPool[pool.id] ?? []
  );

  const myShare = split.shares.find((s) => s.studentId === student.id);
  const showPersonal = Boolean(myShare && myShare.itemSubtotalINR > 0);

  const soloTotal = showPersonal
    ? myShare!.soloEquivalentINR
    : split.totalSoloEquivalentINR;
  const poolTotal = showPersonal
    ? myShare!.netPayableINR
    : split.totalPoolPayableINR;
  const savedAmount = showPersonal
    ? myShare!.savingsVsSoloINR
    : split.totalSquadSavingsINR;
  const savedPercent = showPersonal
    ? myShare!.savingsPercent
    : split.aggregateComparison.savingsPercent;

  return (
    <Card className="overflow-hidden border-[#1BA672]/35 bg-gradient-to-r from-[#E8F8F1] via-white to-[#FFF7F2] p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="savings">
              <TrendingDown className="h-3 w-3" />
              {showPersonal ? `Your Savings (${student.name})` : "Total Squad Savings"}
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#147A53]">
              <Sparkles className="h-3.5 w-3.5" />
              {savedPercent}% cheaper than solo
            </span>
          </div>

          <h3 className="font-display text-xl font-extrabold text-[#1B1E24]">
            Saving {formatINR(savedAmount)} inside this Hostel Pool-Drop
          </h3>

          <p className="text-xs text-[#535665]">
            Eliminates ₹25 small-cart fee + ₹35 solo delivery fee and unlocks{" "}
            <strong className="text-[#1B1E24]">{pool.couponCode}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-2xl border border-[#ECE7E2] bg-white px-4 py-2.5 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#535665]">
              Solo Swiggy Cost
            </p>
            <p className="mt-0.5 font-display text-lg font-extrabold text-[#535665] line-through">
              {formatINR(soloTotal)}
            </p>
          </div>

          <ArrowRight className="h-4 w-4 text-[#1BA672]" />

          <div className="rounded-2xl border border-[#1BA672] bg-[#1BA672] px-4 py-2.5 text-center text-white shadow-sm">
            <p className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/90">
              <CheckCircle2 className="h-3 w-3" />
              Pool-Drop Cost
            </p>
            <p className="mt-0.5 font-display text-lg font-extrabold">
              {formatINR(poolTotal)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
