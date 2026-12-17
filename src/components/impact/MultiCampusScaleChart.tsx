"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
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
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#5B3DF5]">
            <BarChart3 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#0F1117]">
              Multi-Campus Scale Projection (Pilot → National)
            </h2>
            <p className="text-xs text-[#4B5563]">
              Linear scalability from 1 residential campus to 300 campuses
              nationwide.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-[#F7F6F2] p-1 self-start">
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
                "rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap",
                metric === tab.key
                  ? "bg-[#0F1117] text-white shadow-xs"
                  : "text-[#4B5563] hover:text-[#0F1117]"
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
              ? "from-[#FF5200] to-[#FF7A1A]"
              : point.tierKey === "regional"
              ? "from-[#5B3DF5] to-[#7C3AED]"
              : "from-[#00A86B] to-[#34D399]";

          return (
            <div
              key={point.tierKey}
              className="rounded-2xl border border-[#E5E7EB] bg-[#F7F6F2]/60 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold text-[#0F1117]">
                    {point.label}
                  </span>
                  <Badge variant="neutral" className="text-[10px]">
                    {point.monthlyRiderHoursSaved.toLocaleString("en-IN")} rider
                    hrs saved
                  </Badge>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-extrabold text-[#0F1117]">
                    {formatScaleNumber(metric, val)}
                  </span>
                  <Badge variant="savings" className="text-[10px]">
                    {point.estimatedPilotPaybackWeeks}w payback
                  </Badge>
                </div>
              </div>

              <div className="h-3.5 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <motion.div
                  initial={false}
                  animate={{ width: `${visualPercent}%` }}
                  transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r",
                    barGradient
                  )}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
