import { CAMPUSES } from "@/data/campuses";
import { MOCK_POOLS } from "@/data/mock-pools";
import { RESTAURANTS } from "@/data/restaurants";
import type { CreatePoolInput } from "@/lib/schemas/pool-schemas";
import type { PoolDropWindow, PoolOrderItem } from "@/types/pool";
import { evaluateMovProgress } from "./mov-engine";
import { generateSimulatedRoommateJoin } from "./roommate-simulator";

interface PoolRepositoryState {
  pools: Map<string, PoolDropWindow>;
  paidStudentMap: Map<string, Set<string>>;
}

function hydrateInitialPools(): PoolRepositoryState {
  const pools = new Map<string, PoolDropWindow>();
  const paidStudentMap = new Map<string, Set<string>>();

  for (const seed of MOCK_POOLS) {
    const cloned: PoolDropWindow = structuredClone(seed);
    cloned.vibeTag =
      seed.id === "pool-late-night-study"
        ? "Late-Night Study"
        : seed.id === "pool-post-lab-snack"
        ? "Post-Lab Snack"
        : "Mess-Skip Dinner";
    cloned.appliedCouponDiscountINR =
      seed.orders[0]?.couponDiscountINR ?? 0;

    recalculatePoolMetrics(cloned);
    pools.set(cloned.id, cloned);
    paidStudentMap.set(
      cloned.id,
      new Set(cloned.participants.filter((p) => p.isCaptain).map((p) => p.studentId))
    );
  }

  return { pools, paidStudentMap };
}

const globalForPools = globalThis as unknown as {
  __swiggyCampusPoolRepo?: PoolRepositoryState;
};

function getRepo(): PoolRepositoryState {
  if (!globalForPools.__swiggyCampusPoolRepo) {
    globalForPools.__swiggyCampusPoolRepo = hydrateInitialPools();
  }
  return globalForPools.__swiggyCampusPoolRepo;
}

function recalculatePoolMetrics(pool: PoolDropWindow): void {
  const order = pool.orders[0];
  if (!order) return;

  const subtotal = order.items.reduce(
    (sum, item) => sum + item.unitPriceINR * item.quantity,
    0
  );
  const mov = evaluateMovProgress(subtotal);
  const deliveryBatched = mov.freeDeliveryUnlocked || subtotal === 0 ? 0 : 35;
  const deliverySoloTotal = Math.max(1, pool.participants.length) * 35;

  const discount = Math.min(
    subtotal,
    pool.appliedCouponDiscountINR ?? order.couponDiscountINR ?? 0
  );

  order.subtotalINR = subtotal;
  order.deliveryFeeSoloINR = deliverySoloTotal;
  order.deliveryFeeBatchedINR = deliveryBatched;
  order.couponCodeApplied = pool.couponCode;
  order.couponDiscountINR = discount;
  order.finalPayableINR = Math.max(0, subtotal + deliveryBatched - discount);

  pool.currentBatchValueINR = subtotal;
  pool.appliedCouponDiscountINR = discount;
  pool.ridersSavedCount = Math.max(0, pool.participants.length - 1);

  const totalSaved =
    Math.max(0, deliverySoloTotal - deliveryBatched) + discount;
  pool.estimatedSavingsPerStudentINR = Math.max(
    18,
    Math.round(totalSaved / Math.max(1, pool.participants.length))
  );
}

export function listPools(filters?: {
  campusId?: string;
  gateId?: string;
}): PoolDropWindow[] {
  const repo = getRepo();
  const all = Array.from(repo.pools.values());
  return all.filter((pool) => {
    if (filters?.campusId && pool.campusId !== filters.campusId) return false;
    if (filters?.gateId && pool.gateId !== filters.gateId) return false;
    return true;
  });
}

export function getPoolById(poolId: string): PoolDropWindow | null {
  const repo = getRepo();
  return repo.pools.get(poolId) ?? null;
}

export function getPaidStudentIds(poolId: string): string[] {
  const repo = getRepo();
  return Array.from(repo.paidStudentMap.get(poolId) ?? []);
}

