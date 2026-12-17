"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CloudRain, PackageCheck, Sparkles } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { formatINR } from "@/lib/utils";
import type { SquadOutingSession } from "@/types/dineout";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface StayInFlipCardProps {
  outing: SquadOutingSession;
}

export function StayInFlipCard({ outing }: StayInFlipCardProps) {
  const router = useRouter();
  const { selectedGate } = useCampus();
  const { flipOutingToHostelPool } = useOutingStore();
  const [isFlipping, setIsFlipping] = useState(false);

  const handleFlip = async () => {
    setIsFlipping(true);
    try {
      const createdPool = await flipOutingToHostelPool(outing.id);
      if (createdPool) {
        router.push(`/pool/${createdPool.id}`);
      }
    } finally {
      setIsFlipping(false);
    }
  };

  return (
    <Tilt3DCard depth="subtle" glareOpacity={0.14}>
      <div className="relative overflow-hidden rounded-2xl border border-[#FF5200]/30 bg-gradient-to-br from-[#F3F0FF] via-white to-[#FFF5EF] p-5 shadow-md space-y-3.5">
        {/* Split Flame-to-Violet Ambient Ribbon */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#5B3DF5] via-[#7C3AED] to-[#FF5200]" />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#5B3DF5] to-[#FF5200] text-white shadow-sm">
              <CloudRain className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#0F1117]">
                Raining or Staying In Campus?
              </h3>
              <p className="text-xs font-medium text-[#4B5563]">
                Cross-Ecosystem Flip:{" "}
                <span className="text-[#5B3DF5] font-semibold">
                  Swiggy Dineout
                </span>{" "}
                →{" "}
                <span className="text-[#FF5200] font-semibold">
                  Swiggy Food Pool-Drop
                </span>
              </p>
            </div>
          </div>
          <Badge variant="orange" className="gap-1">
            <SwiggyPinMark size={14} />
            1-Click Flip
          </Badge>
        </div>

        <p className="text-xs leading-relaxed text-[#4B5563]">
          Convert all{" "}
          <strong className="text-[#0F1117]">
            {outing.partySize} friends
          </strong>{" "}
          ({outing.vegCount}V / {outing.nonVegCount}NV) and your{" "}
          <strong className="text-[#0F1117]">
            {formatINR(outing.budgetPerHeadINR)}/head
          </strong>{" "}
          {outing.occasion} directly into a batched{" "}
          <strong className="text-[#FF5200]">Hostel Party Pool-Drop</strong> at{" "}
          <span className="font-semibold text-[#0F1117]">
            {selectedGate.name}
          </span>
          .
        </p>

        {outing.flippedPoolId ? (
          <Link href={`/pool/${outing.flippedPoolId}`} className="block">
            <Button variant="primary" size="md" className="w-full">
              <PackageCheck className="h-4 w-4" />
              Open Flipped Hostel Party Pool
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="md"
            isLoading={isFlipping}
            onClick={() => void handleFlip()}
            className="w-full shadow-[0_10px_24px_-6px_rgba(255,82,0,0.45)]"
          >
            <Sparkles className="h-4 w-4" />
            Stay-In Hostel Party Flip → Launch Pool-Drop
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </Tilt3DCard>
  );
}
