"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, Sparkles } from "lucide-react";
import { calculateDineoutSquadEconomics } from "@/lib/impact/dineout-economics";
import { calculateFoodPoolEconomics } from "@/lib/impact/food-economics";
import {
  buildMultiCampusProjections,
  DEFAULT_ECONOMICS_INPUT,
} from "@/lib/impact/scale-projector";
import type { CampusEconomicsInput } from "@/types/impact";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CampusAssumptionsPanel } from "@/components/impact/CampusAssumptionsPanel";
import { CampusValidationInsightsCard } from "@/components/impact/CampusValidationInsightsCard";
import { ExecutiveKpiStrip } from "@/components/impact/ExecutiveKpiStrip";
import { ExportCaseSnapshotCard } from "@/components/impact/ExportCaseSnapshotCard";
import { MultiCampusScaleChart } from "@/components/impact/MultiCampusScaleChart";
import { PhasedRolloutAndRiskMatrix } from "@/components/impact/PhasedRolloutAndRiskMatrix";
import { RiderGateBatchingVisual } from "@/components/impact/RiderGateBatchingVisual";
import { SoloVsPoolEconomicsTable } from "@/components/impact/SoloVsPoolEconomicsTable";

export default function ImpactPage() {
  const [input, setInput] = useState<CampusEconomicsInput>(
    DEFAULT_ECONOMICS_INPUT
  );

  const food = useMemo(() => calculateFoodPoolEconomics(input), [input]);
  const dineout = useMemo(
    () => calculateDineoutSquadEconomics(input, food.monthlyFoodGmvINR),
    [food.monthlyFoodGmvINR, input]
  );
  const projections = useMemo(
    () => buildMultiCampusProjections(input),
    [input]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="savings">
            <Activity className="h-3 w-3" />
            Swiggy Business Impact &amp; Execution Simulator
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1B1E24]">
            Campus Batching Unit Economics &amp; Rollout P&amp;L
          </h1>
          <p className="mt-1 text-sm text-[#535665]">
            Model AOV lift, gate-wait compression, Dineout incremental covers,
            and national 300-campus ROI in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/mcp">
            <Button variant="outline" size="sm">
              <Sparkles className="h-3.5 w-3.5 text-[#FC8019]" />
              Inspect MCP Bridge
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Home
            </Button>
          </Link>
        </div>
      </div>

      {/* Interactive Assumptions & Scale Presets */}
      <CampusAssumptionsPanel value={input} onChange={setInput} />

      {/* Executive KPI Strip */}
      <ExecutiveKpiStrip
        food={food}
        dineout={dineout}
        campusCount={input.campusCount}
      />

      {/* Side-by-Side P&L + Gate Batching SVG Visual */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <SoloVsPoolEconomicsTable
            comparison={food.perOrderComparison}
            avgPoolSize={input.avgPoolSize}
          />
        </div>
        <div className="xl:col-span-6">
          <RiderGateBatchingVisual
            food={food}
            avgPoolSize={input.avgPoolSize}
          />
        </div>
      </div>

      {/* Multi-Campus Scale Projection Chart */}
      <MultiCampusScaleChart projections={projections} />

      {/* Primary Campus Validation Insights */}
      <CampusValidationInsightsCard />

      {/* 3-Phase Rollout & Risk Matrix */}
      <PhasedRolloutAndRiskMatrix />

      {/* Slide 4 & 5 Pitch Export */}
      <ExportCaseSnapshotCard
        input={input}
        food={food}
        dineout={dineout}
        projections={projections}
      />
    </div>
  );
}
