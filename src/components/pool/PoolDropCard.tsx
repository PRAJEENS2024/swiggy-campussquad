"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Star, TrendingUp, Users } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CountdownPill } from "./CountdownPill";
import { MovProgressMeter } from "./MovProgressMeter";

interface PoolDropCardProps {
  pool: PoolDropWindow;
}

export function PoolDropCard({ pool }: PoolDropCardProps) {
  const soloAvgINR = 215;
  const aovLiftRatio =
    pool.currentBatchValueINR > 0
      ? (pool.currentBatchValueINR / soloAvgINR).toFixed(1)
      : "1.0";

  return (
    <Card
      warm
      hoverable
      className="flex flex-col justify-between p-5 space-y-4 border-[#ECE7E2]"
    >
      <div className="space-y-3">
        {/* Top Row: Vibe / Status + Countdown */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="orange" className="text-[10px]">
              {pool.vibeTag ?? "Hostel Drop"}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F8F1] px-2 py-0.5 text-[11px] font-bold text-[#147A53]">
              <Star className="h-3 w-3 fill-[#1BA672] text-[#1BA672]" />
              {pool.restaurantRating}
            </span>
          </div>
          <CountdownPill
            initialSeconds={pool.countdownSeconds}
            status={pool.status}
          />
        </div>

        {/* Title & Restaurant */}
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#1B1E24] leading-snug">
            {pool.title}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-[#535665]">
            {pool.restaurantName}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#535665] line-clamp-2">
            {pool.subtitle}
          </p>
        </div>

        {/* Gate Badge */}
        <div className="flex items-center gap-1.5 rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-semibold text-[#1B1E24]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
          <span className="truncate">{pool.gateName}</span>
        </div>

        {/* Compact MOV Progress */}
        <MovProgressMeter currentBatchValueINR={pool.currentBatchValueINR} compact />
      </div>

      {/* Bottom Metrics & Join CTA */}
      <div className="space-y-3 border-t border-[#ECE7E2] pt-3">
        <div className="flex items-center justify-between gap-2">
          {/* Participant Avatar Stack */}
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {pool.participants.slice(0, 4).map((p) => (
                <div
                  key={p.studentId}
                  title={`${p.studentName} (${p.hostelBlock})`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#1B1E24] text-[10px] font-bold text-white"
                >
                  {p.studentName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
              ))}
              {pool.participants.length > 4 && (
                <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#FFF1E6] text-[10px] font-bold text-[#FC8019]">
                  +{pool.participants.length - 4}
                </div>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#535665]">
              <Users className="h-3.5 w-3.5 text-[#FC8019]" />
              {pool.participants.length}/{pool.targetParticipants}
            </span>
          </div>

          <Badge variant="savings" className="text-[11px]">
            Save ~{formatINR(pool.estimatedSavingsPerStudentINR)}/head
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-2 text-[11px] text-[#535665]">
          <span className="inline-flex items-center gap-1 font-medium">
            <TrendingUp className="h-3.5 w-3.5 text-[#1BA672]" />
            AOV {formatINR(pool.currentBatchValueINR)} ({aovLiftRatio}x vs ₹215 solo)
          </span>
          <span className="font-mono font-bold text-[#FC8019]">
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
  );
}
