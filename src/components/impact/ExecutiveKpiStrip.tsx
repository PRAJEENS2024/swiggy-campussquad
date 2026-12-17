"use client";

import React from "react";
import { Bike, IndianRupee, TrendingUp, UtensilsCrossed } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { DineoutEconomicsResult, FoodEconomicsResult } from "@/types/impact";
import { StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";
import { AnimatedMetricTile } from "./AnimatedMetricTile";

function formatCompactINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
}

interface ExecutiveKpiStripProps {
  food: FoodEconomicsResult;
  dineout: DineoutEconomicsResult;
  campusCount: number;
}

export function ExecutiveKpiStrip({
  food,
  dineout,
  campusCount,
}: ExecutiveKpiStripProps) {
  return (
    <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StaggerItem>
        <AnimatedMetricTile
          label="Batched Pool AOV"
          value={formatINR(food.perOrderComparison.poolOrderValueINR)}
          subtitle={`vs ${formatINR(food.perOrderComparison.soloOrderValueINR)} solo order`}
          deltaLabel={`${food.perOrderComparison.aovLiftMultiplier}x AOV Lift`}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="orange"
        />
      </StaggerItem>

      <StaggerItem>
        <AnimatedMetricTile
          label="Rider Hours Saved / Mo"
          value={`${food.monthlyRiderHoursSaved.toLocaleString("en-IN")} hrs`}
          subtitle={`${food.monthlyRiderTripsSaved.toLocaleString("en-IN")} gate trips eliminated`}
          deltaLabel="-75% gate wait"
          icon={<Bike className="h-5 w-5" />}
          accent="green"
        />
      </StaggerItem>

      <StaggerItem>
        <AnimatedMetricTile
          label="Monthly Ecosystem GMV"
          value={formatCompactINR(dineout.totalEcosystemMonthlyGmvINR)}
          subtitle={`Across ${campusCount} ${campusCount === 1 ? "campus" : "campuses"}`}
          deltaLabel={`${dineout.monthlyIncrementalCovers.toLocaleString("en-IN")} Dineout covers`}
          icon={<UtensilsCrossed className="h-5 w-5" />}
          accent="violet"
        />
      </StaggerItem>

      <StaggerItem>
        <AnimatedMetricTile
          label="Net Margin Lift / Mo"
          value={formatCompactINR(
            food.monthlyNetMarginDeltaINR +
              dineout.monthlyDineoutCommissionRevenueINR
          )}
          subtitle={`+${formatINR(food.perOrderComparison.marginDeltaPerStudentINR)}/student order`}
          deltaLabel="Unit-profitable"
          icon={<IndianRupee className="h-5 w-5" />}
          accent="green"
        />
      </StaggerItem>
    </StaggerGrid>
  );
}
