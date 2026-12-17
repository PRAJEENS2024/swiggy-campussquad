"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CloudRain, PackageCheck, Sparkles } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { formatINR } from "@/lib/utils";
import type { SquadOutingSession } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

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
    <Card className="overflow-hidden border-[#FC8019]/35 bg-gradient-to-br from-[#FFF1E6] via-white to-[#FFF7F2] p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC8019] text-white">
            <CloudRain className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-base font-extrabold text-[#1B1E24]">
              Raining or Staying In Campus?
            </h3>
            <p className="text-xs text-[#535665]">
              Cross-Ecosystem Flip: Swiggy Dineout → Swiggy Food Pool-Drop
            </p>
          </div>
        </div>
        <Badge variant="orange">1-Click Flip</Badge>
      </div>

      <p className="text-xs leading-relaxed text-[#535665]">
        Convert all <strong className="text-[#1B1E24]">{outing.partySize} friends</strong>{" "}
        ({outing.vegCount}V / {outing.nonVegCount}NV) and your{" "}
        <strong className="text-[#1B1E24]">
          {formatINR(outing.budgetPerHeadINR)}/head
        </strong>{" "}
        {outing.occasion} directly into a batched{" "}
        <strong className="text-[#FC8019]">Hostel Party Pool-Drop</strong> at{" "}
        <span className="font-semibold text-[#1B1E24]">{selectedGate.name}</span>.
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
          className="w-full"
        >
          <Sparkles className="h-4 w-4" />
          Stay-In Hostel Party Flip → Launch Pool-Drop
          <ArrowRight className="h-4 w-4" />
        </Button>
      )}
    </Card>
  );
}
