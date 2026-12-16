import { RESTAURANTS } from "@/data/restaurants";
import type { SandboxHandlerResponse } from "./sandbox-food-discover";
import { getSandboxStore, type SandboxDineoutBooking } from "./sandbox-store";

interface SlotTemplate {
  slotId: string;
  timeLabel: string;
  baseSeats: number;
  instantDiscountPercent: number;
  isFastFilling?: boolean;
}

const EVENING_SLOTS: SlotTemplate[] = [
  {
    slotId: "slot-1830",
    timeLabel: "6:30 PM",
    baseSeats: 24,
    instantDiscountPercent: 35,
  },
  {
    slotId: "slot-1930",
    timeLabel: "7:30 PM",
    baseSeats: 16,
    instantDiscountPercent: 30,
    isFastFilling: true,
  },
  {
    slotId: "slot-2000",
    timeLabel: "8:00 PM",
    baseSeats: 18,
    instantDiscountPercent: 35,
  },
  {
    slotId: "slot-2100",
    timeLabel: "9:00 PM",
    baseSeats: 12,
    instantDiscountPercent: 25,
    isFastFilling: true,
  },
  {
    slotId: "slot-2230",
    timeLabel: "10:30 PM (Late Night)",
    baseSeats: 20,
    instantDiscountPercent: 25,
  },
];

