"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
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
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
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
    <Card className="border-[#00A86B]/35 bg-gradient-to-br from-[#ECFDF5]/80 via-white to-[#FFF5EF] p-5 sm:p-6 space-y-5 shadow-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00A86B] to-[#059669] text-white shadow-sm">
            <PackageCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-extrabold text-[#0F1117]">
                Live Gate Drop Tracker
              </h2>
              <Badge variant="savings">
                Order {checkout.orderId ?? "SWG-POOL"}
              </Badge>
            </div>
            <p className="text-xs text-[#4B5563]">
              Rider:{" "}
              <strong className="text-[#0F1117]">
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
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#00A86B]/35 bg-white px-3.5 py-2 text-xs font-bold text-[#047857] hover:bg-[#ECFDF5] shadow-xs transition cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
          />
          Refresh via MCP (track_food_order)
        </button>
      </div>

      {/* Timeline + Gate Pickup Pass */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4B5563]">
              Single-Rider Batch Timeline
            </p>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#00A86B]">
              <span className="h-2 w-2 rounded-full bg-[#00A86B] animate-pulse" />
              Live GPS Batch
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {TIMELINE_STEPS.map((step, index) => {
              const completed = index <= activeStageIdx;
              const current = index === activeStageIdx;
              return (
                <motion.div
                  key={step.key}
                  initial={false}
                  animate={{
                    scale: current ? [1, 1.015, 1] : 1,
                  }}
                  transition={{ duration: 0.35 }}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border p-3 text-xs transition",
                    completed
                      ? "border-[#00A86B]/40 bg-[#ECFDF5]/75 text-[#047857]"
                      : "border-[#E5E7EB] bg-[#FAFAFA] text-[#6B7280]"
                  )}
                >
                  {completed ? (
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#00A86B]",
                        current && "animate-pulse"
                      )}
                    />
                  ) : (
                    <Bike className="h-4 w-4 shrink-0 text-[#6B7280]/50" />
                  )}
                  <span className="font-bold">{step.label}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 3D Gate Pickup OTP / Pass */}
        <div className="lg:col-span-5">
          <Tilt3DCard depth="medium" glareOpacity={0.18} className="h-full">
            <div className="surface-obsidian relative h-full overflow-hidden rounded-2xl border border-white/15 p-5 text-white flex flex-col justify-between shadow-xl">
              <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#FF5200]/25 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-[#00A86B]/20 blur-2xl" />

              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SwiggyPinMark size={24} />
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#FF7A1A]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Gate Pickup Pass
                  </span>
                </div>
                <QrCode className="h-6 w-6 text-white/80" />
              </div>

              <div className="relative my-3.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-center backdrop-blur-sm">
                <p className="text-[11px] text-white/70">
                  Show OTP to Swiggy Rider at {pool.gateName}
                </p>
                <p className="mt-1 font-mono text-3xl font-extrabold tracking-widest text-[#34D399]">
                  {checkout.gatePickupCode ?? "SQ-4821"}
                </p>
              </div>

              <p className="relative text-[11px] text-white/75 text-center">
                All {pool.participants.length} room bags packed inside 1 labeled
                Swiggy Squad Crate.
              </p>
            </div>
          </Tilt3DCard>
        </div>
      </div>

      {/* Roommate Handoff Checklist */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[#0F1117]">
            Roommate Bag Collection Checklist
          </h3>
          <span className="text-xs font-semibold text-[#00A86B]">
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
                    ? "border-[#00A86B] bg-[#ECFDF5] text-[#047857]"
                    : "border-[#E5E7EB] bg-[#FAFAFA] text-[#0F1117] hover:border-[#FF5200]/50"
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
                      ? "border-[#00A86B] bg-[#00A86B] text-white"
                      : "border-[#E5E7EB] bg-white"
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
