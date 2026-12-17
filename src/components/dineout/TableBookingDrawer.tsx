"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarClock,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { formatINR } from "@/lib/utils";
import type {
  DineoutSlotOption,
  ScoredDineoutVenue,
  SquadOutingSession,
} from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SlideOver } from "@/components/ui/Drawer";

interface TableBookingDrawerProps {
  outing: SquadOutingSession;
  venue: ScoredDineoutVenue;
  slot: DineoutSlotOption | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TableBookingDrawer({
  outing,
  venue,
  slot,
  isOpen,
  onClose,
}: TableBookingDrawerProps) {
  const { student } = useCampus();
  const { bookDineoutTableViaMcp, isBusyMcp } = useOutingStore();

  const [guestName, setGuestName] = useState(student.name);
  const [specialRequest, setSpecialRequest] = useState(
    `${outing.occasion} • ${outing.vegCount} Veg + ${outing.nonVegCount} Non-Veg long table`
  );

  useEffect(() => {
    if (isOpen) {
      setGuestName(student.name);
      setSpecialRequest(
        `${outing.occasion} • ${outing.vegCount} Veg + ${outing.nonVegCount} Non-Veg long table`
      );
    }
  }, [isOpen, outing.nonVegCount, outing.occasion, outing.vegCount, student.name]);

  if (!slot) return null;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await bookDineoutTableViaMcp(outing.id, {
      restaurantId: venue.restaurantId,
      restaurantName: venue.name,
      slotId: slot.slotId,
      timeLabel: slot.timeLabel,
      partySize: outing.partySize,
      guestName: guestName.trim() || student.name,
      instantDiscountPercent: slot.instantDiscountPercent,
      specialRequest: specialRequest.trim() || undefined,
    });
    if (updated) {
      onClose();
    }
  };

  return (
    <SlideOver
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Swiggy Dineout Table"
      subtitle="Executes Swiggy Dineout MCP book_table → get_booking_status"
    >
      <form onSubmit={handleConfirm} className="space-y-5">
        <div className="rounded-2xl border border-[#6C47FF]/25 bg-[#F1EDFF]/60 p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="dineout">
              Flat {slot.instantDiscountPercent}% OFF
            </Badge>
            <Badge variant="savings">
              Est. {formatINR(venue.costBreakdown.netPerHeadINR)}/head
            </Badge>
          </div>
          <h3 className="font-display text-lg font-extrabold text-[#1B1E24]">
            {venue.name}
          </h3>
          <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#535665]">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5 text-[#6C47FF]" />
              {slot.timeLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#6C47FF]" />
              {outing.partySize} Guests ({outing.vegCount}V /{" "}
              {outing.nonVegCount}NV)
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1E24]">
              Reservation Under (Verified Student)
            </label>
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-semibold text-[#1B1E24] focus:border-[#6C47FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1E24]">
              Dietary &amp; Group Seating Note
            </label>
            <textarea
              rows={2}
              value={specialRequest}
              onChange={(e) => setSpecialRequest(e.target.value)}
              className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-medium text-[#1B1E24] focus:border-[#6C47FF] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#1BA672]/25 bg-[#E8F8F1]/65 p-3 flex items-start gap-2 text-[11px] text-[#147A53]">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Zero booking fee. Your {slot.instantDiscountPercent}% Swiggy Dineout
            discount + Student Rewards DineCash apply automatically when paying
            via Swiggy Dineout at the restaurant.
          </span>
        </div>

        <Button
          type="submit"
          variant="dineout"
          size="lg"
          className="w-full"
          isLoading={isBusyMcp}
        >
          <UtensilsCrossed className="h-4 w-4" />
          <Sparkles className="h-4 w-4" />
          Confirm Table via Swiggy Dineout MCP
        </Button>
      </form>
    </SlideOver>
  );
}
