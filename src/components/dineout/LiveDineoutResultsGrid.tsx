"use client";

import React from "react";
import { ArrowRight, Sparkles, Vote } from "lucide-react";
import type { ScoredDineoutVenue } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { VenueMatchCard } from "./VenueMatchCard";

interface LiveDineoutResultsGridProps {
  venues: ScoredDineoutVenue[];
  shortlistedIds: string[];
  onToggleShortlist: (restaurantId: string) => void;
  onInspectMcp: (venue: ScoredDineoutVenue) => void;
  onLaunchPoll: () => void;
  isLaunchingPoll: boolean;
}

export function LiveDineoutResultsGrid({
  venues,
  shortlistedIds,
  onToggleShortlist,
  onInspectMcp,
  onLaunchPoll,
  isLaunchingPoll,
}: LiveDineoutResultsGridProps) {
  const shortlistedVenues = venues.filter((v) =>
    shortlistedIds.includes(v.restaurantId)
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#6C47FF]" />
            <h2 className="font-display text-xl font-extrabold text-[#1B1E24]">
              AI-Ranked Dineout Venues ({venues.length})
            </h2>
          </div>
          <p className="text-xs text-[#535665]">
            Scored across budget fit, veg/non-veg harmony, seating capacity &amp;
            Dineout deals. Shortlist 2–3 venues for your squad vote.
          </p>
        </div>

        <Badge variant="dineout">
          {shortlistedIds.length} shortlisted for poll
        </Badge>
      </div>

      {/* Shortlist Selection Tray */}
      <Card className="border-[#6C47FF]/30 bg-[#F1EDFF]/65 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F2FE0]">
              <Vote className="h-4 w-4" />
              Squad Poll Tray:
            </span>
            {shortlistedVenues.length === 0 ? (
              <span className="text-xs text-[#535665]">
                Click &ldquo;Shortlist for Poll&rdquo; on any venue card below.
              </span>
            ) : (
              shortlistedVenues.map((v) => (
                <Badge key={v.restaurantId} variant="dineout">
                  {v.name} ({v.matchScore}%)
                </Badge>
              ))
            )}
          </div>

          <Button
            type="button"
            variant="dineout"
            size="md"
            disabled={shortlistedVenues.length === 0}
            isLoading={isLaunchingPoll}
            onClick={onLaunchPoll}
            className="shrink-0"
          >
            Launch Squad Vote Poll
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      {/* Venues Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {venues.map((venue) => (
          <VenueMatchCard
            key={venue.restaurantId}
            venue={venue}
            isShortlisted={shortlistedIds.includes(venue.restaurantId)}
            onToggleShortlist={onToggleShortlist}
            onInspectMcp={onInspectMcp}
          />
        ))}
      </div>
    </section>
  );
}
