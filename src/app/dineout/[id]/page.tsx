"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, UtensilsCrossed } from "lucide-react";
import { useOutingStore } from "@/context/OutingContext";
import type { DineoutSlotOption } from "@/types/dineout";
import { Button } from "@/components/ui/Button";
import { ProtectedRouteGate } from "@/components/auth/ProtectedRouteGate";
import { ConfirmedBookingPass } from "@/components/dineout/ConfirmedBookingPass";
import { DineoutSlotPicker } from "@/components/dineout/DineoutSlotPicker";
import { OutingRoomHeader } from "@/components/dineout/OutingRoomHeader";
import { PerHeadBillEstimator } from "@/components/dineout/PerHeadBillEstimator";
import { SquadVotePollCard } from "@/components/dineout/SquadVotePollCard";
import { StayInFlipCard } from "@/components/dineout/StayInFlipCard";
import { TableBookingDrawer } from "@/components/dineout/TableBookingDrawer";

export default function SquadOutingRoomPage() {
  const params = useParams<{ id: string }>();
  const outingId = params?.id ?? "";

  const { getOuting, fetchOutingById } = useOutingStore();
  const [selectedSlot, setSelectedSlot] = useState<DineoutSlotOption | null>(
    null
  );
  const [isBookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [hasCheckedServer, setHasCheckedServer] = useState(false);

  const outing = getOuting(outingId);

  useEffect(() => {
    if (!outingId) return;
    let active = true;
    void fetchOutingById(outingId).finally(() => {
      if (active) setHasCheckedServer(true);
    });
    return () => {
      active = false;
    };
  }, [fetchOutingById, outingId]);

  if (!outing) {
    return (
      <ProtectedRouteGate>
      <div className="mx-auto max-w-3xl px-4 py-12 text-center space-y-4">
        <UtensilsCrossed className="mx-auto h-10 w-10 text-[#FF5200]" />
        <h1 className="font-display text-2xl font-extrabold text-[#02060C]">
          {hasCheckedServer
            ? "Squad Outing Poll Not Found"
            : "Loading Squad Outing Room..."}
        </h1>
        <p className="text-sm text-[#535665]">
          {hasCheckedServer
            ? "This squad poll may have been reset or expired."
            : "Syncing votes, venue scores, and Swiggy Dineout slots..."}
        </p>
        <Link href="/dineout">
          <Button variant="dineout" size="md">
            <ArrowLeft className="h-4 w-4" />
            Back to Squad Concierge
          </Button>
        </Link>
      </div>
      </ProtectedRouteGate>
    );
  }

  const winningVenue =
    outing.shortlistedVenues.find(
      (v) => v.restaurantId === outing.winningVenueId
    ) ?? outing.shortlistedVenues[0];

  return (
    <ProtectedRouteGate>
    <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 pt-6 md:pt-8 pb-12 sm:px-6 lg:px-8">
      <OutingRoomHeader outing={outing} />

      {outing.reservation && <ConfirmedBookingPass outing={outing} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Live Squad Voting + Per-Head Budget */}
        <div className="space-y-6 lg:col-span-7">
          <SquadVotePollCard outing={outing} />
          {winningVenue && (
            <PerHeadBillEstimator
              venue={winningVenue}
              partySize={outing.partySize}
              budgetCapPerHeadINR={outing.budgetPerHeadINR}
            />
          )}
        </div>

        {/* Right Column: Live Slot Picker + Stay-In Hostel Party Flip */}
        <div className="space-y-6 lg:col-span-5">
          {winningVenue && (
            <DineoutSlotPicker
              venue={winningVenue}
              partySize={outing.partySize}
              preferredDate={outing.preferredDate}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
              onOpenBookingDrawer={() => setBookingDrawerOpen(true)}
              disabled={outing.status === "booked"}
            />
          )}

          <StayInFlipCard outing={outing} />
        </div>
      </div>

      {winningVenue && (
        <TableBookingDrawer
          outing={outing}
          venue={winningVenue}
          slot={selectedSlot}
          isOpen={isBookingDrawerOpen}
          onClose={() => setBookingDrawerOpen(false)}
        />
      )}
    </div>
    </ProtectedRouteGate>
  );
}
