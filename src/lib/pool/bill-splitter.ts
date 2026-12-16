import { calculateSavingsPercent } from "@/lib/utils";
import type {
  PoolDropWindow,
  PoolParticipantShare,
  SoloVsPoolComparison,
} from "@/types/pool";
import { evaluateMovProgress } from "./mov-engine";

export interface PoolBillSplitResult {
  shares: PoolParticipantShare[];
  totalPoolFoodINR: number;
  totalPoolGstINR: number;
  totalPoolDeliveryINR: number;
  totalPoolPlatformFeeINR: number;
  totalCouponDiscountINR: number;
  totalPoolPayableINR: number;
  totalSoloEquivalentINR: number;
  totalSquadSavingsINR: number;
  aggregateComparison: SoloVsPoolComparison;
}

const SOLO_DELIVERY_FEE_INR = 35;
const SOLO_PLATFORM_FEE_INR = 10;
const POOL_PLATFORM_FEE_INR = 12;

export function calculateSoloCostForSubtotal(itemSubtotalINR: number): {
  gstINR: number;
  deliveryFeeINR: number;
  smallCartFeeINR: number;
  platformFeeINR: number;
  totalINR: number;
} {
  if (itemSubtotalINR <= 0) {
    return {
      gstINR: 0,
      deliveryFeeINR: 0,
      smallCartFeeINR: 0,
      platformFeeINR: 0,
      totalINR: 0,
    };
  }

  const gstINR = Math.round(itemSubtotalINR * 0.05);
  const deliveryFeeINR = itemSubtotalINR >= 499 ? 0 : SOLO_DELIVERY_FEE_INR;
  const smallCartFeeINR = itemSubtotalINR < 199 ? 25 : 0;
  const platformFeeINR = SOLO_PLATFORM_FEE_INR;
  const totalINR =
    itemSubtotalINR +
    gstINR +
    deliveryFeeINR +
    smallCartFeeINR +
    platformFeeINR;

  return {
    gstINR,
    deliveryFeeINR,
    smallCartFeeINR,
    platformFeeINR,
    totalINR,
  };
}

export function computeSoloVsPoolForStudent(
  itemSubtotalINR: number,
  activeOrderingCount: number,
  batchSubtotalINR: number,
  couponDiscountINR: number
): SoloVsPoolComparison {
  const solo = calculateSoloCostForSubtotal(itemSubtotalINR);
  if (itemSubtotalINR <= 0) {
    return {
      soloSubtotalINR: 0,
      soloDeliveryFeeINR: 0,
      soloSmallCartFeeINR: 0,
      soloPlatformFeeINR: 0,
      soloGstINR: 0,
      soloTotalINR: 0,
      poolItemSubtotalINR: 0,
      poolDeliveryShareINR: 0,
      poolPlatformFeeShareINR: 0,
      poolGstShareINR: 0,
      poolCouponDiscountShareINR: 0,
      poolTotalINR: 0,
      netSavingsINR: 0,
      savingsPercent: 0,
    };
  }

  const count = Math.max(1, activeOrderingCount);
  const mov = evaluateMovProgress(batchSubtotalINR);
  const poolDeliveryFee = mov.freeDeliveryUnlocked ? 0 : SOLO_DELIVERY_FEE_INR;
  const poolDeliveryShareINR = Math.round(poolDeliveryFee / count);
  const poolPlatformFeeShareINR = Math.round(POOL_PLATFORM_FEE_INR / count);
  const poolGstShareINR = Math.round(itemSubtotalINR * 0.05);
  const ratio = batchSubtotalINR > 0 ? itemSubtotalINR / batchSubtotalINR : 0;
  const poolCouponDiscountShareINR = Math.min(
    itemSubtotalINR,
    Math.round(couponDiscountINR * ratio)
  );

  const poolTotalINR = Math.max(
    0,
    itemSubtotalINR +
      poolGstShareINR +
      poolDeliveryShareINR +
      poolPlatformFeeShareINR -
      poolCouponDiscountShareINR
  );

  const netSavingsINR = Math.max(0, solo.totalINR - poolTotalINR);
  const savingsPercent = calculateSavingsPercent(solo.totalINR, poolTotalINR);

  return {
    soloSubtotalINR: itemSubtotalINR,
    soloDeliveryFeeINR: solo.deliveryFeeINR,
    soloSmallCartFeeINR: solo.smallCartFeeINR,
    soloPlatformFeeINR: solo.platformFeeINR,
    soloGstINR: solo.gstINR,
    soloTotalINR: solo.totalINR,
    poolItemSubtotalINR: itemSubtotalINR,
    poolDeliveryShareINR,
    poolPlatformFeeShareINR,
    poolGstShareINR,
    poolCouponDiscountShareINR,
    poolTotalINR,
    netSavingsINR,
    savingsPercent,
  };
}