export function handleDineoutSandboxTool(
  toolName: string,
  args: Record<string, unknown>
): SandboxHandlerResponse | null {
  const store = getSandboxStore();
  const dineoutPartners = RESTAURANTS.filter((r) => r.isDineoutPartner);

  switch (toolName) {
    case "search_restaurants_dineout": {
      const partySize =
        typeof args.partySize === "number" ? args.partySize : 6;
      const budgetPerHead =
        typeof args.budgetPerHeadINR === "number"
          ? args.budgetPerHeadINR
          : undefined;
      const campusId =
        typeof args.campusId === "string" ? args.campusId : undefined;
      const vibe = typeof args.vibe === "string" ? args.vibe : undefined;
      const query =
        typeof args.query === "string" ? args.query.trim().toLowerCase() : "";

      const matched = dineoutPartners
        .filter((venue) => {
          if (campusId && !venue.campusIds.includes(campusId)) return false;
          if ((venue.groupSeatingMax ?? 12) < partySize) return false;
          if (query) {
            const hay = `${venue.name} ${venue.cuisine.join(" ")}`.toLowerCase();
            if (!hay.includes(query)) return false;
          }
          if (budgetPerHead) {
            const estPerHead = Math.round((venue.priceForTwoINR / 2) * 0.75);
            if (estPerHead > budgetPerHead + 80) return false;
          }
          return true;
        })
        .map((venue) => {
          const basePerHead = Math.round(venue.priceForTwoINR / 2);
          const discountedPerHead = Math.round(basePerHead * 0.7);
          const vibeMatch = vibe && venue.vibeTags?.includes(vibe);
          return {
            restaurantId: venue.id,
            name: venue.name,
            cuisines: venue.cuisine,
            rating: venue.rating,
            distanceKm: venue.distanceKm,
            maxGroupCapacity: venue.groupSeatingMax ?? 12,
            costPerHeadINR: basePerHead,
            discountedPerHeadINR: discountedPerHead,
            dineoutOfferText: venue.dineoutOfferText,
            vibeTags: venue.vibeTags ?? [],
            matchScore: vibeMatch ? 96 : 89,
          };
        });

      return {
        summary: `Matched ${matched.length} Dineout group venues for party of ${partySize}.`,
        data: {
          partySize,
          budgetPerHeadINR: budgetPerHead ?? null,
          venues: matched,
        },
      };
    }

    case "get_restaurant_details": {
      const restaurantId =
        typeof args.restaurantId === "string" ? args.restaurantId : "";
      const venue =
        dineoutPartners.find((v) => v.id === restaurantId) ??
        dineoutPartners[0];

      const vegItems = venue.menu.filter(
        (m) => m.dietaryTag === "veg" || m.dietaryTag === "jain"
      );
      const nonVegItems = venue.menu.filter((m) => m.dietaryTag === "non-veg");

      return {
        summary: `Loaded Dineout venue details for ${venue.name} (max ${
          venue.groupSeatingMax ?? 12
        } seats).`,
        data: {
          restaurantId: venue.id,
          name: venue.name,
          cuisines: venue.cuisine,
          rating: venue.rating,
          distanceKm: venue.distanceKm,
          maxGroupCapacity: venue.groupSeatingMax ?? 12,
          dineoutOfferText: venue.dineoutOfferText,
          studentRewardsExtraPercent: 5,
          dietaryCoverage: {
            vegOptionsCount: vegItems.length,
            nonVegOptionsCount: nonVegItems.length,
            supportsJainCustomization: true,
          },
          highlights: venue.menu.slice(0, 3),
        },
      };
    }

    case "get_available_slots": {
      const restaurantId =
        typeof args.restaurantId === "string"
          ? args.restaurantId
          : dineoutPartners[0].id;
      const partySize =
        typeof args.partySize === "number" ? args.partySize : 6;
      const date =
        typeof args.date === "string"
          ? args.date
          : new Date().toISOString().slice(0, 10);

      const venue =
        dineoutPartners.find((v) => v.id === restaurantId) ??
        dineoutPartners[0];

      const slots = EVENING_SLOTS.filter(
        (slot) => slot.baseSeats >= partySize
      ).map((slot) => ({
        slotId: slot.slotId,
        timeLabel: slot.timeLabel,
        seatsAvailable: slot.baseSeats,
        instantDiscountPercent: slot.instantDiscountPercent,
        isFastFilling: Boolean(slot.isFastFilling),
        eligibleForStudentRewards: true,
      }));

      return {
        summary: `Found ${slots.length} Dineout slots at ${venue.name} for ${partySize} guests.`,
        data: {
          restaurantId: venue.id,
          restaurantName: venue.name,
          date,
          partySize,
          slots,
        },
      };
    }

    case "book_table": {
      const restaurantId =
        typeof args.restaurantId === "string"
          ? args.restaurantId
          : dineoutPartners[0].id;
      const slotId =
        typeof args.slotId === "string" ? args.slotId : "slot-2000";
      const partySize =
        typeof args.partySize === "number" ? args.partySize : 6;
      const guestName =
        typeof args.guestName === "string" ? args.guestName : "Campus Squad";
      const specialRequest =
        typeof args.specialRequest === "string"
          ? args.specialRequest
          : undefined;

      const venue =
        dineoutPartners.find((v) => v.id === restaurantId) ??
        dineoutPartners[0];
      const slot =
        EVENING_SLOTS.find((s) => s.slotId === slotId) ?? EVENING_SLOTS[2];

      const bookingId = `DINE-SQD-${Math.floor(1000 + Math.random() * 9000)}`;
      const booking: SandboxDineoutBooking = {
        bookingId,
        restaurantId: venue.id,
        restaurantName: venue.name,
        slotId: slot.slotId,
        timeLabel: slot.timeLabel,
        partySize,
        guestName,
        instantDiscountPercent: slot.instantDiscountPercent,
        specialRequest,
        status: "CONFIRMED",
        confirmationCode: `SWG-${Math.floor(100 + Math.random() * 899)}`,
        createdAtIso: new Date().toISOString(),
      };

      store.bookings[bookingId] = booking;

      return {
        summary: `Booked ${venue.name} for ${partySize} at ${slot.timeLabel} (${slot.instantDiscountPercent}% OFF).`,
        data: {
          booking,
        },
      };
    }

    case "get_booking_status": {
      const bookingId =
        typeof args.bookingId === "string"
          ? args.bookingId
          : "DINE-SQD-4410";
      const booking =
        store.bookings[bookingId] ?? Object.values(store.bookings)[0];

      return {
        summary: `Booking ${booking.bookingId} is ${booking.status} (${booking.partySize} seats at ${booking.timeLabel}).`,
        data: {
          booking,
        },
      };
    }

    default:
      return null;
  }
}
