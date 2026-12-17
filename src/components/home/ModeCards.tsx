"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  PackageCheck,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { usePoolStore } from "@/context/PoolContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function ModeCards() {
  const { selectedGate } = useCampus();
  const { pools } = usePoolStore();
  const { outings } = useOutingStore();
  const activePoolCount = Math.max(selectedGate.activePoolsCount, pools.length);
  const topOuting = outings[0];

  return (
    <section aria-labelledby="mode-launchpad-heading" className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#FC8019]">
            Choose Your Campus Mode
          </p>
          <h2
            id="mode-launchpad-heading"
            className="font-display text-2xl font-extrabold text-[#1B1E24]"
          >
            Dual-Engine Campus Launchpad
          </h2>
        </div>
        <p className="text-xs font-medium text-[#535665]">
          Active Drop Gate:{" "}
          <span className="font-bold text-[#1B1E24]">{selectedGate.name}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Mode 1: Hostel Pool-Drop */}
        <Card
          hoverable
          className="relative overflow-hidden border-[#FC8019]/25 bg-gradient-to-br from-white via-white to-[#FFF7F2] p-6 sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FC8019] text-white shadow-[0_8px_20px_-6px_rgba(252,128,25,0.5)]">
              <PackageCheck className="h-6 w-6" />
            </div>
            <Badge variant="orange">
              <Clock className="h-3 w-3" />
              {activePoolCount} Drops Active Now
            </Badge>
          </div>

          <h3 className="mt-5 font-display text-xl font-extrabold text-[#1B1E24]">
            Hostel Pool-Drop
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#535665]">
            Merge solo hostel cravings into a single gate-anchored batch window.
            Unlock bulk Swiggy Food MCP coupons and eliminate solo delivery fees.
          </p>

          <ul className="mt-5 space-y-2.5 text-xs font-medium text-[#1B1E24]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1BA672]" />
              <span>
                ₹0 delivery fee once squad batch crosses ₹499 threshold
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1BA672]" />
              <span>
                One-handoff rider crate at {selectedGate.name} ({selectedGate.batchedWaitMinutes}m wait)
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1BA672]" />
              <span>
                Auto-computed itemized UPI split per hostel room
              </span>
            </li>
          </ul>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#ECE7E2] pt-4">
            <span className="text-xs font-semibold text-[#535665]">
              Powered by <code className="text-[#FC8019]">mcp.swiggy.com/food</code>
            </span>
            <Link href="/pool">
              <Button variant="primary" size="md">
                Enter Pool-Drop
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>

        {/* Mode 2: Squad Dineout Concierge */}
        <Card
          hoverable
          className="relative overflow-hidden border-[#6C47FF]/25 bg-gradient-to-br from-white via-white to-[#F1EDFF]/70 p-6 sm:p-7"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#6C47FF] text-white shadow-[0_8px_20px_-6px_rgba(108,71,255,0.45)]">
              <UtensilsCrossed className="h-6 w-6" />
            </div>
            <Badge variant="dineout">
              <Sparkles className="h-3 w-3" />
              {outings.length} Active Squad Polls
            </Badge>
          </div>

          <h3 className="mt-5 font-display text-xl font-extrabold text-[#1B1E24]">
            Squad Dineout Concierge
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#535665]">
            Planning a post-exam treat or birthday bash? Balance Veg, Non-Veg,
            Egg & Jain preferences against live Swiggy Dineout table deals.
          </p>

          <ul className="mt-5 space-y-2.5 text-xs font-medium text-[#1B1E24]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6C47FF]" />
              <span>
                Instant dietary-split scoring for 4–24 student groups
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6C47FF]" />
              <span>
                Up to 35% off total bill + Student Rewards perks
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6C47FF]" />
              <span>
                Real-time slot reservation & transparent per-head budget split
              </span>
            </li>
          </ul>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE7E2] pt-4">
            {topOuting ? (
              <Link
                href={`/dineout/${topOuting.id}`}
                className="text-xs font-bold text-[#6C47FF] hover:underline truncate max-w-[210px]"
              >
                Live Poll: {topOuting.title} →
              </Link>
            ) : (
              <span className="text-xs font-semibold text-[#535665]">
                Powered by{" "}
                <code className="text-[#6C47FF]">mcp.swiggy.com/dineout</code>
              </span>
            )}
            <Link href="/dineout">
              <Button variant="dineout" size="md">
                Launch Concierge
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
