import type {
  CampusEconomicsInput,
  ScalePresetKey,
  ScaleProjectionPoint,
} from "@/types/impact";
import { calculateDineoutSquadEconomics } from "./dineout-economics";
import { calculateFoodPoolEconomics } from "./food-economics";

export const SCALE_PRESETS: Record<
  ScalePresetKey,
  {
    label: string;
    shortLabel: string;
    campusCount: number;
    description: string;
  }
> = {
  "single-pilot": {
    label: "Single Pilot Campus (SECE)",
    shortLabel: "1 Campus Pilot",
    campusCount: 1,
    description:
      "4-week controlled hostel drop pilot at Sri Eshwar College of Engineering",
  },
  "tier2-cluster": {
    label: "Tier-2 City Cluster (10 Campuses)",
    shortLabel: "10 Campuses",
    campusCount: 10,
    description: "Regional expansion starting from the Coimbatore engineering belt",
  },
  "top-50": {
    label: "Top 50 Campuses",
    shortLabel: "50 Campuses",
    campusCount: 50,
    description: "Premier South & West India residential engineering campus cohort",
  },
  "national-300": {
    label: "National 300-Campus Scale",
    shortLabel: "300 Campuses",
    campusCount: 300,
    description: "Pan-India university & engineering residential footprint",
  },
};

export const DEFAULT_ECONOMICS_INPUT: CampusEconomicsInput = {
  presetKey: "single-pilot",
  campusCount: 1,
  activeHostelStudentsPerCampus: 4800,
  weeklyPoolAdoptionPercent: 18,
  avgPoolSize: 4,
  monthlySquadOutingsPerCampus: 42,
  avgSquadSize: 8,
  stayInFlipRatePercent: 16,
};

const PILOT_SETUP_COST_PER_CAMPUS_INR = 185000;

export function buildMultiCampusProjections(
  baseInput: CampusEconomicsInput
): ScaleProjectionPoint[] {
  const tiers: Array<{
    tierKey: "pilot" | "regional" | "national";
    label: string;
    campuses: number;
  }> = [
    { tierKey: "pilot", label: "Pilot (1 Campus)", campuses: 1 },
    { tierKey: "regional", label: "Regional (25 Campuses)", campuses: 25 },
    { tierKey: "national", label: "National (300 Campuses)", campuses: 300 },
  ];

  return tiers.map((tier) => {
    const scopedInput: CampusEconomicsInput = {
      ...baseInput,
      campusCount: tier.campuses,
    };

    const food = calculateFoodPoolEconomics(scopedInput);
    const dineout = calculateDineoutSquadEconomics(
      scopedInput,
      food.monthlyFoodGmvINR
    );

    const monthlyContributionMarginINR =
      food.monthlyNetMarginDeltaINR + dineout.monthlyDineoutCommissionRevenueINR;

    const totalSetupCost = tier.campuses * PILOT_SETUP_COST_PER_CAMPUS_INR;
    const weeklyMargin = Math.max(1, monthlyContributionMarginINR / 4.3);
    const estimatedPilotPaybackWeeks = Math.max(
      1,
      Math.round((totalSetupCost / weeklyMargin) * 10) / 10
    );

    return {
      tierKey: tier.tierKey,
      label: tier.label,
      campuses: tier.campuses,
      monthlyGmvINR: dineout.totalEcosystemMonthlyGmvINR,
      monthlyBatchedDrops: food.monthlyBatchedDrops,
      monthlyRiderHoursSaved: food.monthlyRiderHoursSaved,
      monthlyContributionMarginINR,
      estimatedPilotPaybackWeeks,
    };
  });
}
