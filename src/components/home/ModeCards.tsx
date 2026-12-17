"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { usePoolStore } from "@/context/PoolContext";
import {
  SwiggyDineoutLockup,
  SwiggyPinMark,
} from "@/components/brand/SwiggyLogo";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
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
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#FF5200]">
            Choose Your Campus Mode
          </p>
          <h2
            id="mode-launchpad-heading"
            className="font-display text-2xl font-extrabold text-[#0F1117]"
          >
            Dual-Engine Campus Launchpad
          </h2>
        </div>
        <p className="text-xs font-medium text-[#535665]">
          Active Drop Gate:{" "}
          <span className="font-bold text-[#0F1117]">{selectedGate.name}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Mode 1: Hostel Pool-Drop (Warm Alabaster + Flame Orange) */}
        <Tilt3DCard depth="subtle">
          <Card className="relative flex h-full flex-col justify-between overflow-hidden border-[#FF5200]/20 bg-gradient-to-br from-white via-white to-[#FFF1E8]/85 p-6 sm:p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1E8] border border-[#FF5200]/20 shadow-xs">
                    <SwiggyPinMark size={30} />
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF5200]">
                      Swiggy Food MCP
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-[#0F1117]">
                      Hostel Pool-Drop
                    </h3>
                  </div>
                </div>
                <Badge variant="orange">
                  <Clock className="h-3 w-3" />
                  {activePoolCount} Active
                </Badge>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#535665]">
                Merge solo hostel cravings into a single gate-anchored batch
                window. Unlock bulk Swiggy Food MCP coupons and eliminate solo
                delivery fees.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs font-semibold text-[#0F1117]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A86B]" />
                  <span>
                    ₹0 delivery fee once squad batch crosses ₹199 / ₹499 tiers
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A86B]" />
                  <span>
                    One-handoff Squad Crate at {selectedGate.name} (
                    {selectedGate.batchedWaitMinutes}m wait)
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A86B]" />
                  <span>
                    Auto-computed itemized UPI split per hostel room
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#0F1117]/8 pt-4">
              <span className="font-mono text-[11px] font-semibold text-[#535665]">
                mcp.swiggy.com/food
              </span>
              <Link href="/pool">
                <Button variant="primary" size="md">
                  Enter Pool-Drop
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </Tilt3DCard>

        {/* Mode 2: Squad Dineout Concierge (Obsidian Royal Violet Dark Glass) */}
        <Tilt3DCard depth="subtle" glareOpacity={0.18}>
          <div className="surface-obsidian-violet relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 text-white shadow-[0_18px_40px_-12px_rgba(15,17,23,0.45)] sm:p-7">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <SwiggyDineoutLockup theme="dark" />
                  <h3 className="font-display text-xl font-extrabold text-white">
                    Squad Dineout Concierge
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#C4B5FD]/30 bg-[#5B3DF5]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#E9D5FF]">
                  <Sparkles className="h-3 w-3" />
                  {outings.length} Polls
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-white/75">
                Planning a post-exam treat or birthday bash? Balance Veg,
                Non-Veg, Egg &amp; Jain preferences against live Swiggy Dineout
                group table deals.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs font-medium text-white/90">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" />
                  <span>
                    AI dietary-split scoring for 4–24 student groups
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" />
                  <span>
                    Up to 35% off total bill + Student DineCash perks
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#34D399]" />
                  <span>
                    1-click Stay-In Hostel Party Flip if weather turns
                  </span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-4">
              {topOuting ? (
                <Link
                  href={`/dineout/${topOuting.id}`}
                  className="text-xs font-bold text-[#C4B5FD] hover:text-white hover:underline truncate max-w-[200px]"
                >
                  Live Poll: {topOuting.title} →
                </Link>
              ) : (
                <span className="font-mono text-[11px] text-white/60">
                  mcp.swiggy.com/dineout
                </span>
              )}
              <Link href="/dineout">
                <Button variant="dineout" size="md">
                  Launch Concierge
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </Tilt3DCard>
      </div>
    </section>
  );
}
