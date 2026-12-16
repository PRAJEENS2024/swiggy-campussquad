"use client";

import React from "react";
import { Bike, Clock, TrendingUp } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { Card } from "@/components/ui/Card";

interface GateBatchingImpactStripProps {
  pool: PoolDropWindow;
}

export function GateBatchingImpactStrip({
  pool,
}: GateBatchingImpactStripProps) {
  const { campuses } = useCampus();
  const campus = campuses.find((c) => c.id === pool.campusId) ?? campuses[0];
  const gate =
    campus.gates.find((g) => g.id === pool.gateId) ?? campus.gates[0];

  const participantCount = Math.max(1, pool.participants.length);
  const soloGateMinutes = participantCount * gate.avgWaitMinutes;
  const batchedGateMinutes = gate.batchedWaitMinutes;
  const waitTimeSaved = Math.max(0, soloGateMinutes - batchedGateMinutes);
  const aovLift = (pool.currentBatchValueINR / 215).toFixed(1);

  return (
    <Card className="border-[#1B1E24]/10 bg-[#1B1E24] p-4 sm:p-5 text-white">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FC8019]/20 text-[#FC8019]">
            <Bike className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
              Rider Consolidation
            </p>
            <p className="font-display text-sm font-extrabold sm:text-base">
              {participantCount} Solo Riders → 1 Batched Swiggy Rider
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1BA672]/20 text-[#1BA672]">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
              Gate Wait Time Saved
            </p>
            <p className="font-display text-sm font-extrabold sm:text-base">
              {waitTimeSaved} mins saved ({batchedGateMinutes}m vs{" "}
              {soloGateMinutes}m)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6C47FF]/25 text-[#A793FF]">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
              Swiggy Basket AOV Lift
            </p>
            <p className="font-display text-sm font-extrabold sm:text-base">
              {formatINR(pool.currentBatchValueINR)} ({aovLift}x vs solo)
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
