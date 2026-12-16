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
  estimatedSavingsPerStudentINR: number;
  ridersSavedCount: number;
  orders: PoolOrder[];
}
