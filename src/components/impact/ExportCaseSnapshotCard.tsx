"use client";

import React, { useState } from "react";
import { Check, Copy, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { formatINR } from "@/lib/utils";
import type {
  CampusEconomicsInput,
  DineoutEconomicsResult,
  FoodEconomicsResult,
  ScaleProjectionPoint,
} from "@/types/impact";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ExportCaseSnapshotCardProps {
  input: CampusEconomicsInput;
  food: FoodEconomicsResult;
  dineout: DineoutEconomicsResult;
  projections: ScaleProjectionPoint[];
}

export function ExportCaseSnapshotCard({
  input,
  food,
  dineout,
  projections,
}: ExportCaseSnapshotCardProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const nationalProj = projections.find((p) => p.tierKey === "national");

  const slideSummary = [
    `SLIDE 4 — BUSINESS IMPACT (${input.campusCount} Campus Scope, ${input.avgPoolSize}-Peer Pool):`,
    `• AOV Lift: ${formatINR(food.perOrderComparison.soloOrderValueINR)} solo → ${formatINR(food.perOrderComparison.poolOrderValueINR)} batched (${food.perOrderComparison.aovLiftMultiplier}x lift).`,
    `• Rider & Gate Efficiency: ${food.monthlyRiderHoursSaved.toLocaleString("en-IN")} rider-hrs/mo saved (${food.perOrderComparison.soloGateWaitMinutes}m → ${food.perOrderComparison.batchedGateWaitMinutes}m gate wait).`,
    `• Contribution Margin: +${formatINR(food.perOrderComparison.marginDeltaPerStudentINR)}/student order while saving students ${formatINR(food.perOrderComparison.studentSavingsPerOrderINR)}/order.`,
    `• Squad Dineout + Stay-In Flip: ${dineout.monthlyIncrementalCovers.toLocaleString("en-IN")} incremental covers/mo + ${dineout.monthlyStayInFlipsCount} rain/exam Stay-In Flips retaining ${formatINR(dineout.monthlyStayInFoodGmvRetainedINR)} GMV.`,
    ``,
    `SLIDE 5 — EXECUTION PLAN & NATIONAL SCALE (300 Campuses):`,
    `• Phase 1 Pilot (Weeks 1–4): 1 campus, ₹1.85L est. budget, payback in ~${projections[0]?.estimatedPilotPaybackWeeks ?? 4} weeks.`,
    `• National Run-Rate (300 Campuses): ${formatINR(nationalProj?.monthlyGmvINR ?? 0)} monthly GMV, ${nationalProj?.monthlyBatchedDrops.toLocaleString("en-IN") ?? "0"} batched drops/mo.`,
  ].join("\n");

  const handleCopySlides = async () => {
    try {
      await navigator.clipboard.writeText(slideSummary);
      setCopied(true);
      showToast("Slide 4 & 5 Metrics Copied", {
        description:
          "Ready to paste directly into your Food for Thought 2.0 pitch deck.",
        tone: "success",
      });
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast("Clipboard blocked", {
        description: "Select and copy the preview snippet below.",
        tone: "warning",
      });
    }
  };

  return (
    <Card className="border-[#1B1E24]/15 bg-[#1B1E24] p-5 sm:p-6 text-white space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FC8019] text-white">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold">
              Export Pitch-Ready Case Snapshot
            </h2>
            <p className="text-xs text-white/70">
              Copies live simulator outputs formatted for Slide 4 &amp; Slide 5.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant={copied ? "savings" : "primary"}
          size="md"
          onClick={() => void handleCopySlides()}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Copied Slide 4 &amp; 5 Metrics!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Slide 4 &amp; 5 Metrics
            </>
          )}
        </Button>
      </div>

      <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-black/30 p-4 font-mono text-[11px] leading-relaxed text-[#FFF7F2]">
        {slideSummary}
      </pre>
    </Card>
  );
}
