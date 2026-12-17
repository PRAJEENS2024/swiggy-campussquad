import type {
  CampusEconomicsInput,
  FoodEconomicsResult,
  OrderUnitEconomicsComparison,
} from "@/types/impact";

const SOLO_FOOD_AOV_INR = 215;
const SOLO_RIDER_PAYOUT_INR = 44;
const BATCHED_RIDER_BASE_PAYOUT_INR = 52; // +₹8 crate bonus per batched drop
const RIDER_WAIT_COST_PER_MIN_INR = 2.4;
const SOLO_GATE_WAIT_MINS = 12;
const BATCHED_GATE_WAIT_MINS = 3;
const MERCHANT_TAKE_RATE = 0.21;
const SOLO_COUPON_BURN_INR = 28;
const POOL_COUPON_BURN_PER_STUDENT_INR = 24;

export function calculateFoodPoolEconomics(
  input: CampusEconomicsInput
): FoodEconomicsResult {
  const campusCount = Math.max(1, input.campusCount);
  const avgPoolSize = Math.min(8, Math.max(2, input.avgPoolSize));

  const weeklyPooledStudentsPerCampus = Math.round(
    input.activeHostelStudentsPerCampus * (input.weeklyPoolAdoptionPercent / 100)
  );
  const weeklyPooledStudents = weeklyPooledStudentsPerCampus * campusCount;

  // ~4.3 weeks per month, 1.8 orders per participating student per week
  const monthlyPooledStudentOrders = Math.round(weeklyPooledStudents * 4.3 * 1.4);
  const monthlyBatchedDrops = Math.max(
    1,
    Math.round(monthlyPooledStudentOrders / avgPoolSize)
  );

  // Batched AOV scales linearly with pool size (~₹210 food per student in batch)
  const poolFoodPerStudentINR = 210;
  const poolOrderValueINR = Math.round(poolFoodPerStudentINR * avgPoolSize);
  const aovLiftMultiplier = Number(
    (poolOrderValueINR / SOLO_FOOD_AOV_INR).toFixed(2)
  );

  const batchedRiderPayoutPerDropINR =
    BATCHED_RIDER_BASE_PAYOUT_INR + Math.max(0, avgPoolSize - 2) * 4;
  const effectiveRiderPayoutPerStudentINR = Math.round(
    batchedRiderPayoutPerDropINR / avgPoolSize
  );

  const gateWaitCostSoloINR = Math.round(
    SOLO_GATE_WAIT_MINS * RIDER_WAIT_COST_PER_MIN_INR
  );
  const gateWaitCostBatchedINR = Math.round(
    BATCHED_GATE_WAIT_MINS * RIDER_WAIT_COST_PER_MIN_INR
  );

  // Contribution margin = Take rate revenue + platform fee - rider payout - gate wait - Swiggy coupon burn
  const soloGrossMargin = Math.round(SOLO_FOOD_AOV_INR * MERCHANT_TAKE_RATE) + 10;
  const soloContributionMarginINR =
    soloGrossMargin -
    SOLO_RIDER_PAYOUT_INR -
    gateWaitCostSoloINR -
    SOLO_COUPON_BURN_INR;

  const poolGrossMarginPerDrop =
    Math.round(poolOrderValueINR * MERCHANT_TAKE_RATE) + 12;
  const poolContributionMarginPerDropINR =
    poolGrossMarginPerDrop -
    batchedRiderPayoutPerDropINR -
    gateWaitCostBatchedINR -
    POOL_COUPON_BURN_PER_STUDENT_INR * avgPoolSize;

  const poolMarginPerStudentINR = Math.round(
    poolContributionMarginPerDropINR / avgPoolSize
  );
  const marginDeltaPerStudentINR =
    poolMarginPerStudentINR - soloContributionMarginINR;

  // Student spend comparison (solo includes ₹35 delivery + ₹25 small cart + ₹10 platform)
  const soloStudentSpendINR = SOLO_FOOD_AOV_INR + 35 + 25 + 10;
  const poolStudentSpendPerHeadINR =
    poolFoodPerStudentINR + Math.round(12 / avgPoolSize) - 32; // share of pool coupon
  const studentSavingsPerOrderINR = Math.max(
    0,
    soloStudentSpendINR - poolStudentSpendPerHeadINR
  );

  // 22% of pooled student orders are recovered from solo small-cart fee abandonment
  const monthlyRecoveredAbandonmentOrders = Math.round(
    monthlyPooledStudentOrders * 0.22
  );

  const monthlyFoodGmvINR = monthlyBatchedDrops * poolOrderValueINR;
  const monthlyRiderTripsSaved = Math.max(
    0,
    monthlyPooledStudentOrders - monthlyBatchedDrops
  );
  const waitMinutesSavedPerDrop =
    avgPoolSize * SOLO_GATE_WAIT_MINS - BATCHED_GATE_WAIT_MINS;
  const monthlyRiderHoursSaved = Math.round(
    (monthlyBatchedDrops * waitMinutesSavedPerDrop) / 60
  );

  const monthlyNetMarginDeltaINR =
    monthlyPooledStudentOrders * marginDeltaPerStudentINR;
  const monthlyStudentSavingsINR =
    monthlyPooledStudentOrders * studentSavingsPerOrderINR;

  const perOrderComparison: OrderUnitEconomicsComparison = {
    soloOrderValueINR: SOLO_FOOD_AOV_INR,
    poolOrderValueINR,
    aovLiftMultiplier,
    soloRiderPayoutINR: SOLO_RIDER_PAYOUT_INR,
    batchedRiderPayoutPerDropINR,
    effectiveRiderPayoutPerStudentINR,
    soloGateWaitMinutes: SOLO_GATE_WAIT_MINS,
    batchedGateWaitMinutes: BATCHED_GATE_WAIT_MINS,
    gateWaitCostSoloINR,
    gateWaitCostBatchedINR,
    soloCouponBurnINR: SOLO_COUPON_BURN_INR,
    poolCouponBurnPerStudentINR: POOL_COUPON_BURN_PER_STUDENT_INR,
    soloContributionMarginINR,
    poolContributionMarginPerDropINR,
    marginDeltaPerStudentINR,
    soloStudentSpendINR,
    poolStudentSpendPerHeadINR,
    studentSavingsPerOrderINR,
  };

  return {
    weeklyPooledStudents,
    monthlyBatchedDrops,
    monthlyFoodGmvINR,
    monthlyRecoveredAbandonmentOrders,
    monthlyRiderTripsSaved,
    monthlyRiderHoursSaved,
    monthlyNetMarginDeltaINR,
    monthlyStudentSavingsINR,
    perOrderComparison,
  };
}
