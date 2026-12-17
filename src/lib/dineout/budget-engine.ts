import { calculateSavingsPercent } from "@/lib/utils";
import type { PerHeadCostBreakdown } from "@/types/dineout";

export interface DineoutBudgetInput {
  regularWalkInPerHeadINR: number;
  dineoutDiscountPercent: number;
  partySize: number;
  budgetCapPerHeadINR: number;
  hasStudentRewards?: boolean;
}

const STUDENT_DINECASH_CREDIT_INR = 200;

export function calculatePerHeadDineoutBreakdown(
  input: DineoutBudgetInput
): PerHeadCostBreakdown {
  const partySize = Math.max(1, input.partySize);
  const regularWalkInPerHeadINR = Math.max(0, Math.round(input.regularWalkInPerHeadINR));
  const regularGroupTotalINR = regularWalkInPerHeadINR * partySize;

  const discountPct = Math.min(60, Math.max(0, input.dineoutDiscountPercent));
  const dineoutDiscountTotalINR = Math.round(
    (regularGroupTotalINR * discountPct) / 100
  );

  const afterDineoutGroupINR = Math.max(
    0,
    regularGroupTotalINR - dineoutDiscountTotalINR
  );

  const studentDineCashCreditINR =
    input.hasStudentRewards !== false && afterDineoutGroupINR >= 1000
      ? STUDENT_DINECASH_CREDIT_INR
      : input.hasStudentRewards !== false
      ? Math.min(100, Math.round(afterDineoutGroupINR * 0.1))
      : 0;

  const netGroupPayableINR = Math.max(
    0,
    afterDineoutGroupINR - studentDineCashCreditINR
  );
  const netPerHeadINR = Math.round(netGroupPayableINR / partySize);
  const perHeadSavingsINR = Math.max(0, regularWalkInPerHeadINR - netPerHeadINR);
  const totalSavingsPercent = calculateSavingsPercent(
    regularGroupTotalINR,
    netGroupPayableINR
  );

  const budgetDeltaINR = input.budgetCapPerHeadINR - netPerHeadINR;
  const budgetStatus = budgetDeltaINR >= 0 ? "Within Budget" : "Stretch";

  return {
    regularWalkInPerHeadINR,
    regularGroupTotalINR,
    dineoutDiscountPercent: discountPct,
    dineoutDiscountTotalINR,
    studentDineCashCreditINR,
    netGroupPayableINR,
    netPerHeadINR,
    perHeadSavingsINR,
    totalSavingsPercent,
    budgetStatus,
    budgetDeltaINR,
  };
}
