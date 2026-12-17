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
    <Card
      hoverable
      className="flex flex-col justify-between p-5 space-y-4 border-[#6C47FF]/20 bg-white"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="dineout">{outing.occasion}</Badge>
          {outing.status === "booked" ? (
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
              <Vote className="h-3 w-3 text-[#6C47FF]" />
              {outing.votes.length} votes cast
            </Badge>
          )}
        </div>

        <div>
          <h3 className="font-display text-lg font-extrabold text-[#1B1E24]">
            {outing.title}
          </h3>
          <p className="mt-0.5 text-xs text-[#535665]">{outing.gateName}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="neutral" className="text-[11px]">
            <Users className="h-3 w-3 text-[#6C47FF]" />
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
          <div className="rounded-xl border border-[#ECE7E2] bg-[#F1EDFF]/45 p-3 text-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6C47FF]">
              Leading Venue
            </p>
            <div className="mt-0.5 flex items-center justify-between gap-2">
              <span className="truncate font-bold text-[#1B1E24]">
                {leadingVenue.name}
              </span>
              <span className="shrink-0 font-extrabold text-[#147A53]">
                {formatINR(leadingVenue.costBreakdown.netPerHeadINR)}/head
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#ECE7E2] pt-3">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#535665]">
          <CalendarClock className="h-3.5 w-3.5 text-[#6C47FF]" />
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
  );
}
