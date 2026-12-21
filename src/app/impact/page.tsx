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
import { SwiggyDineoutLockup } from "@/components/brand/SwiggyLogo";
import { FadeInUp } from "@/components/motion/MotionPrimitives";
import { Button } from "@/components/ui/Button";
import { ProtectedRouteGate } from "@/components/auth/ProtectedRouteGate";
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
    <ProtectedRouteGate>
    <div className="min-h-screen bg-[#FFF7F2]">
      {/* Seamless Full-Bleed #FF5200 Swiggy Orange Executive Header */}
      <FadeInUp>
        <section className="swiggy-hero-canvas relative overflow-hidden pt-6 pb-8 md:pt-8 md:pb-10 text-white">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <SwiggyDineoutLockup theme="dark" />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-bold text-white">
                  <Activity className="h-3 w-3" />
                  Business Impact &amp; P&amp;L Simulator
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Campus Batching Unit Economics &amp; Rollout P&amp;L
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                Model AOV lift, gate-wait compression, Dineout incremental
                covers, and national 300-campus ROI in real time.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link href="/mcp">
                <Button
                  variant="secondary"
                  size="sm"
                  className="bg-white text-[#FF5200] hover:bg-[#FFF5EF] border-transparent font-extrabold shadow-md"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Inspect MCP Bridge
                </Button>
              </Link>
              <Link href="/">
                <Button
                  variant="glass"
                  size="sm"
                  className="border-white/30 bg-white/15 text-white hover:bg-white/25"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Home
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </FadeInUp>

      <div className="relative z-10 mx-auto max-w-7xl space-y-7 px-4 pt-6 md:pt-8 pb-12 sm:px-6 lg:px-8">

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
    </div>
    </ProtectedRouteGate>
  );
}
