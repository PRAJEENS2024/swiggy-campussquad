export type DietaryTag = "veg" | "non-veg" | "egg" | "jain";

export type PoolWindowStatus = "open" | "locking_soon" | "locked" | "dispatched";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceINR: number;
  originalPriceINR?: number;
  dietaryTag: DietaryTag;
  category: string;
  isStudentFavorite?: boolean;
  prepMinutes: number;
}

export interface RestaurantSummary {
  id: string;
  name: string;
  cuisine: string[];
  rating: number;
  deliveryMinutes: number;
  distanceKm: number;
  priceForTwoINR: number;
  discountBadge: string;
  isDineoutPartner: boolean;
  dineoutOfferText?: string;
  groupSeatingMax?: number;
  vibeTags?: string[];
  campusIds: string[];
  menu: MenuItem[];
}

export interface PoolParticipant {
  studentId: string;
  studentName: string;
  hostelBlock: string;
  roomNumber?: string;
  joinedAtIso: string;
  isCaptain?: boolean;
}

export interface PoolOrderItem {
  id: string;
  menuItemId: string;
  itemName: string;
  dietaryTag: DietaryTag;
  quantity: number;
  unitPriceINR: number;
  orderedByStudentId: string;
  orderedByName: string;
}

export interface PoolOrder {
  id: string;
  poolId: string;
  restaurantId: string;
  restaurantName: string;
  items: PoolOrderItem[];
  subtotalINR: number;
  deliveryFeeSoloINR: number;
  deliveryFeeBatchedINR: number;
  couponCodeApplied?: string;
  couponDiscountINR: number;
  finalPayableINR: number;
}

export interface BillSplitEntry {
  studentId: string;
  studentName: string;
  hostelBlock: string;
  itemSubtotalINR: number;
  deliveryShareINR: number;
  discountShareINR: number;
  netPayableINR: number;
  savingsVsSoloINR: number;
  upiStatus: "pending" | "paid";
}

export interface BillSplit {
  poolId: string;
  splitMethod: "itemized" | "equal";
  totalOriginalSoloINR: number;
  totalBatchedPayableINR: number;
  totalSquadSavingsINR: number;
  entries: BillSplitEntry[];
}

export interface PoolDropWindow {
  id: string;
  title: string;
  subtitle: string;
  vibeTag?: string;
  campusId: string;
  gateId: string;
  gateName: string;
  restaurantId: string;
  restaurantName: string;
  restaurantRating: number;
  status: PoolWindowStatus;
  closesAtIso: string;
  countdownSeconds: number;
  minBatchValueINR: number;
  currentBatchValueINR: number;
  targetParticipants: number;
  participants: PoolParticipant[];
  couponCode: string;
  appliedCouponDiscountINR?: number;
  estimatedSavingsPerStudentINR: number;
  ridersSavedCount: number;
  orders: PoolOrder[];
  checkoutState?: PoolCheckoutState;
}

export interface PoolCouponTier {
  id: string;
  thresholdINR: number;
  title: string;
  badgeText: string;
  rewardDescription: string;
  couponCode?: string;
  discountINR: number;
  unlocked: boolean;
  amountRemainingINR: number;
}

export interface PoolParticipantShare {
  studentId: string;
  studentName: string;
  hostelBlock: string;
  roomNumber?: string;
  isCaptain?: boolean;
  itemsCount: number;
  itemSubtotalINR: number;
  gstShareINR: number;
  deliveryShareINR: number;
  platformFeeShareINR: number;
  couponDiscountShareINR: number;
  netPayableINR: number;
  soloEquivalentINR: number;
  savingsVsSoloINR: number;
  savingsPercent: number;
  upiStatus: "pending" | "paid";
  pickedUpAtGate?: boolean;
}

export interface SoloVsPoolComparison {
  soloSubtotalINR: number;
  soloDeliveryFeeINR: number;
  soloSmallCartFeeINR: number;
  soloPlatformFeeINR: number;
  soloGstINR: number;
  soloTotalINR: number;
  poolItemSubtotalINR: number;
  poolDeliveryShareINR: number;
  poolPlatformFeeShareINR: number;
  poolGstShareINR: number;
  poolCouponDiscountShareINR: number;
  poolTotalINR: number;
  netSavingsINR: number;
  savingsPercent: number;
}

export type GateDropStatus =
  | "ORDER_CONFIRMED"
  | "RESTAURANT_PREPARING"
  | "BAG_PICKED_UP"
  | "ARRIVING_AT_GATE"
  | "DELIVERED_AT_GATE";

export interface McpSyncStep {
  id: string;
  toolName: string;
  label: string;
  status: "idle" | "running" | "done" | "error";
  latencyMs?: number;
  detail?: string;
}

export interface PoolCheckoutState {
  isCheckedOut: boolean;
  orderId?: string;
  paymentMethod?: string;
  gatePickupCode?: string;
  riderName?: string;
  etaMinutes?: number;
  gateStatus?: GateDropStatus;
  checkedOutAtIso?: string;
  collectedStudentIds?: string[];
}
