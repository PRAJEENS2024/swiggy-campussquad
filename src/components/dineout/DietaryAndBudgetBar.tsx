"use client";

import React from "react";
import { Minus, Plus, SlidersHorizontal } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

interface DietaryAndBudgetBarProps {
  partySize: number;
  vegCount: number;
  nonVegCount: number;
  budgetPerHeadINR: number;
  onPartySizeChange: (nextSize: number) => void;
  onVegCountChange: (nextVeg: number) => void;
  onBudgetChange: (nextBudget: number) => void;
}

export function DietaryAndBudgetBar({
  partySize,
  vegCount,
  nonVegCount,
  budgetPerHeadINR,
  onPartySizeChange,
  onVegCountChange,
  onBudgetChange,
}: DietaryAndBudgetBarProps) {
  const vegPercent =
    partySize > 0 ? Math.round((vegCount / partySize) * 100) : 50;

  return (
    <Card className="p-4 sm:p-5 border-[#5B3DF5]/15 bg-white">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#5B3DF5]" />
        <span>Fine-Tune Squad Constraints</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-center">
        {/* Party Size Stepper */}
        <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/75 px-3.5 py-2.5">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#4B5563]">
              Squad Headcount
            </p>
            <p className="font-display text-base font-extrabold text-[#0F1117]">
              {partySize} Friends
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPartySizeChange(Math.max(2, partySize - 1))}
              aria-label="Decrease squad size"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#0F1117] hover:border-[#5B3DF5] transition cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onPartySizeChange(Math.min(24, partySize + 1))}
              aria-label="Increase squad size"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#0F1117] hover:border-[#5B3DF5] transition cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Veg / Non-Veg Split Bar */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/75 px-3.5 py-2.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#047857]">{vegCount} Veg</span>
            <span className="text-[#4B5563]">Dietary Split</span>
            <span className="text-[#DC2626]">{nonVegCount} Non-Veg</span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#FEE2E2]">
            <div
              className="h-full bg-gradient-to-r from-[#00A86B] to-[#34D399] transition-all duration-200"
              style={{ width: `${vegPercent}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={partySize}
            value={vegCount}
            onChange={(e) => onVegCountChange(Number(e.target.value))}
            aria-label="Adjust vegetarian headcount"
            className="w-full accent-[#00A86B] cursor-pointer"
          />
        </div>

        {/* Max Budget Per Head Slider (Unified Swiggy Orange) */}
        <div className="rounded-2xl border border-[#FF5200]/20 bg-[#FFF7F2] px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#4B5563]">Max Budget / Head</span>
            <span className="font-display text-sm font-extrabold text-[#FF5200]">
              {formatINR(budgetPerHeadINR)}
            </span>
          </div>
          <input
            type="range"
            min={200}
            max={1000}
            step={25}
            value={budgetPerHeadINR}
            onChange={(e) => onBudgetChange(Number(e.target.value))}
            aria-label="Max budget per head"
            className="w-full accent-[#FF5200] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#6B7280]">
            <span>₹200</span>
            <span>₹500</span>
            <span>₹1,000</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
