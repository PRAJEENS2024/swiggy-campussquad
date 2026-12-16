"use client";

import React, { useState } from "react";
import {
  Bike,
  CheckCircle2,
  PackageCheck,
  QrCode,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { cn } from "@/lib/utils";
import type { GateDropStatus, PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface LiveGateDropTrackerProps {
  pool: PoolDropWindow;
}

const TIMELINE_STEPS: { key: GateDropStatus; label: string }[] = [
  { key: "ORDER_CONFIRMED", label: "Order Confirmed" },
  { key: "RESTAURANT_PREPARING", label: "Restaurant Preparing" },
  { key: "BAG_PICKED_UP", label: "Consolidated Bag Picked Up" },
  { key: "ARRIVING_AT_GATE", label: "Arriving at Hostel Gate" },
];

export function LiveGateDropTracker({ pool }: LiveGateDropTrackerProps) {
  const { invokeTool } = useSwiggyMcp();
  const { toggleStudentCollected } = usePoolStore();
  const [activeStageIdx, setActiveStageIdx] = useState<number>(2);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkout = pool.checkoutState;
  if (!checkout?.isCheckedOut) return null;

  const collectedIds = new Set(checkout.collectedStudentIds ?? []);

  const handleRefreshTrack = async () => {
    setIsRefreshing(true);
    try {
      await invokeTool("food", "track_food_order", {
        orderId: checkout.orderId ?? "SWG-POOL-9042",
      });
      setActiveStageIdx((prev) => Math.min(TIMELINE_STEPS.length - 1, prev + 1));
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Card className="border-[#1BA672]/40 bg-gradient-to-br from-[#E8F8F1]/75 via-white to-[#FFF7F2] p-5 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1BA672] text-white">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
                Live Gate Drop Tracker
              </h2>
              <Badge variant="savings">
                Order {checkout.orderId ?? "SWG-POOL"}
              </Badge>
            </div>
            <p className="text-xs text-[#535665]">
              Rider:{" "}
              <strong className="text-[#1B1E24]">
                {checkout.riderName ?? "Swiggy Campus Batch Partner"}
              </strong>{" "}
              • ETA ~{checkout.etaMinutes ?? 16} mins to {pool.gateName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleRefreshTrack()}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#1BA672]/35 bg-white px-3 py-1.5 text-xs font-bold text-[#147A53] hover:bg-[#E8F8F1] cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
          />
          Refresh via MCP (track_food_order)
        </button>
      </div>

      {/* Timeline + Gate Pickup Pass */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4 lg:col-span-7 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#535665]">
            Single-Rider Batch Timeline
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TIMELINE_STEPS.map((step, index) => {
              const completed = index <= activeStageIdx;
              const current = index === activeStageIdx;
              return (
                <div
                  key={step.key}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-3 text-xs transition",
                    completed
                      ? "border-[#1BA672]/40 bg-[#E8F8F1]/60 text-[#147A53]"
                      : "border-[#ECE7E2] bg-[#FFFDFB] text-[#535665]"
                  )}
                >
                  {completed ? (
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#1BA672]",
                        current && "animate-pulse-soft"
                      )}
                    />
                  ) : (
                    <Bike className="h-4 w-4 shrink-0 text-[#535665]/50" />
                  )}
                  <span className="font-bold">{step.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gate Pickup OTP / Pass */}
        <div className="rounded-2xl border border-[#1B1E24] bg-[#1B1E24] p-4 text-white lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FC8019]">
              <ShieldCheck className="h-4 w-4" />
              Gate Pickup Pass
            </span>
            <QrCode className="h-6 w-6 text-white/80" />
          </div>

          <div className="my-3 text-center">
            <p className="text-[11px] text-white/65">
              Show OTP to Rider at {pool.gateName}
            </p>
            <p className="mt-1 font-mono text-3xl font-extrabold tracking-widest text-[#1BA672]">
              {checkout.gatePickupCode ?? "SQ-4821"}
            </p>
          </div>

          <p className="text-[11px] text-white/75 text-center">
            All {pool.participants.length} room bags packed inside 1 labeled
            Swiggy Squad Crate.
          </p>
        </div>
      </div>

      {/* Roommate Handoff Checklist */}
      <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#1B1E24]">
            Roommate Bag Collection Checklist
          </h3>
          <span className="text-xs font-semibold text-[#1BA672]">
            {collectedIds.size}/{pool.participants.length} collected
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {pool.participants.map((p) => {
            const collected = collectedIds.has(p.studentId);
            return (
              <button
                key={p.studentId}
                type="button"
                onClick={() => void toggleStudentCollected(pool.id, p.studentId)}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition cursor-pointer",
                  collected
                    ? "border-[#1BA672] bg-[#E8F8F1] text-[#147A53]"
                    : "border-[#ECE7E2] bg-[#FFFDFB] text-[#1B1E24] hover:border-[#FC8019]/50"
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-bold">{p.studentName}</p>
                  <p className="truncate text-[10px] opacity-80">
                    {p.hostelBlock}
                    {p.roomNumber ? ` • ${p.roomNumber}` : ""}
                  </p>
                </div>
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                    collected
                      ? "border-[#1BA672] bg-[#1BA672] text-white"
                      : "border-[#ECE7E2] bg-white"
                  )}
                >
                  {collected && <CheckCircle2 className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
