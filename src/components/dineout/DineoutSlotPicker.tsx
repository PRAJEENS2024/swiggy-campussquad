"use client";

import React, { useEffect, useState } from "react";
import { CalendarClock, Flame, RefreshCw, Users } from "lucide-react";
import { useOutingStore } from "@/context/OutingContext";
import { cn } from "@/lib/utils";
import type { DineoutSlotOption, ScoredDineoutVenue } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface DineoutSlotPickerProps {
  venue: ScoredDineoutVenue;
  partySize: number;
  preferredDate: string;
  selectedSlot: DineoutSlotOption | null;
  onSelectSlot: (slot: DineoutSlotOption) => void;
  onOpenBookingDrawer: () => void;
  disabled?: boolean;
}

const FALLBACK_SLOTS: DineoutSlotOption[] = [
  {
    slotId: "slot-1930",
    timeLabel: "7:30 PM",
    seatsAvailable: 16,
    instantDiscountPercent: 30,
    isFastFilling: true,
  },
  {
    slotId: "slot-2000",
    timeLabel: "8:00 PM",
    seatsAvailable: 18,
    instantDiscountPercent: 35,
  },
  {
    slotId: "slot-2100",
    timeLabel: "9:00 PM",
    seatsAvailable: 12,
    instantDiscountPercent: 25,
    isFastFilling: true,
  },
];

export function DineoutSlotPicker({
  venue,
  partySize,
  preferredDate,
  selectedSlot,
  onSelectSlot,
  onOpenBookingDrawer,
  disabled = false,
}: DineoutSlotPickerProps) {
  const { fetchVenueDetailsAndSlotsViaMcp } = useOutingStore();
  const [slots, setSlots] = useState<DineoutSlotOption[]>(FALLBACK_SLOTS);
  const [loading, setLoading] = useState(false);

  const loadSlots = async () => {
    setLoading(true);
    try {
      const res = await fetchVenueDetailsAndSlotsViaMcp(
        venue.restaurantId,
        partySize,
        preferredDate
      );
      if (res.slots.length > 0) {
        setSlots(res.slots);
        if (!selectedSlot || !res.slots.some((s) => s.slotId === selectedSlot.slotId)) {
          onSelectSlot(res.slots[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedSlot && slots.length > 0) {
      onSelectSlot(slots[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue.restaurantId]);

  return (
    <Card className="p-5 space-y-4 border-[#6C47FF]/25 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[#6C47FF]" />
          <div>
            <h3 className="font-display text-base font-extrabold text-[#1B1E24]">
              Pick Live Dineout Slot — {venue.name}
            </h3>
            <p className="text-xs text-[#535665]">
              Live seats &amp; instant % deals via{" "}
              <code>get_available_slots</code>
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void loadSlots()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7E2] bg-[#F1EDFF]/60 px-3 py-1.5 text-xs font-bold text-[#4F2FE0] hover:bg-[#F1EDFF] cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", loading && "animate-spin")}
          />
          Fetch Live Slots (MCP)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {slots.map((slot) => {
          const isSelected = selectedSlot?.slotId === slot.slotId;
          return (
            <button
              key={slot.slotId}
              type="button"
              disabled={disabled}
              onClick={() => onSelectSlot(slot)}
              className={cn(
                "rounded-2xl border p-3 text-left transition cursor-pointer disabled:opacity-50",
                isSelected
                  ? "border-[#6C47FF] bg-[#F1EDFF] shadow-xs"
                  : "border-[#ECE7E2] bg-[#FFFDFB] hover:border-[#6C47FF]/50"
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-display text-sm font-extrabold text-[#1B1E24]">
                  {slot.timeLabel}
                </span>
                {slot.isFastFilling && (
                  <Badge variant="orange" className="px-1.5 py-0 text-[9px]">
                    <Flame className="h-2.5 w-2.5" />
                    Fast
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-xs font-extrabold text-[#6C47FF]">
                Flat {slot.instantDiscountPercent}% OFF
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#535665]">
                <Users className="h-3 w-3" />
                {slot.seatsAvailable} seats open
              </p>
            </button>
          );
        })}
      </div>

      <Button
        type="button"
        variant="dineout"
        size="lg"
        className="w-full"
        disabled={disabled || !selectedSlot}
        onClick={onOpenBookingDrawer}
      >
        Reserve Table for {partySize} ({selectedSlot?.timeLabel ?? "Select Slot"})
      </Button>
    </Card>
  );
}