export function createPool(input: CreatePoolInput): PoolDropWindow {
  const repo = getRepo();
  const campus =
    CAMPUSES.find((c) => c.id === input.campusId) ?? CAMPUSES[0];
  const gate =
    campus.gates.find((g) => g.id === input.gateId) ?? campus.gates[0];
  const restaurant =
    RESTAURANTS.find((r) => r.id === input.restaurantId) ?? RESTAURANTS[0];

  const poolId = `pool-${Date.now().toString(36)}`;
  const countdownSeconds = input.durationMinutes * 60;
  const closesAtIso = new Date(
    Date.now() + countdownSeconds * 1000
  ).toISOString();

  const captainId = input.captainId || "stu-arjun-24";
  const captainName = input.captainName || "Arjun S.";
  const captainBlock =
    input.captainHostelBlock || gate.hostelBlocks[0] || "Boys Hostel · Block A";

  const starterDish = restaurant.menu[0];
  const starterItems: PoolOrderItem[] = starterDish
    ? [
        {
          id: `poi_${Date.now().toString(36)}`,
          menuItemId: starterDish.id,
          itemName: starterDish.name,
          dietaryTag: starterDish.dietaryTag,
          quantity: 1,
          unitPriceINR: starterDish.priceINR,
          orderedByStudentId: captainId,
          orderedByName: captainName,
        },
      ]
    : [];

  const newPool: PoolDropWindow = {
    id: poolId,
    title: input.title,
    subtitle:
      input.subtitle ||
      `Batched ${input.vibeTag} drop from ${restaurant.name} to ${gate.name}`,
    vibeTag: input.vibeTag,
    campusId: campus.id,
    gateId: gate.id,
    gateName: gate.name,
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    restaurantRating: restaurant.rating,
    status: input.durationMinutes <= 10 ? "locking_soon" : "open",
    closesAtIso,
    countdownSeconds,
    minBatchValueINR: 499,
    currentBatchValueINR: starterDish?.priceINR ?? 0,
    targetParticipants: input.targetParticipants ?? 6,
    participants: [
      {
        studentId: captainId,
        studentName: captainName,
        hostelBlock: captainBlock,
        roomNumber: "214",
        joinedAtIso: new Date().toISOString(),
        isCaptain: true,
      },
    ],
    couponCode: "SWIGGYSTUDENT",
    appliedCouponDiscountINR: 0,
    estimatedSavingsPerStudentINR: 45,
    ridersSavedCount: 0,
    orders: [
      {
        id: `ord_${Date.now().toString(36)}`,
        poolId,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        items: starterItems,
        subtotalINR: starterDish?.priceINR ?? 0,
        deliveryFeeSoloINR: 35,
        deliveryFeeBatchedINR: 35,
        couponDiscountINR: 0,
        finalPayableINR: (starterDish?.priceINR ?? 0) + 35,
      },
    ],
  };

  recalculatePoolMetrics(newPool);
  repo.pools.set(newPool.id, newPool);
  repo.paidStudentMap.set(newPool.id, new Set([captainId]));

  return newPool;
}

