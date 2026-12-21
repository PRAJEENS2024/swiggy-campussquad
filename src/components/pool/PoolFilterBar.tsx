"use client";

import React from "react";
import { ChevronDown, Bike, Filter, MapPin, TrendingDown, Users } from "lucide-react";
import { HOSTEL_BLOCKS, type HostelBlock } from "@/types/campus";
import { SECE_BOYS_HOSTEL_ID, SECE_GIRLS_HOSTEL_ID } from "@/data/campuses";
import { cn, formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { AnimatedCounter } from "@/components/motion/MotionPrimitives";

export type PoolStatusFilter = "all" | "open" | "dispatched";

interface PoolFilterBarProps {
  pools: PoolDropWindow[];
  selectedGateFilter: string;
  onGateFilterChange: (gateId: string) => void;
  selectedBlockFilter: "all" | HostelBlock;
  onBlockFilterChange: (block: "all" | HostelBlock) => void;
  selectedVibeFilter: string;
  onVibeFilterChange: (vibe: string) => void;
  statusFilter: PoolStatusFilter;
  onStatusFilterChange: (status: PoolStatusFilter) => void;
}

const VIBE_OPTIONS = [
  "all",
  "Late-Night Study",
  "Post-Lab Snack",
  "Mess-Skip Dinner",
];

export function PoolFilterBar({
  pools,
  selectedGateFilter,
  onGateFilterChange,
  selectedBlockFilter,
  onBlockFilterChange,
  selectedVibeFilter,
  onVibeFilterChange,
  statusFilter,
  onStatusFilterChange,
}: PoolFilterBarProps) {
  const hostelFilters = [
    { id: "all", label: "All Hostels" },
    { id: SECE_BOYS_HOSTEL_ID, label: "Boys Hostel" },
    { id: SECE_GIRLS_HOSTEL_ID, label: "Girls Hostel" },
  ];

  const totalStudentsInPools = pools.reduce(
    (sum, p) => sum + p.participants.length,
    0
  );
  const totalRidersSaved = pools.reduce(
    (sum, p) => sum + p.ridersSavedCount,
    0
  );
  const avgSavings =
    pools.length > 0
      ? Math.round(
          pools.reduce((sum, p) => sum + p.estimatedSavingsPerStudentINR, 0) /
            pools.length
        )
      : 0;

  return (
    <div className="relative z-10 space-y-4">
      {/* Live Campus Batching Stats Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-warm-card flex items-center gap-3 rounded-2xl p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#FF5200]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#535665]">
              Hostellers Pooling Now
            </p>
            <p className="font-display text-lg font-extrabold text-[#0F1117]">
              <AnimatedCounter value={totalStudentsInPools} /> Students across{" "}
              {pools.length} Drops
            </p>
          </div>
        </div>

        <div className="surface-warm-card flex items-center gap-3 rounded-2xl p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F8F0] text-[#00A86B]">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#535665]">
              Avg Student Savings
            </p>
            <p className="font-display text-lg font-extrabold text-[#00A86B]">
              {formatINR(avgSavings)} / student
            </p>
          </div>
        </div>

        <div className="surface-warm-card flex items-center gap-3 rounded-2xl p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1E8] text-[#FF5200]">
            <Bike className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#535665]">
              Solo Trips Consolidated
            </p>
            <p className="font-display text-lg font-extrabold text-[#0F1117]">
              <AnimatedCounter value={totalRidersSaved} /> Rider Trips Saved
            </p>
          </div>
        </div>
      </div>

      {/* Sleek Single-Line Filter Chips */}
      <div className="rounded-2xl border border-[#0F1117]/8 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#535665] mr-1 whitespace-nowrap shrink-0">
              <MapPin className="h-3.5 w-3.5 text-[#FF5200]" />
              Hostel:
            </span>
            {hostelFilters.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onGateFilterChange(opt.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer",
                  selectedGateFilter === opt.id
                    ? "border-[#FF5200] bg-[#FF5200] text-white"
                    : "border-[#02060C]/10 bg-[#FFF7F2] text-[#686B78] hover:border-[#FF5200]/50"
                )}
              >
                {opt.label}
              </button>
            ))}

            <div className="relative ml-1 inline-flex items-center">
              <label htmlFor="pool-block-filter" className="sr-only">
                Filter by Hostel Block
              </label>
              <select
                id="pool-block-filter"
                value={selectedBlockFilter}
                onChange={(e) =>
                  onBlockFilterChange(e.target.value as "all" | HostelBlock)
                }
                className="appearance-none rounded-full border border-[#0F1117]/15 bg-white py-1 pl-3 pr-7 text-xs font-bold text-[#0F1117] focus:border-[#FF5200] focus:outline-none cursor-pointer"
              >
                <option value="all">All Blocks (A–F)</option>
                {HOSTEL_BLOCKS.map((block) => (
                  <option key={block} value={block}>
                    Block {block}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#FF5200]" />
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#0F1117]/8 bg-[#FAF9F6] p-0.5 shrink-0">
            {(
              [
                { key: "all", label: "All" },
                { key: "open", label: "Open / Locking" },
                { key: "dispatched", label: "Dispatched" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onStatusFilterChange(opt.key)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap transition cursor-pointer",
                  statusFilter === opt.key
                    ? "bg-[#FF5200] text-white shadow-xs"
                    : "text-[#535665] hover:text-[#0F1117]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#0F1117]/8 pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#535665] mr-1 whitespace-nowrap">
            <Filter className="h-3.5 w-3.5 text-[#FF5200]" />
            Vibe:
          </span>
          {VIBE_OPTIONS.map((vibe) => (
            <button
              key={vibe}
              type="button"
              onClick={() => onVibeFilterChange(vibe)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition cursor-pointer",
                selectedVibeFilter === vibe
                  ? "border-[#FF5200] bg-[#FF5200] text-white"
                  : "border-[#0F1117]/10 bg-white text-[#535665] hover:border-[#FF5200]/50"
              )}
            >
              {vibe === "all" ? "All Vibes" : vibe}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
