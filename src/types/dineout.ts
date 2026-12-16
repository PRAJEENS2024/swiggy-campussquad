export type OutingVibe =
  | "post-exam-treat"
  | "birthday-bash"
  | "budget-chill"
  | "late-night-hangout"
  | "club-farewell";

export interface DietarySplit {
  vegCount: number;
  nonVegCount: number;
  eggCount: number;
  jainCount: number;
}

export interface TimeSlotAvailability {
  slotId: string;
  timeLabel: string;
  seatsAvailable: number;
  instantDiscountPercent: number;
  isFastFilling?: boolean;
}

export interface VenueOption {
  restaurantId: string;
  name: string;
  area: string;
  distanceKm: number;
  cuisines: string[];
  rating: number;
  costPerHeadINR: number;
  discountedPerHeadINR: number;
  maxGroupCapacity: number;
  vegFriendlyScore: number;
  nonVegHighlightCount: number;
  swiggyDineoutOffer: string;
  studentRewardsExtraPercent: number;
  matchScore: number;
  matchReasons: string[];
  availableSlots: TimeSlotAvailability[];
}

export interface SquadDineoutOuting {
  id: string;
  title: string;
  campusId: string;
  squadSize: number;
  budgetPerHeadINR: number;
  vibe: OutingVibe;
  preferredDateIso: string;
  dietarySplit: DietarySplit;
  selectedVenue?: VenueOption;
  selectedSlotId?: string;
  bookingReference?: string;
  status: "planning" | "matched" | "booked";
}
