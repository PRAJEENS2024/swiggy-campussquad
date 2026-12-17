"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  GraduationCap,
  MapPin,
  Sparkles,
  TrendingDown,
  Users,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { usePoolStore } from "@/context/PoolContext";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function HeroBanner() {
  const { selectedCampus, selectedGate, student, setGateModalOpen } =
    useCampus();
  const { pools } = usePoolStore();
  const { outings } = useOutingStore();

  const liveCampusPoolsCount = Math.max(
    selectedGate.activePoolsCount,
    pools.filter((p) => p.campusId === selectedCampus.id).length
  );
  const liveAvgSavings =
    pools.length > 0
      ? Math.max(
          selectedCampus.avgSavingsPerStudentINR,
          Math.round(
            pools.reduce((s, p) => s + p.estimatedSavingsPerStudentINR, 0) /
              pools.length
          )
        )
      : selectedCampus.avgSavingsPerStudentINR;

  const dailyRidersBatched = Math.round(
    selectedCampus.avgDailyBatchedOrders * 0.68
  );

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#ECE7E2] bg-white p-6 shadow-[0_2px_12px_-2px_rgba(27,30,36,0.06)] sm:p-8 lg:p-10">
      {/* Subtle Brand Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#FC8019]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#6C47FF]/10 blur-3xl"
      />

      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Copy */}
        <div className="space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="orange">
              <Sparkles className="h-3 w-3" />
              Swiggy Food for Thought 2.0
            </Badge>
            <Badge variant="savings">
              <GraduationCap className="h-3 w-3" />
              {student.rewardTier} • {student.hostelBlock}
            </Badge>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight text-[#1B1E24] sm:text-4xl lg:text-[42px]">
            Batch Your Hostel Cravings.{" "}
            <span className="text-[#FC8019]">Zero Gate Chaos.</span>
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-[#535665] sm:text-base">
            Join timed <strong className="text-[#1B1E24]">Hostel Pool-Drops</strong>{" "}
            at{" "}
            <span className="font-semibold text-[#1B1E24]">
              {selectedGate.name}
            </span>{" "}
            to unlock ₹0 delivery and bulk coupons, or plan group outings in
            seconds with the{" "}
            <strong className="text-[#6C47FF]">AI Squad Dineout Concierge</strong>.
          </p>

          {/* Interactive Gate Bar + Primary Actions */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/pool">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Join Hostel Pool-Drop
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dineout">
              <Button variant="dineout" size="lg" className="w-full sm:w-auto">
                Plan Squad Dineout ({outings.length} Polls)
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setGateModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#ECE7E2] bg-[#FFF7F2] px-4 py-3 text-sm font-semibold text-[#1B1E24] transition hover:border-[#FC8019]/50 cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-[#FC8019]" />
              Switch Gate ({selectedCampus.shortName})
            </button>
          </div>
        </div>

        {/* Right: Live Campus Pulse Metrics */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
          <div className="surface-warm-card flex items-center justify-between gap-4 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E6] text-[#FC8019]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#535665]">
                  Active Pools at Gate
                </p>
                <p className="font-display text-xl font-extrabold text-[#1B1E24]">
                  {liveCampusPoolsCount} Live Windows
                </p>
              </div>
            </div>
            <Badge variant="orange" className="shrink-0">
              {selectedGate.batchedWaitMinutes}m drop
            </Badge>
          </div>

          <div className="surface-warm-card flex items-center justify-between gap-4 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F8F1] text-[#1BA672]">
                <TrendingDown className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#535665]">
                  Avg Student Savings Today
                </p>
                <p className="font-display text-xl font-extrabold text-[#1B1E24]">
                  {formatINR(liveAvgSavings)} / order
                </p>
              </div>
            </div>
            <Badge variant="savings" className="shrink-0">
              +Student Rewards
            </Badge>
          </div>

          <div className="surface-warm-card flex items-center justify-between gap-4 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F1EDFF] text-[#6C47FF]">
                <Bike className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#535665]">
                  Rider Trips Batched Today
                </p>
                <p className="font-display text-xl font-extrabold text-[#1B1E24]">
                  {dailyRidersBatched} Trips Saved
                </p>
              </div>
            </div>
            <Badge variant="dineout" className="shrink-0">
              -{selectedGate.avgWaitMinutes - selectedGate.batchedWaitMinutes}m wait
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
}
