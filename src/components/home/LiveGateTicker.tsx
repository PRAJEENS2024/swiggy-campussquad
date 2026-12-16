"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, Flame, Radio, Users } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { usePoolStore } from "@/context/PoolContext";
import { formatCountdown, formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

export function LiveGateTicker() {
  const { selectedCampus } = useCampus();
  const { pools } = usePoolStore();
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const campusPools = pools.filter(
    (pool) => pool.campusId === selectedCampus.id
  );
  const displayPools = campusPools.length > 0 ? campusPools : pools;

  const tickerItems = [...displayPools, ...displayPools];

  return (
    <section aria-label="Live Hostel Gate Activity" className="space-y-3">
      {/* Live Scrolling Banner */}
      <div className="overflow-hidden rounded-2xl border border-[#ECE7E2] bg-[#1B1E24] py-2.5 text-white shadow-sm">
        <div className="flex items-center">
          <div className="z-10 flex shrink-0 items-center gap-2 bg-[#1B1E24] px-4 py-0.5 border-r border-white/15">
            <Radio className="h-3.5 w-3.5 text-[#1BA672] animate-pulse-soft" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFF7F2]">
              Live Gate Pulse
            </span>
          </div>

          <div className="overflow-hidden flex-1">
            <div className="animate-ticker gap-8 px-4">
              {tickerItems.map((pool, idx) => {
                const remaining = Math.max(0, pool.countdownSeconds - elapsedSec);
                return (
                  <Link
                    key={`${pool.id}-${idx}`}
                    href={`/pool/${pool.id}`}
                    className="inline-flex items-center gap-2.5 text-xs whitespace-nowrap text-white/90 hover:text-[#FC8019] transition"
                  >
                    <Flame className="h-3.5 w-3.5 text-[#FC8019]" />
                    <span className="font-bold text-white">{pool.title}</span>
                    <span className="text-white/60">•</span>
                    <span>{pool.gateName}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#1BA672]">
                      {formatCountdown(remaining)} left
                    </span>
                    <span className="text-[#FC8019] font-semibold">
                      Save ~{formatINR(pool.estimatedSavingsPerStudentINR)}/head
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Pool Cards Preview */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {pools.slice(0, 3).map((pool) => {
          const remaining = Math.max(0, pool.countdownSeconds - elapsedSec);
          const progressPercent = Math.min(
            100,
            Math.round((pool.currentBatchValueINR / pool.minBatchValueINR) * 100)
          );

          return (
            <Link
              key={pool.id}
              href={`/pool/${pool.id}`}
              className="group rounded-2xl border border-[#ECE7E2] bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-[#FC8019]/50 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-[#1B1E24] group-hover:text-[#FC8019] transition">
                    {pool.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#535665]">
                    {pool.restaurantName}
                  </p>
                </div>
                <Badge
                  variant={pool.status === "locking_soon" ? "orange" : "savings"}
                  className="shrink-0 font-mono text-[11px]"
                >
                  <Clock className="h-3 w-3" />
                  {formatCountdown(remaining)}
                </Badge>
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#535665]">
                    Batch {formatINR(pool.currentBatchValueINR)} /{" "}
                    {formatINR(pool.minBatchValueINR)}
                  </span>
                  <span className="text-[#1BA672]">{progressPercent}% unlocked</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#FFF1E6]">
                  <div
                    className="h-full rounded-full bg-[#FC8019] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-[#535665]">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Users className="h-3.5 w-3.5 text-[#FC8019]" />
                  {pool.participants.length}/{pool.targetParticipants} joined
                </span>
                <span className="font-bold text-[#1BA672]">
                  {pool.couponCode}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
