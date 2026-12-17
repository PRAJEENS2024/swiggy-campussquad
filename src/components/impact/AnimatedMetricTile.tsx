"use client";

import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

export type MetricAccent = "orange" | "green" | "violet" | "slate";

const ACCENT_ICON_BG: Record<MetricAccent, string> = {
  orange: "bg-[#FFF1E6] text-[#FC8019]",
  green: "bg-[#E8F8F1] text-[#1BA672]",
  violet: "bg-[#F1EDFF] text-[#6C47FF]",
  slate: "bg-[#1B1E24]/8 text-[#1B1E24]",
};

export function DeltaBadge({
  label,
  positive = true,
  className,
}: {
  label: string;
  positive?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold",
        positive
          ? "bg-[#E8F8F1] text-[#147A53]"
          : "bg-[#FFF0EE] text-[#C8372D]",
        className
      )}
    >
      {positive ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : (
        <ArrowDownRight className="h-3 w-3" />
      )}
      {label}
    </span>
  );
}

interface AnimatedMetricTileProps {
  label: string;
  value: string;
  subtitle: string;
  deltaLabel?: string;
  icon: React.ReactNode;
  accent?: MetricAccent;
}

export function AnimatedMetricTile({
  label,
  value,
  subtitle,
  deltaLabel,
  icon,
  accent = "orange",
}: AnimatedMetricTileProps) {
  return (
    <Card warm hoverable className="p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#535665]">
            {label}
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#1B1E24] transition-all duration-200">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            ACCENT_ICON_BG[accent]
          )}
        >
          {icon}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#535665]">{subtitle}</span>
        {deltaLabel && <DeltaBadge label={deltaLabel} />}
      </div>
    </Card>
  );
}
