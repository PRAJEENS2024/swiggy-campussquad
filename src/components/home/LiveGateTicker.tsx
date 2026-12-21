"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, Radio, Users } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCampus } from "@/context/CampusContext";
import { usePoolStore } from "@/context/PoolContext";
import { formatCountdown, formatINR } from "@/lib/utils";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { Badge } from "@/components/ui/Badge";

export function LiveGateTicker() {
  const { isAuthenticated } = useAuth();
  const { selectedCampus } = useCampus();
  const { pools } = usePoolStore();
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isAuthenticated]);

  // Strict Landing-Page-Only mode: hide private live hostel gate drops until signed in.
  if (!isAuthenticated) return null;

  const campusPools = pools.filter(
    (pool) => pool.campusId === selectedCampus.id
  );
  const displayPools = campusPools.length > 0 ? campusPools : pools;
  const tickerItems = [...displayPools, ...displayPools];

  return (
    <section aria-label="Live Hostel Gate Activity" className="space-y-4">
      {/* Sleek Glass Marquee Strip */}
      <div className="relative overflow-hidden rounded-2xl border border-[#0F1117]/10 bg-[#0F1117] py-2.5 text-white shadow-sm">
        <div className="flex items-center">
          <div className="z-20 flex shrink-0 items-center gap-2 bg-[#0F1117] px-4 py-0.5 border-r border-white/12">
            <span className="h-2 w-2 rounded-full bg-[#00A86B] animate-pulse-soft" />
            <Radio className="h-3.5 w-3.5 text-[#34D399]" />
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-white whitespace-nowrap">
              Live Gate Pulse
            </span>
          </div>

          <div className="relative flex-1 overflow-hidden">
            {/* Soft Left/Right Edge Fades */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-[#0F1117] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#0F1117] to-transparent"
            />

            <div className="animate-ticker gap-6 px-6">
              {tickerItems.map((pool, idx) => {
                const remaining = Math.max(0, pool.countdownSeconds - elapsedSec);
                return (
                  <Link
                    key={`${pool.id}-${idx}`}
                    href={`/pool/${pool.id}`}
                    className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs whitespace-nowrap text-white/90 hover:border-[#FF5200]/50 hover:bg-white/10 transition"
                  >
                    <Flame className="h-3.5 w-3.5 text-[#FF7A1A]" />
                    <span className="font-bold text-white">{pool.title}</span>
                    <span className="text-white/55">•</span>
                    <span className="text-white/75">{pool.gateName}</span>
                    <span className="rounded-full bg-[#00A86B]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#34D399]">
                      {formatCountdown(remaining)} left
                    </span>
                    <span className="font-bold text-[#FF7A1A]">
                      Save ~{formatINR(pool.estimatedSavingsPerStudentINR)}/head
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Pool Cards Preview with Subtle 3D Tilt */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {pools.slice(0, 3).map((pool) => {
          const remaining = Math.max(0, pool.countdownSeconds - elapsedSec);
          const progressPercent = Math.min(
            100,
            Math.round((pool.currentBatchValueINR / pool.minBatchValueINR) * 100)
          );

          return (
            <Tilt3DCard key={pool.id} depth="subtle">
              <Link
                href={`/pool/${pool.id}`}
                className="group flex h-full flex-col justify-between rounded-2xl border border-[#0F1117]/8 bg-white p-4 shadow-[0_2px_12px_-2px_rgba(15,17,23,0.06)] transition hover:border-[#FF5200]/45"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-extrabold text-[#0F1117] group-hover:text-[#FF5200] transition">
                        {pool.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-[#535665]">
                        {pool.restaurantName}
                      </p>
                    </div>
                    <Badge
                      variant={
                        pool.status === "locking_soon" ? "orange" : "savings"
                      }
                      className="shrink-0 font-mono text-[11px]"
                    >
                      <Clock className="h-3 w-3" />
                      {formatCountdown(remaining)}
                    </Badge>
                  </div>

                  <div className="mt-3.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="text-[#535665]">
                        Batch {formatINR(pool.currentBatchValueINR)} /{" "}
                        {formatINR(pool.minBatchValueINR)}
                      </span>
                      <span className="font-bold text-[#00A86B]">
                        {progressPercent}% unlocked
                      </span>
                    </div>
                    <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#FFF1E8]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF5200] to-[#00A86B] transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-[#0F1117]/6 pt-2.5 text-xs text-[#535665]">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Users className="h-3.5 w-3.5 text-[#FF5200]" />
                    {pool.participants.length}/{pool.targetParticipants} joined
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#008756] group-hover:translate-x-0.5 transition-transform">
                    {pool.couponCode}
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            </Tilt3DCard>
          );
        })}
      </div>
    </section>
  );
}
