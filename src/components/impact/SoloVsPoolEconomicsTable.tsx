"use client";

import React from "react";
import { Scale } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { OrderUnitEconomicsComparison } from "@/types/impact";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface SoloVsPoolEconomicsTableProps {
  comparison: OrderUnitEconomicsComparison;
  avgPoolSize: number;
}

export function SoloVsPoolEconomicsTable({
  comparison,
  avgPoolSize,
}: SoloVsPoolEconomicsTableProps) {
  const rows = [
    {
      label: "Gross Order Value (AOV)",
      solo: formatINR(comparison.soloOrderValueINR),
      pool: `${formatINR(comparison.poolOrderValueINR)} (${avgPoolSize} peers)`,
      delta: `${comparison.aovLiftMultiplier}x lift`,
      positive: true,
    },
    {
      label: "Rider Payout (Effective / Student)",
      solo: formatINR(comparison.soloRiderPayoutINR),
      pool: `${formatINR(comparison.effectiveRiderPayoutPerStudentINR)} (${formatINR(
        comparison.batchedRiderPayoutPerDropINR
      )}/drop)`,
      delta: `-${formatINR(
        comparison.soloRiderPayoutINR - comparison.effectiveRiderPayoutPerStudentINR
      )}/student`,
      positive: true,
    },
    {
      label: "Gate Wait Cost & Friction",
      solo: `${comparison.soloGateWaitMinutes}m (${formatINR(
        comparison.gateWaitCostSoloINR
      )})`,
      pool: `${comparison.batchedGateWaitMinutes}m (${formatINR(
        comparison.gateWaitCostBatchedINR
      )})`,
      delta: `-${comparison.soloGateWaitMinutes - comparison.batchedGateWaitMinutes} mins/drop`,
      positive: true,
    },
    {
      label: "Coupon Efficiency (Swiggy Burn)",
      solo: `${formatINR(comparison.soloCouponBurnINR)} / order`,
      pool: `${formatINR(comparison.poolCouponBurnPerStudentINR)} / student`,
      delta: "MOV-funded",
      positive: true,
    },
    {
      label: "Swiggy Net Contribution Margin",
      solo: `${formatINR(comparison.soloContributionMarginINR)} / order`,
      pool: `${formatINR(comparison.poolContributionMarginPerDropINR)} / drop`,
      delta: `+${formatINR(comparison.marginDeltaPerStudentINR)}/student`,
      positive: true,
    },
    {
      label: "Student Total Spend (incl. fees)",
      solo: formatINR(comparison.soloStudentSpendINR),
      pool: `${formatINR(comparison.poolStudentSpendPerHeadINR)} / student`,
      delta: `Saves ${formatINR(comparison.studentSavingsPerOrderINR)}`,
      positive: true,
    },
  ];

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-[#FC8019]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Per-Order Swiggy P&amp;L: Solo vs. Hostel Pool-Drop
            </h2>
            <p className="text-xs text-[#535665]">
              Win-win unit economics: higher rider earnings/hour, lower cost per
              student, positive contribution margin.
            </p>
          </div>
        </div>
        <Badge variant="savings">
          +{formatINR(comparison.marginDeltaPerStudentINR)} margin / student
        </Badge>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#ECE7E2] text-[11px] uppercase tracking-wider text-[#535665]">
              <th className="py-2.5 pr-3 font-bold">Unit Metric</th>
              <th className="py-2.5 px-3 font-bold">Solo Campus Order</th>
              <th className="py-2.5 px-3 font-bold text-[#FC8019]">
                {avgPoolSize}-Student Pool-Drop
              </th>
              <th className="py-2.5 pl-3 font-bold text-right">Impact Delta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#ECE7E2]">
            {rows.map((row) => (
              <tr key={row.label} className="hover:bg-[#FFF7F2]/60">
                <td className="py-3 pr-3 font-bold text-[#1B1E24]">
                  {row.label}
                </td>
                <td className="py-3 px-3 text-[#535665]">{row.solo}</td>
                <td className="py-3 px-3 font-bold text-[#1B1E24]">
                  {row.pool}
                </td>
                <td className="py-3 pl-3 text-right">
                  <Badge variant="savings" className="text-[11px]">
                    {row.delta}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
