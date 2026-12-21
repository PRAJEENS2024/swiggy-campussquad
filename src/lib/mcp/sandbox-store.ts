import { CAMPUSES } from "@/data/campuses";
import { RESTAURANTS } from "@/data/restaurants";
import type { DietaryTag } from "@/types/pool";

export interface SandboxCartLine {
  menuItemId: string;
  name: string;
  dietaryTag: DietaryTag;
  unitPriceINR: number;
  quantity: number;
  studentName?: string;
  hostelBlock?: string;
}

export interface SandboxFoodCartState {
  cartId: string;
  restaurantId: string;
  restaurantName: string;
  addressId: string;
  addressLabel: string;
  items: SandboxCartLine[];
  couponCode: string | null;
  couponDiscountINR: number;
  updatedAtIso: string;
}

export interface SandboxPlacedOrder {
  orderId: string;
  poolWindowId?: string;
  restaurantId: string;
  restaurantName: string;
  addressId: string;
  addressLabel: string;
  items: SandboxCartLine[];
  itemTotalINR: number;
  deliveryFeeSoloINR: number;
  deliveryFeeBatchedINR: number;
  couponCode: string | null;
  couponDiscountINR: number;
  finalPayableINR: number;
  paymentMethod: string;
  deliveryInstructions?: string;
  status: "CONFIRMED" | "PREPARING" | "OUT_FOR_GATE_DROP" | "DELIVERED";
  etaMinutes: number;
  riderName: string;
  crateTag: string;
  createdAtIso: string;
}

export interface SandboxDineoutBooking {
  bookingId: string;
  restaurantId: string;
  restaurantName: string;
  slotId: string;
  timeLabel: string;
  partySize: number;
  guestName: string;
  instantDiscountPercent: number;
  specialRequest?: string;
  status: "CONFIRMED" | "SEATED" | "CANCELLED";
  confirmationCode: string;
  createdAtIso: string;
}

export interface SandboxStoreState {
  cart: SandboxFoodCartState;
  orders: Record<string, SandboxPlacedOrder>;
  bookings: Record<string, SandboxDineoutBooking>;
}

function createInitialSandboxState(): SandboxStoreState {
  const defaultRestaurant = RESTAURANTS[0];
  const defaultGate = CAMPUSES[0].gates[0];
  const item1 = defaultRestaurant.menu[0];
  const item2 = defaultRestaurant.menu[1];

  return {
    cart: {
      cartId: "cart_sece_boys_a_01",
      restaurantId: defaultRestaurant.id,
      restaurantName: defaultRestaurant.name,
      addressId: defaultGate.id,
      addressLabel: `${CAMPUSES[0].shortName} — ${defaultGate.name}`,
      items: [
        {
          menuItemId: item1.id,
          name: item1.name,
          dietaryTag: item1.dietaryTag,
          unitPriceINR: item1.priceINR,
          quantity: 2,
          studentName: "Arjun S.",
          hostelBlock: "Boys Hostel · Block A",
        },
        {
          menuItemId: item2.id,
          name: item2.name,
          dietaryTag: item2.dietaryTag,
          unitPriceINR: item2.priceINR,
          quantity: 2,
          studentName: "Riya K.",
          hostelBlock: "Girls Hostel · Block C",
        },
      ],
      couponCode: null,
      couponDiscountINR: 0,
      updatedAtIso: new Date().toISOString(),
    },
    orders: {
      "SWG-POOL-9042": {
        orderId: "SWG-POOL-9042",
        poolWindowId: "pool-late-night-study",
        restaurantId: "rest-chai-maggi-hub",
        restaurantName: "Chaayos & Midnight Maggi Adda",
        addressId: defaultGate.id,
        addressLabel: `${CAMPUSES[0].shortName} — ${defaultGate.name}`,
        items: [
          {
            menuItemId: "m-cha-1",
            name: "Double Cheese Tadka Maggi + Adrak Chai",
            dietaryTag: "veg",
            unitPriceINR: 129,
            quantity: 3,
            studentName: "Arjun S.",
            hostelBlock: "Boys Hostel · Block A",
          },
        ],
        itemTotalINR: 387,
        deliveryFeeSoloINR: 135,
        deliveryFeeBatchedINR: 0,
        couponCode: "SWIGGYSTUDENT",
        couponDiscountINR: 75,
        finalPayableINR: 312,
        paymentMethod: "SQUAD_SPLIT_UPI",
        deliveryInstructions: "Drop Squad Crate at Boys Hostel · Block A",
        status: "OUT_FOR_GATE_DROP",
        etaMinutes: 9,
        riderName: "Ramesh K. (Campus Batch Partner)",
        crateTag: "CRATE-SECE-BA",
        createdAtIso: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
      },
    },
    bookings: {
      "DINE-SQD-4410": {
        bookingId: "DINE-SQD-4410",
        restaurantId: "rest-social-table",
        restaurantName: "The Campus Courtyard Bistro",
        slotId: "slot-2000",
        timeLabel: "8:00 PM",
        partySize: 8,
        guestName: "Arjun Sharma",
        instantDiscountPercent: 35,
        specialRequest: "Mixed Veg & Non-Veg section, Student Rewards applied",
        status: "CONFIRMED",
        confirmationCode: "SWG-D884",
        createdAtIso: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      },
    },
  };
}

const globalForSandbox = globalThis as unknown as {
  __swiggyCampusSandbox?: SandboxStoreState;
};

export function getSandboxStore(): SandboxStoreState {
  if (!globalForSandbox.__swiggyCampusSandbox) {
    globalForSandbox.__swiggyCampusSandbox = createInitialSandboxState();
  }
  return globalForSandbox.__swiggyCampusSandbox;
}

export function resetSandboxCart(): SandboxFoodCartState {
  const store = getSandboxStore();
  store.cart = {
    ...store.cart,
    items: [],
    couponCode: null,
    couponDiscountINR: 0,
    updatedAtIso: new Date().toISOString(),
  };
  return store.cart;
}

export function resetSandboxStore(): SandboxStoreState {
  globalForSandbox.__swiggyCampusSandbox = createInitialSandboxState();
  return globalForSandbox.__swiggyCampusSandbox;
}
