"use client";

import React from "react";
import {
  CheckCircle2,
  Cpu,
  MapPin,
  Plus,
  Star,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScoredDineoutVenue } from "@/types/dineout";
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
    <Card
      hoverable
      className={cn(
        "flex flex-col justify-between p-5 space-y-4 transition-all",
        isShortlisted
          ? "border-[#6C47FF] bg-gradient-to-br from-white via-white to-[#F1EDFF]/70 ring-2 ring-[#6C47FF]/20"
          : "border-[#ECE7E2] bg-white"
      )}
    >
      <div className="space-y-3.5">
        {/* Top Row: AI Match Score + Rating & Capacity */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#6C47FF] text-white shadow-sm">
              <span className="font-display text-base font-extrabold leading-none">
                {venue.matchScore}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-wider opacity-85">
                Match
              </span>
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#1B1E24] leading-snug">
                {venue.name}
              </h3>
              <p className="text-xs text-[#535665]">
                {venue.cuisines.join(" • ")}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F8F1] px-2 py-0.5 text-xs font-bold text-[#147A53]">
            <Star className="h-3 w-3 fill-[#1BA672] text-[#1BA672]" />
            {venue.rating}
          </span>
        </div>

        {/* Deal & Per-Head Pill */}
        <div className="space-y-2">
          <DineoutDealBadge
            discountPercent={venue.dineoutDiscountPercent}
            dineCashCreditINR={venue.costBreakdown.studentDineCashCreditINR}
          />
          <PerHeadSavingsPill breakdown={venue.costBreakdown} />
        </div>

        {/* Veg / Non-Veg Balance Meter & Capacity */}
        <div className="rounded-xl border border-[#ECE7E2] bg-[#FFFDFB] p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold">
            <span className="text-[#147A53]">
              Dietary Harmony: {venue.vegHarmonyPercent}%
            </span>
            <span className="inline-flex items-center gap-1 text-[#535665]">
              <Users className="h-3 w-3 text-[#6C47FF]" />
              Up to {venue.maxGroupCapacity} seats
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1EDFF]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1BA672] to-[#6C47FF]"
              style={{ width: `${venue.vegHarmonyPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#535665]">
            <span>
              {venue.vegDishCount} Veg • {venue.nonVegDishCount} Non-Veg hits
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#FC8019]" />
              {venue.distanceKm} km
            </span>
          </div>
        </div>

        {/* AI Rationale Bullets */}
        <ul className="space-y-1.5 text-xs text-[#535665]">
          {venue.aiRationale.map((reason) => (
            <li key={reason} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6C47FF]" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 border-t border-[#ECE7E2] pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onInspectMcp(venue)}
          className="shrink-0"
        >
          <Cpu className="h-3.5 w-3.5 text-[#6C47FF]" />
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
  );
}
