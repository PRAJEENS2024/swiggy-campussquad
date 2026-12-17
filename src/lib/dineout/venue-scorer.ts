import { RESTAURANTS } from "@/data/restaurants";
import type {
  OutingVibe,
  ScoredDineoutVenue,
} from "@/types/dineout";
import type { RestaurantSummary } from "@/types/pool";
import { calculatePerHeadDineoutBreakdown } from "./budget-engine";

export interface ScoreVenuesCriteria {
  campusId?: string;
  partySize: number;
  budgetPerHeadINR: number;
  vegCount: number;
  nonVegCount: number;
  vibe?: OutingVibe;
  hasStudentRewards?: boolean;
}

function extractDiscountPercent(offerText?: string): number {
  if (!offerText) return 20;
  const match = offerText.match(/(\d{1,2})\s*%/);
  return match?.[1] ? Number.parseInt(match[1], 10) : 20;
}

export function scoreDineoutVenue(
  venue: RestaurantSummary,
  criteria: ScoreVenuesCriteria
): ScoredDineoutVenue {
  const discountPercent = extractDiscountPercent(venue.dineoutOfferText);
  const regularWalkInPerHead = Math.round(venue.priceForTwoINR / 2);

  const costBreakdown = calculatePerHeadDineoutBreakdown({
    regularWalkInPerHeadINR: regularWalkInPerHead,
    dineoutDiscountPercent: discountPercent,
    partySize: criteria.partySize,
    budgetCapPerHeadINR: criteria.budgetPerHeadINR,
    hasStudentRewards: criteria.hasStudentRewards ?? true,
  });

  // 1. Budget Fit (max 30 pts)
  const budgetFit =
    costBreakdown.budgetDeltaINR >= 40
      ? 30
      : costBreakdown.budgetDeltaINR >= 0
      ? 26
      : Math.max(8, 24 - Math.round(Math.abs(costBreakdown.budgetDeltaINR) / 8));

  // 2. Dietary Harmony (max 25 pts)
  const vegDishCount = venue.menu.filter(
    (m) => m.dietaryTag === "veg" || m.dietaryTag === "jain"
  ).length;
  const nonVegDishCount = venue.menu.filter(
    (m) => m.dietaryTag === "non-veg" || m.dietaryTag === "egg"
  ).length;

  const needsVeg = criteria.vegCount > 0;
  const needsNonVeg = criteria.nonVegCount > 0;
  const vegCovered = !needsVeg || vegDishCount > 0;
  const nonVegCovered = !needsNonVeg || nonVegDishCount > 0;

  const vegHarmonyPercent =
    vegCovered && nonVegCovered
      ? Math.min(
          100,
          78 + (vegDishCount + nonVegDishCount) * 6
        )
      : 68;
  const dietaryHarmony = Math.round((vegHarmonyPercent / 100) * 25);

  // 3. Group Seating Readiness (max 20 pts)
  const maxSeats = venue.groupSeatingMax ?? 12;
  const groupSeating =
    maxSeats >= criteria.partySize + 4
      ? 20
      : maxSeats >= criteria.partySize
      ? 16
      : 6;

  // 4. Campus Proximity (max 15 pts)
  const proximity =
    venue.distanceKm <= 1.2
      ? 15
      : venue.distanceKm <= 2.2
      ? 13
      : 10;

  // 5. Deal & Vibe Strength (max 10 pts)
  const vibeBonus =
    criteria.vibe && venue.vibeTags?.includes(criteria.vibe) ? 3 : 0;
  const dealStrength = Math.min(
    10,
    Math.round(discountPercent / 5) + vibeBonus
  );

  const matchScore = Math.min(
    99,
    budgetFit + dietaryHarmony + groupSeating + proximity + dealStrength
  );

  const aiRationale: string[] = [
    costBreakdown.budgetStatus === "Within Budget"
      ? `₹${costBreakdown.netPerHeadINR}/head stays ₹${costBreakdown.budgetDeltaINR} under your ₹${criteria.budgetPerHeadINR} cap`
      : `₹${costBreakdown.netPerHeadINR}/head after ${discountPercent}% Dineout + ₹${costBreakdown.studentDineCashCreditINR} Student DineCash`,
    `${vegDishCount} veg/Jain & ${nonVegDishCount} non-veg/egg crowd-pleasers for your ${criteria.vegCount}V / ${criteria.nonVegCount}NV split`,
    maxSeats >= criteria.partySize
      ? `Long-table group seating up to ${maxSeats} guests (${venue.distanceKm} km from gate)`
      : `Cozy split-table layout (${maxSeats} max seats, ${venue.distanceKm} km away)`,
  ];

  return {
    restaurantId: venue.id,
    name: venue.name,
    area: "Campus High Street",
    distanceKm: venue.distanceKm,
    cuisines: venue.cuisine,
    rating: venue.rating,
    maxGroupCapacity: maxSeats,
    dineoutOfferText:
      venue.dineoutOfferText ?? `Flat ${discountPercent}% off via Swiggy Dineout`,
    dineoutDiscountPercent: discountPercent,
    studentRewardsExtraPercent: 5,
    vegDishCount,
    nonVegDishCount,
    vegHarmonyPercent,
    matchScore,
    matchBreakdown: {
      budgetFit,
      dietaryHarmony,
      groupSeating,
      proximity,
      dealStrength,
    },
    aiRationale,
    costBreakdown,
    highlights: venue.menu.map((m) => m.name),
  };
}

export function rankDineoutVenues(
  criteria: ScoreVenuesCriteria,
  candidateIds?: string[]
): ScoredDineoutVenue[] {
  const partners = RESTAURANTS.filter((r) => {
    if (!r.isDineoutPartner) return false;
    if (
      criteria.campusId &&
      r.campusIds.length > 0 &&
      !r.campusIds.includes(criteria.campusId)
    ) {
      return false;
    }
    if (candidateIds && candidateIds.length > 0) {
      return candidateIds.includes(r.id);
    }
    return true;
  });

  const pool =
    partners.length > 0
      ? partners
      : RESTAURANTS.filter((r) => r.isDineoutPartner);

  return pool
    .map((v) => scoreDineoutVenue(v, criteria))
    .sort((a, b) => b.matchScore - a.matchScore);
}
