"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  GraduationCap,
  MapPin,
  TrendingDown,
  Users,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { usePoolStore } from "@/context/PoolContext";
import { formatINR } from "@/lib/utils";
import { SwiggyDineoutLockup } from "@/components/brand/SwiggyLogo";
import { Button } from "@/components/ui/Button";
import { HeroVisualStage } from "./HeroVisualStage";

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
    <section className="surface-obsidian relative overflow-hidden rounded-[32px] p-6 text-white shadow-[0_24px_60px_-15px_rgba(15,17,23,0.45)] sm:p-9 lg:p-11">
      {/* Animated Flame Aurora Glow */}
      <div
        aria-hidden="true"
        className="animate-aurora pointer-events-none absolute -top-28 -right-20 h-96 w-96 rounded-full bg-[#FF5200]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-16 h-80 w-80 rounded-full bg-[#5B3DF5]/18 blur-3xl"
      />

      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Editorial Column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 backdrop-blur-md">
              <SwiggyDineoutLockup theme="dark" />
              <span className="rounded-full bg-[#FF5200]/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FF7A1A]">
                Food for Thought 2.0
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00A86B]/35 bg-[#00A86B]/15 px-3 py-1 text-xs font-bold text-[#34D399]">
              <GraduationCap className="h-3.5 w-3.5" />
              {student.rewardTier} • {student.hostelBlock}
            </span>
          </div>

          <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[52px]">
            Batch Hostel Cravings.{" "}
            <span className="bg-gradient-to-r from-[#FF7A1A] via-[#FF5200] to-[#FFB020] bg-clip-text text-transparent">
              Zero Gate Chaos.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
            Merge solo midnight orders into timed{" "}
            <strong className="text-white">Hostel Pool-Drops</strong> at{" "}
            <span className="font-semibold text-[#FF7A1A]">
              {selectedGate.name}
            </span>{" "}
            for ₹0 delivery and bulk coupons, or plan group outings with the{" "}
            <strong className="text-white">AI Squad Dineout Concierge</strong>.
          </p>

          {/* Clean CTA Hierarchy: Glossy Flame Primary + Translucent Obsidian Glass Secondary */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/pool">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Join Hostel Pool-Drop
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>

            <Link href="/dineout">
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto border-white/20 bg-white/10 text-white hover:bg-white/18 backdrop-blur-md"
              >
                Plan Squad Dineout ({outings.length} Polls)
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => setGateModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white/85 transition hover:border-[#FF5200]/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-[#FF7A1A]" />
              {selectedCampus.shortName}
            </button>
          </div>

          {/* Bottom Pulse Metrics Strip */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-white/65">
                <Users className="h-3.5 w-3.5 text-[#FF7A1A]" />
                <span>Active at Gate</span>
              </div>
              <p className="mt-1 font-display text-lg font-extrabold text-white">
                {liveCampusPoolsCount} Live Pools
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-white/65">
                <TrendingDown className="h-3.5 w-3.5 text-[#34D399]" />
                <span>Avg Student Saved</span>
              </div>
              <p className="mt-1 font-display text-lg font-extrabold text-[#34D399]">
                {formatINR(liveAvgSavings)} / order
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-white/65">
                <Bike className="h-3.5 w-3.5 text-[#C4B5FD]" />
                <span>Riders Batched</span>
              </div>
              <p className="mt-1 font-display text-lg font-extrabold text-white">
                {dailyRidersBatched} Trips / day
              </p>
            </div>
          </div>
        </div>

        {/* Right Interactive 3D Stage */}
        <div className="lg:col-span-5">
          <HeroVisualStage />
        </div>
      </div>
    </section>
  );
}
