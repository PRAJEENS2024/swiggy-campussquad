"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { UtensilsCrossed, Vote } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import {
  CAMPUS_OUTING_PRESETS,
  parseSquadOutingPrompt,
} from "@/lib/dineout/prompt-parser";
import { rankDineoutVenues } from "@/lib/dineout/venue-scorer";
import type { ScoredDineoutVenue } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { ProtectedRouteGate } from "@/components/auth/ProtectedRouteGate";
import { ActiveOutingCard } from "@/components/dineout/ActiveOutingCard";
import { DietaryAndBudgetBar } from "@/components/dineout/DietaryAndBudgetBar";
import { LiveDineoutResultsGrid } from "@/components/dineout/LiveDineoutResultsGrid";
import { SquadPromptComposer } from "@/components/dineout/SquadPromptComposer";
import { VenueDetailsModal } from "@/components/dineout/VenueDetailsModal";

export default function SquadDineoutPage() {
  const router = useRouter();
  const { selectedCampus, selectedGate, student } = useCampus();
  const {
    outings,
    isBusyMcp,
    searchDineoutVenuesViaMcp,
    createNewOuting,
  } = useOutingStore();

  const [promptText, setPromptText] = useState(CAMPUS_OUTING_PRESETS[0].prompt);
  const parsedFromPrompt = useMemo(
    () => parseSquadOutingPrompt(promptText),
    [promptText]
  );

  const [overridePartySize, setOverridePartySize] = useState<number | null>(
    null
  );
  const [overrideVegCount, setOverrideVegCount] = useState<number | null>(null);
  const [overrideBudget, setOverrideBudget] = useState<number | null>(null);

  const partySize = overridePartySize ?? parsedFromPrompt.partySize;
  const vegCount = Math.min(
    partySize,
    overrideVegCount ?? parsedFromPrompt.vegCount
  );
  const nonVegCount = Math.max(0, partySize - vegCount);
  const budgetPerHeadINR = overrideBudget ?? parsedFromPrompt.budgetPerHeadINR;

  const effectiveParsed = useMemo(
    () => ({
      ...parsedFromPrompt,
      partySize,
      vegCount,
      nonVegCount,
      budgetPerHeadINR,
    }),
    [budgetPerHeadINR, nonVegCount, parsedFromPrompt, partySize, vegCount]
  );

  const rankedVenues = useMemo(
    () =>
      rankDineoutVenues({
        campusId: selectedCampus.id,
        partySize,
        budgetPerHeadINR,
        vegCount,
        nonVegCount,
        vibe: parsedFromPrompt.vibe,
        hasStudentRewards: student.hasSwiggyStudentRewards,
      }),
    [
      budgetPerHeadINR,
      nonVegCount,
      parsedFromPrompt.vibe,
      partySize,
      selectedCampus.id,
      student.hasSwiggyStudentRewards,
      vegCount,
    ]
  );

  const [mcpResults, setMcpResults] = useState<ScoredDineoutVenue[] | null>(
    null
  );
  const displayedVenues = mcpResults ?? rankedVenues;

  const [shortlistedIds, setShortlistedIds] = useState<string[]>(() =>
    rankedVenues.slice(0, 3).map((v) => v.restaurantId)
  );
  const [inspectVenue, setInspectVenue] = useState<ScoredDineoutVenue | null>(
    null
  );
  const [isLaunchingPoll, setIsLaunchingPoll] = useState(false);

  const handlePromptChange = (next: string) => {
    setPromptText(next);
    setOverridePartySize(null);
    setOverrideVegCount(null);
    setOverrideBudget(null);
    setMcpResults(null);
  };

  const handleMcpSearch = async () => {
    const scored = await searchDineoutVenuesViaMcp({
      campusId: selectedCampus.id,
      partySize,
      budgetPerHeadINR,
      vegCount,
      nonVegCount,
      vibe: parsedFromPrompt.vibe,
    });
    setMcpResults(scored);
    setShortlistedIds(scored.slice(0, 3).map((v) => v.restaurantId));
  };

  const handleToggleShortlist = (restaurantId: string) => {
    setShortlistedIds((prev) => {
      if (prev.includes(restaurantId)) {
        return prev.filter((id) => id !== restaurantId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), restaurantId];
      }
      return [...prev, restaurantId];
    });
  };

  const handleLaunchPoll = async () => {
    if (shortlistedIds.length === 0) return;
    setIsLaunchingPoll(true);
    try {
      const created = await createNewOuting({
        title: `${parsedFromPrompt.occasion} (${partySize} Friends)`,
        campusId: selectedCampus.id,
        gateId: selectedGate.id,
        occasion: parsedFromPrompt.occasion,
        vibe: parsedFromPrompt.vibe,
        rawPrompt: promptText,
        partySize,
        budgetPerHeadINR,
        vegCount,
        nonVegCount,
        timePreference: parsedFromPrompt.timePreference,
        preferredDate: parsedFromPrompt.preferredDate,
        shortlistedVenueIds: shortlistedIds,
      });

      if (created) {
        router.push(`/dineout/${created.id}`);
      }
    } finally {
      setIsLaunchingPoll(false);
    }
  };

  return (
    <ProtectedRouteGate>
    <div className="min-h-screen bg-[#FFF7F2]">
      {/* Seamless Full-Bleed #FF5200 Swiggy Orange Hero Header */}
      <section className="swiggy-hero-canvas relative overflow-hidden pt-6 pb-8 md:pt-8 md:pb-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-2">
          <Badge className="border-white/30 bg-white/20 text-white">
            <UtensilsCrossed className="h-3 w-3" />
            AI Squad Outing Concierge
          </Badge>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Squad Dineout Planner &amp; Dietary Harmonizer
          </h1>
          <p className="max-w-2xl text-sm text-white/90">
            Turn messy hostel group chats into ranked Swiggy Dineout matches,
            1-click squad polls, and instant table passes.
          </p>
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-7xl space-y-7 px-4 pt-6 md:pt-8 pb-12 sm:px-6 lg:px-8">

      {/* Natural Language Prompt Composer */}
      <SquadPromptComposer
        promptText={promptText}
        onPromptChange={handlePromptChange}
        parsed={effectiveParsed}
        onSubmitSearch={() => void handleMcpSearch()}
        isSearching={isBusyMcp}
      />

      {/* Interactive Dietary & Budget Bar */}
      <DietaryAndBudgetBar
        partySize={partySize}
        vegCount={vegCount}
        nonVegCount={nonVegCount}
        budgetPerHeadINR={budgetPerHeadINR}
        onPartySizeChange={(n) => {
          setOverridePartySize(n);
          setMcpResults(null);
        }}
        onVegCountChange={(v) => {
          setOverrideVegCount(v);
          setMcpResults(null);
        }}
        onBudgetChange={(b) => {
          setOverrideBudget(b);
          setMcpResults(null);
        }}
      />

      {/* Ranked Dineout Venues + Shortlist Tray */}
      <LiveDineoutResultsGrid
        venues={displayedVenues}
        shortlistedIds={shortlistedIds}
        onToggleShortlist={handleToggleShortlist}
        onInspectMcp={(venue) => setInspectVenue(venue)}
        onLaunchPoll={() => void handleLaunchPoll()}
        isLaunchingPoll={isLaunchingPoll}
      />

      {/* Active Campus Squad Outings Feed */}
      <section className="space-y-4 border-t border-[#FF5200]/15 pt-6">
        <div className="flex items-center gap-2">
          <Vote className="h-4 w-4 text-[#FF5200]" />
          <h2 className="font-display text-xl font-extrabold text-[#02060C]">
            Active Campus Squad Outings ({outings.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {outings.map((outing) => (
            <ActiveOutingCard key={outing.id} outing={outing} />
          ))}
        </div>
      </section>

      {/* Venue Details & Slots Modal */}
      <VenueDetailsModal
        venue={inspectVenue}
        partySize={partySize}
        isOpen={Boolean(inspectVenue)}
        onClose={() => setInspectVenue(null)}
        onShortlist={handleToggleShortlist}
      />
      </div>
    </div>
    </ProtectedRouteGate>
  );
}
