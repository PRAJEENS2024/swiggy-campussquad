"use client";

import React from "react";
import { Bike, Filter, MapPin, TrendingDown, Users } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { cn, formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";

export type PoolStatusFilter = "all" | "open" | "dispatched";

interface PoolFilterBarProps {
  pools: PoolDropWindow[];
  selectedGateFilter: string;
  onGateFilterChange: (gateId: string) => void;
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
  selectedVibeFilter,
  onVibeFilterChange,
  statusFilter,
  onStatusFilterChange,
}: PoolFilterBarProps) {
  const { selectedCampus } = useCampus();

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
    <div className="space-y-4">
      {/* Live Campus Batching Stats Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="surface-warm-card flex items-center gap-3 rounded-2xl p-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1E6] text-[#FC8019]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#535665]">
              Hostellers Pooling Now
            </p>
            <p className="font-display text-lg font-extrabold text-[#1B1E24]">
              {totalStudentsInPools} Students across {pools.length} Drops
            </p>
          </div>
        </div>

        <div className="surface-warm-card flex items-center gap-3 rounded-2xl p-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F8F1] text-[#1BA672]">
            <TrendingDown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#535665]">
              Avg Student Savings
            </p>
            <p className="font-display text-lg font-extrabold text-[#1BA672]">
              {formatINR(avgSavings)} / student
            </p>
          </div>
        </div>

        <div className="surface-warm-card flex items-center gap-3 rounded-2xl p-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F1EDFF] text-[#6C47FF]">
            <Bike className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#535665]">
              Solo Trips Consolidated
            </p>
            <p className="font-display text-lg font-extrabold text-[#1B1E24]">
              {totalRidersSaved} Rider Trips Saved
            </p>
          </div>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Gate Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#535665] mr-1">
              <MapPin className="h-3.5 w-3.5 text-[#FC8019]" />
              Gate:
            </span>
            <button
              type="button"
              onClick={() => onGateFilterChange("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer",
                selectedGateFilter === "all"
                  ? "border-[#1B1E24] bg-[#1B1E24] text-white"
                  : "border-[#ECE7E2] bg-[#FFF7F2] text-[#535665] hover:border-[#FC8019]/50"
              )}
            >
              All Campuses &amp; Gates
            </button>
            {selectedCampus.gates.map((gate) => (
              <button
                key={gate.id}
                type="button"
                onClick={() => onGateFilterChange(gate.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer",
                  selectedGateFilter === gate.id
                    ? "border-[#FC8019] bg-[#FFF1E6] text-[#D86304]"
                    : "border-[#ECE7E2] bg-white text-[#535665] hover:border-[#FC8019]/50"
                )}
              >
                {gate.name}
              </button>
            ))}
          </div>

          {/* Open / Dispatched Status Toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] p-0.5">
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
                  "rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer",
                  statusFilter === opt.key
                    ? "bg-[#FC8019] text-white"
                    : "text-[#535665] hover:text-[#1B1E24]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Vibe Tag Filters */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#ECE7E2] pt-3">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#535665] mr-1">
            <Filter className="h-3.5 w-3.5 text-[#FC8019]" />
            Vibe:
          </span>
          {VIBE_OPTIONS.map((vibe) => (
            <button
              key={vibe}
              type="button"
              onClick={() => onVibeFilterChange(vibe)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer",
                selectedVibeFilter === vibe
                  ? "border-[#FC8019] bg-[#FC8019] text-white"
                  : "border-[#ECE7E2] bg-white text-[#535665] hover:border-[#FC8019]/50"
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