export function upsertParticipantItem(
  poolId: string,
  params: {
    studentId: string;
    studentName: string;
    hostelBlock: string;
    roomNumber?: string;
    menuItemId: string;
    quantityDelta: number;
  }
): PoolDropWindow | null {
  const repo = getRepo();
  const pool = repo.pools.get(poolId);
  if (!pool) return null;

  const restaurant =
    RESTAURANTS.find((r) => r.id === pool.restaurantId) ?? RESTAURANTS[0];
  const dish =
    restaurant.menu.find((m) => m.id === params.menuItemId) ??
    RESTAURANTS.flatMap((r) => r.menu).find((m) => m.id === params.menuItemId);
  if (!dish) return pool;

  const hasParticipant = pool.participants.some(
    (p) => p.studentId === params.studentId
  );
  if (!hasParticipant && params.quantityDelta > 0) {
    pool.participants.push({
      studentId: params.studentId,
      studentName: params.studentName,
      hostelBlock: params.hostelBlock,
      roomNumber: params.roomNumber ?? "214",
      joinedAtIso: new Date().toISOString(),
    });
  }

  const order = pool.orders[0];
  if (!order) return pool;

  const idx = order.items.findIndex(
    (item) =>
      item.menuItemId === dish.id &&
      item.orderedByStudentId === params.studentId
  );

  if (idx >= 0) {
    const nextQty = order.items[idx].quantity + params.quantityDelta;
    if (nextQty <= 0) {
      order.items.splice(idx, 1);
    } else {
      order.items[idx].quantity = nextQty;
    }
  } else if (params.quantityDelta > 0) {
    order.items.push({
      id: `poi_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
      menuItemId: dish.id,
      itemName: dish.name,
      dietaryTag: dish.dietaryTag,
      quantity: params.quantityDelta,
      unitPriceINR: dish.priceINR,
      orderedByStudentId: params.studentId,
      orderedByName: params.studentName,
    });
  }

  recalculatePoolMetrics(pool);
  return pool;
}

export function simulateRoommateJoin(poolId: string): PoolDropWindow | null {
  const repo = getRepo();
  const pool = repo.pools.get(poolId);
  if (!pool) return null;

  const { participant, item } = generateSimulatedRoommateJoin(pool);
  pool.participants.push(participant);
  pool.orders[0]?.items.push(item);

  // Auto-upgrade pool coupon tier when crossing thresholds on demo simulation
  const subtotal =
    pool.orders[0]?.items.reduce(
      (sum, i) => sum + i.unitPriceINR * i.quantity,
      0
    ) ?? 0;

  if (subtotal >= 799) {
    pool.couponCode = "MEGAHOSTEL225";
    pool.appliedCouponDiscountINR = 225;
  } else if (subtotal >= 499) {
    pool.couponCode = "POOLPARTY150";
    pool.appliedCouponDiscountINR = Math.max(
      pool.appliedCouponDiscountINR ?? 0,
      150
    );
  }

  recalculatePoolMetrics(pool);
  return pool;
}

export function updatePoolCoupon(
  poolId: string,
  couponCode: string,
  discountINR: number
): PoolDropWindow | null {
  const repo = getRepo();
  const pool = repo.pools.get(poolId);
  if (!pool) return null;

  pool.couponCode = couponCode.toUpperCase();
  pool.appliedCouponDiscountINR = Math.max(0, Math.round(discountINR));
  recalculatePoolMetrics(pool);
  return pool;
}

export function toggleParticipantUpiStatus(
  poolId: string,
  studentId: string
): PoolDropWindow | null {
  const repo = getRepo();
  const pool = repo.pools.get(poolId);
  if (!pool) return null;

  let set = repo.paidStudentMap.get(poolId);
  if (!set) {
    set = new Set();
    repo.paidStudentMap.set(poolId, set);
  }

  if (set.has(studentId)) {
    set.delete(studentId);
  } else {
    set.add(studentId);
  }

  return pool;
}

export function toggleParticipantCollected(
  poolId: string,
  studentId: string
): PoolDropWindow | null {
  const repo = getRepo();
  const pool = repo.pools.get(poolId);
  if (!pool || !pool.checkoutState) return pool ?? null;

  const current = new Set(pool.checkoutState.collectedStudentIds ?? []);
  if (current.has(studentId)) {
    current.delete(studentId);
  } else {
    current.add(studentId);
  }
  pool.checkoutState.collectedStudentIds = Array.from(current);
  return pool;
}

export function markPoolOrdered(
  poolId: string,
  params: {
    orderId: string;
    paymentMethod: string;
    riderName?: string;
    etaMinutes?: number;
  }
): PoolDropWindow | null {
  const repo = getRepo();
  const pool = repo.pools.get(poolId);
  if (!pool) return null;

  const otpDigits = Math.floor(1000 + Math.random() * 9000);
  pool.status = "dispatched";
  pool.checkoutState = {
    isCheckedOut: true,
    orderId: params.orderId,
    paymentMethod: params.paymentMethod,
    gatePickupCode: `SQ-${otpDigits}`,
    riderName: params.riderName ?? "Vikram S. (Swiggy Campus Batch Partner)",
    etaMinutes: params.etaMinutes ?? 18,
    gateStatus: "BAG_PICKED_UP",
    checkedOutAtIso: new Date().toISOString(),
    collectedStudentIds: [],
  };

  return pool;
}

export function resetPoolStore(): PoolDropWindow[] {
  globalForPools.__swiggyCampusPoolRepo = hydrateInitialPools();
  return Array.from(globalForPools.__swiggyCampusPoolRepo.pools.values());
}
