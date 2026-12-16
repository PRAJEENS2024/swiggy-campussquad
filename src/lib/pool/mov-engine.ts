import type { PoolCouponTier } from "@/types/pool";

export interface MovTierDefinition {
  id: string;
  thresholdINR: number;
  title: string;
  badgeText: string;
  rewardDescription: string;
  couponCode?: string;
  discountINR: number;
}

export const POOL_MOV_TIERS: MovTierDefinition[] = [
  {
    id: "tier-free-delivery",
    thresholdINR: 199,
    title: "Free Gate Delivery",
    badgeText: "₹0 Delivery",
    rewardDescription: "Waives delivery & small-cart fees for the entire squad.",
    discountINR: 0,
  },
  {
    id: "tier-student-75",
    thresholdINR: 299,
    title: "₹75 Student Rewards Off",
    badgeText: "₹75 OFF",
    rewardDescription: "Unlocks SWIGGYSTUDENT instant ₹75 batch discount.",
    couponCode: "SWIGGYSTUDENT",
    discountINR: 75,
  },
  {
    id: "tier-poolparty-150",
    thresholdINR: 499,
    title: "₹150 Pool Party Off",
    badgeText: "₹150 OFF",
    rewardDescription: "Unlocks POOLPARTY150 bulk hostel batch savings.",
    couponCode: "POOLPARTY150",
    discountINR: 150,
  },
  {
    id: "tier-mega-225",
    thresholdINR: 799,
    title: "₹225 Mega Hostel Drop",
    badgeText: "₹225 OFF",
    rewardDescription: "Maximum campus tier: ₹225 off + priority gate crate.",
    couponCode: "MEGAHOSTEL225",
    discountINR: 225,
  },
];

export interface MovEvaluation {
  currentBatchValueINR: number;
  maxThresholdINR: number;
  overallProgressPercent: number;
  freeDeliveryUnlocked: boolean;
  tiers: PoolCouponTier[];
  highestUnlockedTier: PoolCouponTier | null;
  nextTier: PoolCouponTier | null;
  amountToNextTierINR: number;
}

export function evaluateMovProgress(currentBatchValueINR: number): MovEvaluation {
  const safeValue = Math.max(0, Math.round(currentBatchValueINR));
  const maxThresholdINR = POOL_MOV_TIERS[POOL_MOV_TIERS.length - 1].thresholdINR;

  const tiers: PoolCouponTier[] = POOL_MOV_TIERS.map((tier) => {
    const unlocked = safeValue >= tier.thresholdINR;
    return {
      ...tier,
      unlocked,
      amountRemainingINR: unlocked ? 0 : tier.thresholdINR - safeValue,
    };
  });

  const unlockedTiers = tiers.filter((t) => t.unlocked);
  const highestUnlockedTier =
    unlockedTiers.length > 0 ? unlockedTiers[unlockedTiers.length - 1] : null;
  const nextTier = tiers.find((t) => !t.unlocked) ?? null;

  return {
    currentBatchValueINR: safeValue,
    maxThresholdINR,
    overallProgressPercent: Math.min(
      100,
      Math.round((safeValue / maxThresholdINR) * 100)
    ),
    freeDeliveryUnlocked: safeValue >= 199,
    tiers,
    highestUnlockedTier,
    nextTier,
    amountToNextTierINR: nextTier ? nextTier.amountRemainingINR : 0,
  };
}
