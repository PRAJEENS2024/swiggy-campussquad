"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  PackageCheck,
  Users,
  Vote,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { SquadOutingSession } from "@/types/dineout";
import { CulinaryBanner } from "@/components/brand/CulinaryBanner";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ActiveOutingCardProps {
  outing: SquadOutingSession;
}

export function ActiveOutingCard({ outing }: ActiveOutingCardProps) {
  const leadingVenue =
    outing.shortlistedVenues.find(
      (v) => v.restaurantId === outing.winningVenueId
    ) ?? outing.shortlistedVenues[0];

  return (
    <Tilt3DCard depth="subtle" glareOpacity={0.12} className="h-full">
      <Card className="h-full overflow-hidden flex flex-col justify-between p-0 border-[#5B3DF5]/18 bg-white shadow-sm hover:shadow-md">
        <div>
          <CulinaryBanner
            restaurantName={leadingVenue?.name ?? outing.title}
            rating={leadingVenue?.rating ?? 4.5}
            mode="dineout"
            topLeftSlot={<Badge variant="dineout">{outing.occasion}</Badge>}
            bottomRightSlot={
              outing.status === "booked" ? (
                <Badge variant="savings">
                  <CheckCircle2 className="h-3 w-3" />
                  Table Booked
                </Badge>
              ) : outing.status === "flipped_to_pool" ? (
                <Badge variant="orange">
                  <PackageCheck className="h-3 w-3" />
                  Flipped to Pool
                </Badge>
              ) : (
                <Badge variant="neutral">
                  <Vote className="h-3 w-3 text-[#5B3DF5]" />
                  {outing.votes.length} votes cast
                </Badge>
              )
            }
          />

          <div className="p-5 space-y-3">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#0F1117]">
                {outing.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#4B5563]">
                {outing.gateName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="neutral" className="text-[11px]">
                <Users className="h-3 w-3 text-[#5B3DF5]" />
                {outing.partySize} Friends
              </Badge>
              <Badge variant="veg" className="text-[11px]">
                {outing.vegCount}V / {outing.nonVegCount}NV
              </Badge>
              <Badge variant="savings" className="text-[11px]">
                Cap {formatINR(outing.budgetPerHeadINR)}/head
              </Badge>
            </div>

            {leadingVenue && (
              <div className="rounded-xl border border-[#EDE9FE] bg-[#F3F0FF]/70 p-3 text-xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#5B3DF5]">
                  Leading Venue
                </p>
                <div className="mt-0.5 flex items-center justify-between gap-2">
                  <span className="truncate font-bold text-[#0F1117]">
                    {leadingVenue.name}
                  </span>
                  <span className="shrink-0 font-extrabold text-[#047857]">
                    {formatINR(leadingVenue.costBreakdown.netPerHeadINR)}/head
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#E5E7EB] px-5 py-3.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4B5563]">
            <CalendarClock className="h-3.5 w-3.5 text-[#5B3DF5]" />
            {outing.timePreference}
          </span>
          <Link href={`/dineout/${outing.id}`}>
            <Button variant="dineout" size="sm">
              {outing.status === "booked" ? "View Pass" : "Open Poll / Book"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </Card>
    </Tilt3DCard>
  );
}
