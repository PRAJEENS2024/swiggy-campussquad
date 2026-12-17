import type {
  CampusEconomicsInput,
  DineoutEconomicsResult,
} from "@/types/impact";

const AVG_DINEOUT_SPEND_PER_COVER_INR = 380;
const DINEOUT_COMMISSION_RATE = 0.11;
const STAY_IN_FLIP_SPEND_PER_FRIEND_INR = 240;

export function calculateDineoutSquadEconomics(
  input: CampusEconomicsInput,
  monthlyFoodGmvINR: number
): DineoutEconomicsResult {
  const campusCount = Math.max(1, input.campusCount);
  const totalOutings = Math.round(
    input.monthlySquadOutingsPerCampus * campusCount
  );

  const stayInFlipRate = Math.min(40, Math.max(0, input.stayInFlipRatePercent));
  const monthlyStayInFlipsCount = Math.round(
    (totalOutings * stayInFlipRate) / 100
  );
  const monthlyDineoutBookedOutings = Math.max(
    0,
    totalOutings - monthlyStayInFlipsCount
  );

  const avgSquadSize = Math.max(2, input.avgSquadSize);
  const monthlyIncrementalCovers = monthlyDineoutBookedOutings * avgSquadSize;

  const monthlyDineoutGmvINR =
    monthlyIncrementalCovers * AVG_DINEOUT_SPEND_PER_COVER_INR;
  const monthlyDineoutCommissionRevenueINR = Math.round(
    monthlyDineoutGmvINR * DINEOUT_COMMISSION_RATE
  );

  const monthlyStayInFoodGmvRetainedINR =
    monthlyStayInFlipsCount * avgSquadSize * STAY_IN_FLIP_SPEND_PER_FRIEND_INR;

  // Student DineCash + group poll boosts booking completion vs manual group chat
  const studentDineCashConversionLiftPercent = 34;

  const totalEcosystemMonthlyGmvINR =
    monthlyFoodGmvINR + monthlyDineoutGmvINR + monthlyStayInFoodGmvRetainedINR;

  return {
    monthlySquadOutings: monthlyDineoutBookedOutings,
    monthlyIncrementalCovers,
    avgSpendPerCoverINR: AVG_DINEOUT_SPEND_PER_COVER_INR,
    monthlyDineoutGmvINR,
    monthlyDineoutCommissionRevenueINR,
    studentDineCashConversionLiftPercent,
    monthlyStayInFlipsCount,
    monthlyStayInFoodGmvRetainedINR,
    totalEcosystemMonthlyGmvINR,
  };
}
