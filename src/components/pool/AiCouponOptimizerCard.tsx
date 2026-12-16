"use client";

import React from "react";
import {
  CheckCircle2,
  Cpu,
  Loader2,
  Sparkles,
  Tag,
  Terminal,
} from "lucide-react";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { cn, formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AiCouponOptimizerCardProps {
  pool: PoolDropWindow;
}

export function AiCouponOptimizerCard({ pool }: AiCouponOptimizerCardProps) {
  const { setDrawerOpen } = useSwiggyMcp();
  const {
    isSyncingMcp,
    syncStepsByPool,
    couponReportsByPool,
    syncPoolToSwiggyMcp,
  } = usePoolStore();

  const steps = syncStepsByPool[pool.id] ?? [];
  const report = couponReportsByPool[pool.id];
  const appliedDiscount =
    pool.appliedCouponDiscountINR ?? pool.orders[0]?.couponDiscountINR ?? 0;

  return (
    <Card className="p-5 space-y-4 border-[#FC8019]/25 bg-gradient-to-br from-white via-white to-[#FFF7F2]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#FC8019]" />
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              AI Coupon Optimizer &amp; MCP Cart Sync
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-[#535665]">
            Syncs squad cart via Swiggy Food MCP and locks the highest-yield
            coupon.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={isSyncingMcp}
          disabled={pool.status === "dispatched"}
          onClick={() => void syncPoolToSwiggyMcp(pool.id)}
        >
          <Cpu className="h-4 w-4" />
          Sync &amp; Optimize via MCP
        </Button>
      </div>

      {/* Currently Applied Coupon Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#1BA672]/30 bg-[#E8F8F1]/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-[#1BA672]" />
          <div>
            <p className="text-xs font-bold text-[#147A53]">
              Active Pool Coupon:{" "}
              <code className="font-mono">{pool.couponCode}</code>
            </p>
            <p className="text-[11px] text-[#147A53]/85">
              {appliedDiscount > 0
                ? `Saving ${formatINR(appliedDiscount)} across the hostel squad`
                : "Click Sync & Optimize via MCP to evaluate live coupons"}
            </p>
          </div>
        </div>
        <Badge variant="savings">-{formatINR(appliedDiscount)} OFF</Badge>
      </div>

      {/* Step-by-step Swiggy Food MCP Execution Checklist */}
      {steps.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-[#ECE7E2] bg-white p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#535665]">
              Live Swiggy Food MCP Pipeline
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FC8019] hover:underline cursor-pointer"
            >
              <Terminal className="h-3 w-3" />
              View JSON-RPC Trace
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs",
                  step.status === "done"
                    ? "border-[#1BA672]/30 bg-[#E8F8F1]/50"
                    : step.status === "running"
                    ? "border-[#FC8019]/50 bg-[#FFF1E6]/70"
                    : "border-[#ECE7E2] bg-[#FFFDFB]"
                )}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {step.status === "done" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1BA672]" />
                  ) : step.status === "running" ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#FC8019]" />
                  ) : (
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#ECE7E2]" />
                  )}
                  <div className="min-w-0">
                    <code className="block truncate font-mono text-[11px] font-bold text-[#1B1E24]">
                      {step.toolName}
                    </code>
                    {step.detail && (
                      <p className="truncate text-[10px] text-[#535665]">
                        {step.detail}
                      </p>
                    )}
                  </div>
                </div>
                {step.latencyMs !== undefined && (
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-[#535665]">
                    {step.latencyMs}ms
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ranked Coupon Comparison */}
      {report && (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#1B1E24]">
            {report.reasoning}
          </p>

          {report.nearMissUpsell && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              💡 {report.nearMissUpsell}
            </div>
          )}

          <div className="space-y-1.5">
            {report.rankedCoupons.map((c) => (
              <div
                key={c.code}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs",
                  c.isWinner
                    ? "border-[#1BA672] bg-[#E8F8F1]/60"
                    : "border-[#ECE7E2] bg-white"
                )}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <code className="font-mono font-bold text-[#1B1E24]">
                      {c.code}
                    </code>
                    {c.isWinner && (
                      <Badge variant="savings" className="px-1.5 py-0 text-[10px]">
                        AI Winner
                      </Badge>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-[#535665]">
                    {c.title}
                  </p>
                </div>

                {c.eligible ? (
                  <button
                    type="button"
                    disabled={isSyncingMcp || pool.status === "dispatched"}
                    onClick={() => void syncPoolToSwiggyMcp(pool.id, c.code)}
                    className={cn(
                      "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer",
                      pool.couponCode === c.code
                        ? "bg-[#1BA672] text-white"
                        : "border border-[#ECE7E2] bg-[#FFF7F2] text-[#1B1E24] hover:border-[#FC8019]"
                    )}
                  >
                    {pool.couponCode === c.code
                      ? `Applied (-₹${c.estimatedSavingINR})`
                      : `Use (-₹${c.estimatedSavingINR})`}
                  </button>
                ) : (
                  <span className="shrink-0 text-[11px] font-semibold text-[#535665]">
                    +₹{c.shortfallINR} needed
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}
