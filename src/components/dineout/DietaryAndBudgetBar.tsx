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
    <Card className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#535665]">
        <SlidersHorizontal className="h-3.5 w-3.5 text-[#6C47FF]" />
        <span>Fine-Tune Squad Constraints</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-center">
        {/* Party Size Stepper */}
        <div className="flex items-center justify-between rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] px-3.5 py-2.5">
          <div>
            <p className="text-[11px] font-bold uppercase text-[#535665]">
              Squad Headcount
            </p>
            <p className="font-display text-base font-extrabold text-[#1B1E24]">
              {partySize} Friends
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPartySizeChange(Math.max(2, partySize - 1))}
              aria-label="Decrease squad size"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#ECE7E2] bg-white text-[#1B1E24] hover:border-[#6C47FF] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onPartySizeChange(Math.min(24, partySize + 1))}
              aria-label="Increase squad size"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#ECE7E2] bg-white text-[#1B1E24] hover:border-[#6C47FF] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Veg / Non-Veg Split Bar */}
        <div className="rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] px-3.5 py-2.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#147A53]">{vegCount} Veg</span>
            <span className="text-[#535665]">Dietary Split</span>
            <span className="text-[#C8372D]">{nonVegCount} Non-Veg</span>
          </div>
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#FFF0EE]">
            <div
              className="h-full bg-[#1BA672] transition-all duration-200"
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
            className="w-full accent-[#1BA672] cursor-pointer"
          />
        </div>

        {/* Max Budget Per Head Slider */}
        <div className="rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#535665]">Max Budget / Head</span>
            <span className="font-display text-sm font-extrabold text-[#6C47FF]">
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
            className="w-full accent-[#6C47FF] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#535665]">
            <span>₹200</span>
            <span>₹500</span>
            <span>₹1,000</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
