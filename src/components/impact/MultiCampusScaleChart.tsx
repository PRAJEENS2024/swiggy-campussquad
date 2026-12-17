"use client";

import React, { useState } from "react";
import { BarChart3 } from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import type { ScaleProjectionPoint } from "@/types/impact";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

type ChartMetric = "gmv" | "drops" | "margin";

interface MultiCampusScaleChartProps {
  projections: ScaleProjectionPoint[];
}

function formatScaleNumber(metric: ChartMetric, value: number): string {
  if (metric === "drops") {
    if (value >= 100000) return `${(value / 100000).toFixed(2)}L drops`;
    return `${value.toLocaleString("en-IN")} drops`;
  }
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  return formatINR(value);
}

export function MultiCampusScaleChart({
  projections,
}: MultiCampusScaleChartProps) {
  const [metric, setMetric] = useState<ChartMetric>("gmv");

  const getValue = (point: ScaleProjectionPoint) => {
    if (metric === "drops") return point.monthlyBatchedDrops;
    if (metric === "margin") return point.monthlyContributionMarginINR;
    return point.monthlyGmvINR;
  };

  const maxVal = Math.max(1, ...projections.map(getValue));

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#6C47FF]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Multi-Campus Scale Projection (Pilot → National)
            </h2>
            <p className="text-xs text-[#535665]">
              Linear scalability from 1 residential campus to 300 campuses
              nationwide.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] p-1 self-start">
          {(
            [
              { key: "gmv", label: "Monthly GMV" },
              { key: "drops", label: "Batched Drops" },
              { key: "margin", label: "Net Margin" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMetric(tab.key)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer",
                metric === tab.key
                  ? "bg-[#1B1E24] text-white"
                  : "text-[#535665] hover:text-[#1B1E24]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Bar Visualization */}
      <div className="space-y-4">
        {projections.map((point) => {
          const val = getValue(point);
          // Use log-adjusted visual width so Pilot (1) remains visibly comparable alongside 300 campuses while showing clear scale jump
          const rawRatio = val / maxVal;
          const visualPercent = Math.max(
            12,
            Math.round(Math.pow(rawRatio, 0.42) * 100)
          );

          const barGradient =
            point.tierKey === "pilot"
              ? "from-[#FC8019] to-[#FF9D47]"
              : point.tierKey === "regional"
              ? "from-[#6C47FF] to-[#8C6EFF]"
              : "from-[#1BA672] to-[#2EC78E]";

          return (
            <div
              key={point.tierKey}
              className="rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold text-[#1B1E24]">
                    {point.label}
                  </span>
                  <Badge variant="neutral" className="text-[10px]">
                    {point.monthlyRiderHoursSaved.toLocaleString("en-IN")} rider
                    hrs saved
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-extrabold text-[#1B1E24]">
                    {formatScaleNumber(metric, val)}
                  </span>
                  <Badge variant="savings" className="text-[10px]">
                    {point.estimatedPilotPaybackWeeks}w payback
                  </Badge>
                </div>
              </div>

              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#ECE7E2]/65">
                <div
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r transition-all duration-500",
                    barGradient
                  )}
                  style={{ width: `${visualPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
