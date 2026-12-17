"use client";

import React from "react";
import { CheckCircle2, Receipt, Sparkles } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { ScoredDineoutVenue } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface PerHeadBillEstimatorProps {
  venue: ScoredDineoutVenue;
  partySize: number;
  budgetCapPerHeadINR: number;
}

export function PerHeadBillEstimator({
  venue,
  partySize,
  budgetCapPerHeadINR,
}: PerHeadBillEstimatorProps) {
  const b = venue.costBreakdown;

  return (
    <Card className="overflow-hidden border-[#6C47FF]/25 bg-gradient-to-br from-white via-white to-[#F1EDFF]/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Receipt className="h-4 w-4 text-[#6C47FF]" />
          <div>
            <h3 className="font-display text-base font-extrabold text-[#1B1E24]">
              Per-Head Budget Estimator
            </h3>
            <p className="text-xs text-[#535665]">
              {venue.name} • Party of {partySize}
            </p>
          </div>
        </div>
        <Badge
          variant={b.budgetStatus === "Within Budget" ? "savings" : "orange"}
        >
          <CheckCircle2 className="h-3 w-3" />
          {b.budgetStatus} (Cap {formatINR(budgetCapPerHeadINR)})
        </Badge>
      </div>

      {/* Breakdown Rows */}
      <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-[#535665]">
            Regular Walk-In Group Total ({partySize} ×{" "}
            {formatINR(b.regularWalkInPerHeadINR)})
          </span>
          <span className="font-semibold text-[#535665] line-through">
            {formatINR(b.regularGroupTotalINR)}
          </span>
        </div>

        <div className="flex justify-between text-[#6C47FF]">
          <span>
            Swiggy Dineout Instant Deal ({b.dineoutDiscountPercent}% OFF)
          </span>
          <span className="font-bold">
            -{formatINR(b.dineoutDiscountTotalINR)}
          </span>
        </div>

        <div className="flex justify-between text-[#1BA672]">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Student Rewards DineCash Credit
          </span>
          <span className="font-bold">
            -{formatINR(b.studentDineCashCreditINR)}
          </span>
        </div>

        <div className="flex justify-between border-t border-[#ECE7E2] pt-2.5 text-sm font-extrabold text-[#1B1E24]">
          <span>Net Group Payable</span>
          <span>{formatINR(b.netGroupPayableINR)}</span>
        </div>
      </div>

      {/* Highlight Per-Head Callout */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#1B1E24] px-4 py-3 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
            Exact Split Per Student
          </p>
          <p className="font-display text-2xl font-extrabold text-[#1BA672]">
            {formatINR(b.netPerHeadINR)}{" "}
            <span className="text-xs font-semibold text-white/75">
              / friend
            </span>
          </p>
        </div>

        <div className="text-right">
          <Badge variant="savings" className="text-xs">
            Saves {formatINR(b.perHeadSavingsINR)}/head ({b.totalSavingsPercent}%
            OFF)
          </Badge>
        </div>
      </div>
    </Card>
  );
}
