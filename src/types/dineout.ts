export type OutingVibe =
  | "post-exam-treat"
  | "birthday-bash"
  | "budget-chill"
  | "late-night-hangout"
  | "club-farewell";

export type OutingOccasionLabel =
  | "Birthday Treat"
  | "Club Dinner"
  | "Wing Farewell"
  | "Post-Exam Party"
  | "Midnight Hangout";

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

export interface ParsedOutingPrompt {
  rawPrompt: string;
  partySize: number;
  budgetPerHeadINR: number;
  vegCount: number;
  nonVegCount: number;
  occasion: OutingOccasionLabel;
  vibe: OutingVibe;
  timePreference: string;
  preferredDate: string;
}

export interface PerHeadCostBreakdown {
  regularWalkInPerHeadINR: number;
  regularGroupTotalINR: number;
  dineoutDiscountPercent: number;
  dineoutDiscountTotalINR: number;
  studentDineCashCreditINR: number;
  netGroupPayableINR: number;
  netPerHeadINR: number;
  perHeadSavingsINR: number;
  totalSavingsPercent: number;
  budgetStatus: "Within Budget" | "Stretch";
  budgetDeltaINR: number;
}

export interface ScoredDineoutVenue {
  restaurantId: string;
  name: string;
  area: string;
  distanceKm: number;
  cuisines: string[];
  rating: number;
  maxGroupCapacity: number;
  dineoutOfferText: string;
  dineoutDiscountPercent: number;
  studentRewardsExtraPercent: number;
  vegDishCount: number;
  nonVegDishCount: number;
  vegHarmonyPercent: number;
  matchScore: number;
  matchBreakdown: {
    budgetFit: number;
    dietaryHarmony: number;
    groupSeating: number;
    proximity: number;
    dealStrength: number;
  };
  aiRationale: string[];
  costBreakdown: PerHeadCostBreakdown;
  highlights: string[];
}

export interface SquadVoteRecord {
  id: string;
  studentId: string;
  studentName: string;
  hostelBlock: string;
  roomNumber?: string;
  dietaryTag: "veg" | "non-veg";
  venueId: string;
  quip?: string;
  votedAtIso: string;
}

export interface SquadPollOption {
  venue: ScoredDineoutVenue;
  voteCount: number;
  votePercent: number;
  voterNames: string[];
}

export interface DineoutSlotOption {
  slotId: string;
  timeLabel: string;
  seatsAvailable: number;
  instantDiscountPercent: number;
  isFastFilling?: boolean;
  eligibleForStudentRewards?: boolean;
}

export interface DineoutReservation {
  bookingId: string;
  confirmationCode: string;
  restaurantId: string;
  restaurantName: string;
  slotId: string;
  timeLabel: string;
  partySize: number;
  guestName: string;
  instantDiscountPercent: number;
  specialRequest?: string;
  status: "CONFIRMED" | "SEATED" | "CANCELLED";
  bookedAtIso: string;
}

export interface SquadOutingSession {
  id: string;
  title: string;
  campusId: string;
  gateId: string;
  gateName: string;
  occasion: OutingOccasionLabel;
  vibe: OutingVibe;
  rawPrompt: string;
  partySize: number;
  budgetPerHeadINR: number;
  vegCount: number;
  nonVegCount: number;
  timePreference: string;
  preferredDate: string;
  shortlistedVenues: ScoredDineoutVenue[];
  votes: SquadVoteRecord[];
  winningVenueId: string;
  reservation?: DineoutReservation;
  flippedPoolId?: string;
  status: "voting" | "booked" | "flipped_to_pool";
  creatorId?: string;
  creatorName?: string;
  createdAtIso: string;
}
