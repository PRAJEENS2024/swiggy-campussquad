export interface McpCouponCandidate {
  code: string;
  title: string;
  minCartINR: number;
  estimatedSavingINR: number;
  eligible: boolean;
  studentExclusive?: boolean;
  shortfallINR?: number;
}

export interface RankedCouponCandidate extends McpCouponCandidate {
  rank: number;
  netCartPayableINR: number;
  isWinner: boolean;
  deltaVsRunnerUpINR: number;
}

export interface CouponOptimizationReport {
  cartSubtotalINR: number;
  winningCoupon: RankedCouponCandidate | null;
  rankedCoupons: RankedCouponCandidate[];
  reasoning: string;
  nearMissUpsell: string | null;
}

export function optimizeSwiggyMcpCoupons(
  cartSubtotalINR: number,
  rawCoupons: McpCouponCandidate[]
): CouponOptimizationReport {
  const safeSubtotal = Math.max(0, Math.round(cartSubtotalINR));

  const sorted = [...rawCoupons].sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    if (b.estimatedSavingINR !== a.estimatedSavingINR) {
      return b.estimatedSavingINR - a.estimatedSavingINR;
    }
    return a.minCartINR - b.minCartINR;
  });

  const eligibleOnes = sorted.filter((c) => c.eligible);
  const topEligible = eligibleOnes[0] ?? null;
  const runnerUp = eligibleOnes[1] ?? null;

  const rankedCoupons: RankedCouponCandidate[] = sorted.map((coupon, idx) => {
    const isWinner = Boolean(topEligible && coupon.code === topEligible.code);
    const saving = coupon.eligible ? coupon.estimatedSavingINR : 0;
    const delta =
      isWinner && runnerUp
        ? saving - runnerUp.estimatedSavingINR
        : isWinner
        ? saving
        : 0;

    return {
      ...coupon,
      rank: idx + 1,
      netCartPayableINR: Math.max(0, safeSubtotal - saving),
      isWinner,
      deltaVsRunnerUpINR: Math.max(0, delta),
    };
  });

  const winningCoupon = rankedCoupons.find((c) => c.isWinner) ?? null;

  // Check if there is an ineligible higher-value coupon within ₹160 upsell range
  const bestIneligible = sorted
    .filter(
      (c) =>
        !c.eligible &&
        (c.shortfallINR ?? Math.max(0, c.minCartINR - safeSubtotal)) > 0
    )
    .sort((a, b) => a.minCartINR - b.minCartINR)[0];

  let nearMissUpsell: string | null = null;
  if (bestIneligible) {
    const shortfall =
      bestIneligible.shortfallINR ??
      Math.max(0, bestIneligible.minCartINR - safeSubtotal);
    const potentialGain = bestIneligible.title;
    if (shortfall <= 220) {
      nearMissUpsell = `Add ₹${shortfall} more (1 roommate snack) to unlock ${bestIneligible.code} — ${potentialGain}`;
    }
  } else if (safeSubtotal > 0 && safeSubtotal < 799) {
    const toMega = 799 - safeSubtotal;
    if (toMega <= 220) {
      nearMissUpsell = `Add ₹${toMega} more to cross ₹799 and unlock MEGAHOSTEL225 (₹225 OFF)!`;
    }
  }

  let reasoning: string;
  if (!winningCoupon) {
    reasoning =
      "Cart has not reached a bulk coupon threshold yet. Add ₹249+ or simulate a roommate joining to unlock Swiggy Student coupons.";
  } else if (runnerUp) {
    reasoning = `${winningCoupon.code} saves ₹${winningCoupon.estimatedSavingINR} — beating ${runnerUp.code} (₹${runnerUp.estimatedSavingINR}) by ₹${winningCoupon.deltaVsRunnerUpINR} net for your squad.`;
  } else {
    reasoning = `${winningCoupon.code} is the highest-yield eligible coupon, knocking ₹${winningCoupon.estimatedSavingINR} off the squad cart.`;
  }

  return {
    cartSubtotalINR: safeSubtotal,
    winningCoupon,
    rankedCoupons,
    reasoning,
    nearMissUpsell,
  };
}