export function computePoolBillSplit(
  pool: PoolDropWindow,
  paidStudentIds: string[] = []
): PoolBillSplitResult {
  const orderItems = pool.orders.flatMap((o) => o.items);
  const itemsByStudent = new Map<
    string,
    { subtotal: number; count: number; fallbackName: string }
  >();

  for (const item of orderItems) {
    const prev = itemsByStudent.get(item.orderedByStudentId) ?? {
      subtotal: 0,
      count: 0,
      fallbackName: item.orderedByName,
    };
    itemsByStudent.set(item.orderedByStudentId, {
      subtotal: prev.subtotal + item.unitPriceINR * item.quantity,
      count: prev.count + item.quantity,
      fallbackName: prev.fallbackName || item.orderedByName,
    });
  }

  const totalPoolFoodINR = Array.from(itemsByStudent.values()).reduce(
    (sum, s) => sum + s.subtotal,
    0
  );

  const activeOrderers = pool.participants.filter(
    (p) => (itemsByStudent.get(p.studentId)?.subtotal ?? 0) > 0
  );
  const divisor = Math.max(1, activeOrderers.length);

  const mov = evaluateMovProgress(totalPoolFoodINR);
  const totalPoolDeliveryINR =
    totalPoolFoodINR === 0 || mov.freeDeliveryUnlocked
      ? 0
      : SOLO_DELIVERY_FEE_INR;
  const totalPoolPlatformFeeINR =
    totalPoolFoodINR === 0 ? 0 : POOL_PLATFORM_FEE_INR;

  const primaryOrderDiscount =
    pool.appliedCouponDiscountINR ?? pool.orders[0]?.couponDiscountINR ?? 0;
  const totalCouponDiscountINR = Math.min(
    totalPoolFoodINR,
    primaryOrderDiscount
  );

  const collectedSet = new Set(pool.checkoutState?.collectedStudentIds ?? []);
  const paidSet = new Set(paidStudentIds);

  let remainingDiscountToAllocate = totalCouponDiscountINR;
  const orderingStudentIds = activeOrderers.map((p) => p.studentId);

  const shares: PoolParticipantShare[] = pool.participants.map((participant) => {
    const entry = itemsByStudent.get(participant.studentId);
    const itemSubtotalINR = entry?.subtotal ?? 0;
    const itemsCount = entry?.count ?? 0;

    if (itemSubtotalINR <= 0) {
      return {
        studentId: participant.studentId,
        studentName: participant.studentName,
        hostelBlock: participant.hostelBlock,
        roomNumber: participant.roomNumber,
        isCaptain: participant.isCaptain,
        itemsCount: 0,
        itemSubtotalINR: 0,
        gstShareINR: 0,
        deliveryShareINR: 0,
        platformFeeShareINR: 0,
        couponDiscountShareINR: 0,
        netPayableINR: 0,
        soloEquivalentINR: 0,
        savingsVsSoloINR: 0,
        savingsPercent: 0,
        upiStatus: "paid",
        pickedUpAtGate: collectedSet.has(participant.studentId),
      };
    }

    const isLastOrderer =
      orderingStudentIds[orderingStudentIds.length - 1] ===
      participant.studentId;

    const couponDiscountShareINR = isLastOrderer
      ? Math.min(itemSubtotalINR, Math.max(0, remainingDiscountToAllocate))
      : Math.min(
          itemSubtotalINR,
          Math.round(
            (itemSubtotalINR / Math.max(1, totalPoolFoodINR)) *
              totalCouponDiscountINR
          )
        );
    remainingDiscountToAllocate -= couponDiscountShareINR;

    const gstShareINR = Math.round(itemSubtotalINR * 0.05);
    const deliveryShareINR = Math.round(totalPoolDeliveryINR / divisor);
    const platformFeeShareINR = Math.round(totalPoolPlatformFeeINR / divisor);

    const netPayableINR = Math.max(
      0,
      itemSubtotalINR +
        gstShareINR +
        deliveryShareINR +
        platformFeeShareINR -
        couponDiscountShareINR
    );

    const solo = calculateSoloCostForSubtotal(itemSubtotalINR);
    const savingsVsSoloINR = Math.max(0, solo.totalINR - netPayableINR);
    const savingsPercent = calculateSavingsPercent(solo.totalINR, netPayableINR);

    return {
      studentId: participant.studentId,
      studentName: participant.studentName,
      hostelBlock: participant.hostelBlock,
      roomNumber: participant.roomNumber,
      isCaptain: participant.isCaptain,
      itemsCount,
      itemSubtotalINR,
      gstShareINR,
      deliveryShareINR,
      platformFeeShareINR,
      couponDiscountShareINR,
      netPayableINR,
      soloEquivalentINR: solo.totalINR,
      savingsVsSoloINR,
      savingsPercent,
      upiStatus:
        participant.isCaptain || paidSet.has(participant.studentId)
          ? "paid"
          : "pending",
      pickedUpAtGate: collectedSet.has(participant.studentId),
    };
  });

  const totalPoolGstINR = shares.reduce((sum, s) => sum + s.gstShareINR, 0);
  const totalPoolPayableINR = shares.reduce(
    (sum, s) => sum + s.netPayableINR,
    0
  );
  const totalSoloEquivalentINR = shares.reduce(
    (sum, s) => sum + s.soloEquivalentINR,
    0
  );
  const totalSquadSavingsINR = Math.max(
    0,
    totalSoloEquivalentINR - totalPoolPayableINR
  );

  const aggregateComparison: SoloVsPoolComparison = {
    soloSubtotalINR: totalPoolFoodINR,
    soloDeliveryFeeINR: activeOrderers.reduce(
      (sum, p) =>
        sum +
        calculateSoloCostForSubtotal(
          itemsByStudent.get(p.studentId)?.subtotal ?? 0
        ).deliveryFeeINR,
      0
    ),
    soloSmallCartFeeINR: activeOrderers.reduce(
      (sum, p) =>
        sum +
        calculateSoloCostForSubtotal(
          itemsByStudent.get(p.studentId)?.subtotal ?? 0
        ).smallCartFeeINR,
      0
    ),
    soloPlatformFeeINR: activeOrderers.length * SOLO_PLATFORM_FEE_INR,
    soloGstINR: totalPoolGstINR,
    soloTotalINR: totalSoloEquivalentINR,
    poolItemSubtotalINR: totalPoolFoodINR,
    poolDeliveryShareINR: totalPoolDeliveryINR,
    poolPlatformFeeShareINR: totalPoolPlatformFeeINR,
    poolGstShareINR: totalPoolGstINR,
    poolCouponDiscountShareINR: totalCouponDiscountINR,
    poolTotalINR: totalPoolPayableINR,
    netSavingsINR: totalSquadSavingsINR,
    savingsPercent: calculateSavingsPercent(
      totalSoloEquivalentINR,
      totalPoolPayableINR
    ),
  };

  return {
    shares,
    totalPoolFoodINR,
    totalPoolGstINR,
    totalPoolDeliveryINR,
    totalPoolPlatformFeeINR,
    totalCouponDiscountINR,
    totalPoolPayableINR,
    totalSoloEquivalentINR,
    totalSquadSavingsINR,
    aggregateComparison,
  };
}
