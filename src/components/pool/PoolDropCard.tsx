"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, TrendingUp, Users } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { CulinaryBanner } from "@/components/brand/CulinaryBanner";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CountdownPill } from "./CountdownPill";
import { MovProgressMeter } from "./MovProgressMeter";

interface PoolDropCardProps {
  pool: PoolDropWindow;
}

const AVATAR_GRADIENTS = [
  "from-[#FF5200] to-[#FF9D47]",
  "from-[#5B3DF5] to-[#8B5CF6]",
  "from-[#00A86B] to-[#34D399]",
  "from-[#EC4899] to-[#F43F5E]",
];

export function PoolDropCard({ pool }: PoolDropCardProps) {
  const soloAvgINR = 215;
  const aovLiftRatio =
    pool.currentBatchValueINR > 0
      ? (pool.currentBatchValueINR / soloAvgINR).toFixed(1)
      : "1.0";

  return (
    <Tilt3DCard depth="subtle">
      <Card className="flex h-full flex-col justify-between overflow-hidden border-[#0F1117]/8 bg-white p-4 space-y-4">
        <div className="space-y-3.5">
          {/* Appetizing Culinary Banner */}
          <CulinaryBanner
            restaurantName={pool.restaurantName}
            rating={pool.restaurantRating}
            mode="food"
            topLeftSlot={
              <span className="inline-flex items-center rounded-full bg-black/45 px-2.5 py-0.5 text-[10px] font-bold text-white backdrop-blur-md border border-white/15">
                {pool.vibeTag ?? "Hostel Drop"}
              </span>
            }
            topRightSlot={
              <CountdownPill
                initialSeconds={pool.countdownSeconds}
                status={pool.status}
              />
            }
          />

          {/* Title & Restaurant */}
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#0F1117] leading-snug">
              {pool.title}
            </h2>
            <p className="mt-0.5 text-xs font-bold text-[#FF5200]">
              {pool.restaurantName}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#535665] line-clamp-2">
              {pool.subtitle}
            </p>
          </div>

          {/* Gate Badge */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#0F1117]/8 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#0F1117]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF5200]" />
            <span className="truncate">{pool.gateName}</span>
          </div>

          {/* Compact MOV Progress */}
          <MovProgressMeter
            currentBatchValueINR={pool.currentBatchValueINR}
            compact
          />
        </div>

        {/* Bottom Metrics & Join CTA */}
        <div className="space-y-3 border-t border-[#0F1117]/8 pt-3">
          <div className="flex items-center justify-between gap-2">
            {/* Soft-Gradient Colorful Student Avatar Stack */}
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {pool.participants.slice(0, 4).map((p, idx) => (
                  <div
                    key={p.studentId}
                    title={`${p.studentName} (${p.hostelBlock})`}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br ${
                      AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length]
                    } text-[10px] font-extrabold text-white shadow-xs`}
                  >
                    {p.studentName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                ))}
                {pool.participants.length > 4 && (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#FFF1E8] text-[10px] font-extrabold text-[#FF5200]">
                    +{pool.participants.length - 4}
                  </div>
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#535665]">
                <Users className="h-3.5 w-3.5 text-[#FF5200]" />
                {pool.participants.length}/{pool.targetParticipants}
              </span>
            </div>

            <Badge variant="savings" className="text-[11px]">
              Save ~{formatINR(pool.estimatedSavingsPerStudentINR)}/head
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-[#535665]">
            <span className="inline-flex items-center gap-1 font-medium">
              <TrendingUp className="h-3.5 w-3.5 text-[#00A86B]" />
              AOV {formatINR(pool.currentBatchValueINR)} ({aovLiftRatio}x vs ₹215)
            </span>
            <span className="font-mono font-bold text-[#FF5200]">
              {pool.couponCode}
            </span>
          </div>

          <Link href={`/pool/${pool.id}`} className="block">
            <Button
              variant={pool.status === "dispatched" ? "savings" : "primary"}
              size="md"
              className="w-full"
            >
              {pool.status === "dispatched" ? "Track Gate Drop" : "Join Drop"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Card>
    </Tilt3DCard>
  );
}
