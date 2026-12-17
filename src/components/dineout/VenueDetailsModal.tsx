"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Cpu,
  Sparkles,
  Users,
} from "lucide-react";
import { useOutingStore } from "@/context/OutingContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import type { DineoutSlotOption, ScoredDineoutVenue } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Drawer";
import { DineoutDealBadge, PerHeadSavingsPill } from "./DineoutDealBadge";

interface VenueDetailsModalProps {
  venue: ScoredDineoutVenue | null;
  partySize: number;
  isOpen: boolean;
  onClose: () => void;
  onShortlist: (restaurantId: string) => void;
}

export function VenueDetailsModal({
  venue,
  partySize,
  isOpen,
  onClose,
  onShortlist,
}: VenueDetailsModalProps) {
  const { fetchVenueDetailsAndSlotsViaMcp } = useOutingStore();
  const { setDrawerOpen } = useSwiggyMcp();

  const [slots, setSlots] = useState<DineoutSlotOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !venue) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchVenueDetailsAndSlotsViaMcp(
          venue.restaurantId,
          partySize
        );
        if (active) {
          setSlots(res.slots);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [fetchVenueDetailsAndSlotsViaMcp, isOpen, partySize, venue]);

  if (!venue) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={venue.name}
      subtitle={`${venue.cuisines.join(" • ")} • ${venue.distanceKm} km from gate`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <DineoutDealBadge
            discountPercent={venue.dineoutDiscountPercent}
            dineCashCreditINR={venue.costBreakdown.studentDineCashCreditINR}
          />
          <PerHeadSavingsPill breakdown={venue.costBreakdown} />
        </div>

        {/* Group Seating & Dietary Amenities */}
        <div className="rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#1B1E24]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-[#6C47FF]" />
              Squad Capacity: Up to {venue.maxGroupCapacity} guests
            </span>
            <Badge variant="veg">{venue.vegHarmonyPercent}% Harmony</Badge>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {venue.highlights.map((dish) => (
              <span
                key={dish}
                className="rounded-full border border-[#ECE7E2] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#535665]"
              >
                {dish}
              </span>
            ))}
          </div>
        </div>

        {/* Live MCP Slots Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#535665]">
              <Clock className="h-3.5 w-3.5 text-[#6C47FF]" />
              Live Slots via Swiggy Dineout MCP
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6C47FF] hover:underline cursor-pointer"
            >
              <Cpu className="h-3 w-3" />
              Inspect Trace
            </button>
          </div>

          {loading ? (
            <p className="rounded-xl border border-[#ECE7E2] bg-[#F1EDFF]/40 p-3 text-xs font-semibold text-[#6C47FF]">
              Calling get_restaurant_details + get_available_slots...
            </p>
          ) : slots.length === 0 ? (
            <p className="rounded-xl border border-[#ECE7E2] bg-[#FFFDFB] p-3 text-xs text-[#535665]">
              No evening slots found for party size {partySize}.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slots.map((slot) => (
                <div
                  key={slot.slotId}
                  className="rounded-xl border border-[#6C47FF]/25 bg-[#F1EDFF]/50 p-2.5 text-center"
                >
                  <p className="font-display text-xs font-extrabold text-[#1B1E24]">
                    {slot.timeLabel}
                  </p>
                  <p className="text-[11px] font-bold text-[#6C47FF]">
                    {slot.instantDiscountPercent}% OFF
                  </p>
                  <p className="text-[10px] text-[#535665]">
                    {slot.seatsAvailable} seats left
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#ECE7E2] pt-3">
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="dineout"
            onClick={() => {
              onShortlist(venue.restaurantId);
              onClose();
            }}
          >
            <CheckCircle2 className="h-4 w-4" />
            <Sparkles className="h-3.5 w-3.5" />
            Shortlist for Squad Poll
          </Button>
        </div>
      </div>
    </Modal>
  );
}
