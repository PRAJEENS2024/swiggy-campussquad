"use client";

import React from "react";
import {
  CheckCircle2,
  Cpu,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScoredDineoutVenue } from "@/types/dineout";
import { CulinaryBanner } from "@/components/brand/CulinaryBanner";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DineoutDealBadge, PerHeadSavingsPill } from "./DineoutDealBadge";

interface VenueMatchCardProps {
  venue: ScoredDineoutVenue;
  isShortlisted: boolean;
  onToggleShortlist: (restaurantId: string) => void;
  onInspectMcp: (venue: ScoredDineoutVenue) => void;
}

export function VenueMatchCard({
  venue,
  isShortlisted,
  onToggleShortlist,
  onInspectMcp,
}: VenueMatchCardProps) {
  return (
    <Tilt3DCard depth="subtle" glareOpacity={0.12} className="h-full">
      <Card
        className={cn(
          "h-full overflow-hidden flex flex-col justify-between transition-all p-0",
          isShortlisted
            ? "border-[#5B3DF5] bg-gradient-to-br from-white via-white to-[#F3F0FF] ring-2 ring-[#5B3DF5]/20 shadow-lg"
            : "border-[#E5E7EB] bg-white shadow-sm hover:shadow-md"
        )}
      >
        <div>
          <CulinaryBanner
            restaurantName={venue.name}
            rating={venue.rating}
            mode="dineout"
            topLeftSlot={
              <div className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C3AED] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
                <span>{venue.matchScore}%</span>
                <span className="font-semibold text-white/85">AI Match</span>
              </div>
            }
            bottomRightSlot={
              <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                <MapPin className="h-3 w-3 text-[#FF7A1A]" />
                {venue.distanceKm} km
              </span>
            }
          />

          <div className="p-5 space-y-3.5">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#0F1117] leading-snug">
                {venue.name}
              </h3>
              <p className="text-xs text-[#4B5563]">
                {venue.cuisines.join(" • ")}
              </p>
            </div>

            {/* Deal & Per-Head Pill */}
            <div className="space-y-2">
              <DineoutDealBadge
                discountPercent={venue.dineoutDiscountPercent}
                dineCashCreditINR={
                  venue.costBreakdown.studentDineCashCreditINR
                }
              />
              <PerHeadSavingsPill breakdown={venue.costBreakdown} />
            </div>

            {/* Veg / Non-Veg Balance Meter & Capacity */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F6F2]/75 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[#047857]">
                  Dietary Harmony: {venue.vegHarmonyPercent}%
                </span>
                <span className="inline-flex items-center gap-1 text-[#4B5563]">
                  <Users className="h-3 w-3 text-[#5B3DF5]" />
                  Up to {venue.maxGroupCapacity} seats
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE9FE]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00A86B] to-[#5B3DF5]"
                  style={{ width: `${venue.vegHarmonyPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#4B5563]">
                <span>
                  {venue.vegDishCount} Veg • {venue.nonVegDishCount} Non-Veg hits
                </span>
                <span className="font-semibold text-[#5B3DF5]">
                  Dineout Partner
                </span>
              </div>
            </div>

            {/* AI Rationale Bullets */}
            <ul className="space-y-1.5 text-xs text-[#4B5563]">
              {venue.aiRationale.map((reason) => (
                <li key={reason} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B3DF5]" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 border-t border-[#E5E7EB] px-5 py-3.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onInspectMcp(venue)}
            className="shrink-0"
          >
            <Cpu className="h-3.5 w-3.5 text-[#5B3DF5]" />
            Inspect via MCP
          </Button>

          <Button
            type="button"
            variant={isShortlisted ? "savings" : "dineout"}
            size="sm"
            onClick={() => onToggleShortlist(venue.restaurantId)}
            className="flex-1"
          >
            {isShortlisted ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Shortlisted
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Shortlist for Poll
              </>
            )}
          </Button>
        </div>
      </Card>
    </Tilt3DCard>
  );
}
