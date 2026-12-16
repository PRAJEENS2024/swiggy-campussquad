import { CAMPUSES } from "@/data/campuses";
import { RESTAURANTS } from "@/data/restaurants";
import type { SandboxHandlerResponse } from "./sandbox-food-discover";
import {
  getSandboxStore,
  resetSandboxCart,
  type SandboxCartLine,
  type SandboxFoodCartState,
  type SandboxPlacedOrder,
} from "./sandbox-store";

interface CouponRule {
  code: string;
  title: string;
  minCartINR: number;
  discountINR: number;
  percentOff?: number;
  maxDiscountINR?: number;
  studentExclusive: boolean;
}

const CAMPUS_COUPONS: CouponRule[] = [
  {
    code: "POOLPARTY150",
    title: "Flat ₹150 OFF on Hostel Pool-Drop Batches (₹699+)",
    minCartINR: 699,
    discountINR: 150,
    studentExclusive: true,
  },
  {
    code: "CAMPUSFLAT120",
    title: "Flat ₹120 OFF on Squad Orders (₹499+)",
    minCartINR: 499,
    discountINR: 120,
    studentExclusive: true,
  },
  {
    code: "SWIGGYSTUDENT",
    title: "20% OFF up to ₹100 with Verified Student Rewards",
    minCartINR: 249,
    discountINR: 75,
    percentOff: 20,
    maxDiscountINR: 100,
    studentExclusive: true,
  },
  {
    code: "HOSTELNIGHT50",
    title: "Flat ₹110 OFF Late-Night Study Drop (₹449+)",
    minCartINR: 449,
    discountINR: 110,
    studentExclusive: false,
  },
];

function computeCartTotals(cart: SandboxFoodCartState) {
  const itemTotalINR = cart.items.reduce(
    (sum, line) => sum + line.unitPriceINR * line.quantity,
    0
  );
  const totalQuantity = cart.items.reduce((sum, l) => sum + l.quantity, 0);
  const soloDeliveryFeeINR = Math.max(1, totalQuantity) * 35;
  const batchedDeliveryFeeINR = itemTotalINR >= 499 || itemTotalINR === 0 ? 0 : 25;
  const couponDiscountINR = Math.min(cart.couponDiscountINR, itemTotalINR);
  const finalPayableINR = Math.max(
    0,
    itemTotalINR + batchedDeliveryFeeINR - couponDiscountINR
  );

  return {
    itemTotalINR,
    totalQuantity,
    soloDeliveryFeeINR,
    batchedDeliveryFeeINR,
    deliveryFeeSavedINR: Math.max(0, soloDeliveryFeeINR - batchedDeliveryFeeINR),
    couponDiscountINR,
    finalPayableINR,
  };
}

function formatCartPayload(cart: SandboxFoodCartState) {
  const totals = computeCartTotals(cart);
  return {
    cartId: cart.cartId,
    restaurantId: cart.restaurantId,
    restaurantName: cart.restaurantName,
    addressId: cart.addressId,
    addressLabel: cart.addressLabel,
    items: cart.items,
    totals,
    offers: {
      coupon_code: cart.couponCode,
      coupon_discount: totals.couponDiscountINR,
      free_delivery_unlocked: totals.batchedDeliveryFeeINR === 0,
    },
    updatedAtIso: cart.updatedAtIso,
  };
}

export function handleFoodCartTool(
  toolName: string,
  args: Record<string, unknown>
): SandboxHandlerResponse | null {
  const store = getSandboxStore();

  switch (toolName) {
    case "update_food_cart": {
      const restaurantId =
        typeof args.restaurantId === "string"
          ? args.restaurantId
          : store.cart.restaurantId;
      const restaurant =
        RESTAURANTS.find((r) => r.id === restaurantId) ?? RESTAURANTS[0];

      const addressId =
        typeof args.addressId === "string"
          ? args.addressId
          : store.cart.addressId;
      const matchedGate = CAMPUSES.flatMap((c) =>
        c.gates.map((g) => ({ campus: c, gate: g }))
      ).find((entry) => entry.gate.id === addressId);

      const mode = args.mode === "replace" ? "replace" : "merge";
      const incoming = Array.isArray(args.items)
        ? (args.items as Array<{
            menuItemId: string;
            quantity: number;
            studentName?: string;
            hostelBlock?: string;
          }>)
        : [];

      const nextItems: SandboxCartLine[] =
        mode === "replace" || store.cart.restaurantId !== restaurant.id
          ? []
          : [...store.cart.items];

      for (const reqLine of incoming) {
        const menuDish =
          restaurant.menu.find((m) => m.id === reqLine.menuItemId) ??
          RESTAURANTS.flatMap((r) => r.menu).find(
            (m) => m.id === reqLine.menuItemId
          );

        if (!menuDish) continue;

        const existingIdx = nextItems.findIndex(
          (i) =>
            i.menuItemId === menuDish.id &&
            (i.studentName ?? "") === (reqLine.studentName ?? "")
        );

        if (reqLine.quantity <= 0) {
          if (existingIdx >= 0) {
            nextItems.splice(existingIdx, 1);
          }
          continue;
        }

        const updatedLine: SandboxCartLine = {
          menuItemId: menuDish.id,
          name: menuDish.name,
          dietaryTag: menuDish.dietaryTag,
          unitPriceINR: menuDish.priceINR,
          quantity: reqLine.quantity,
          studentName: reqLine.studentName,
          hostelBlock: reqLine.hostelBlock,
        };

        if (existingIdx >= 0) {
          nextItems[existingIdx] = updatedLine;
        } else {
          nextItems.push(updatedLine);
        }
      }

      store.cart = {
        ...store.cart,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        addressId: matchedGate?.gate.id ?? addressId,
        addressLabel: matchedGate
          ? `${matchedGate.campus.shortName} — ${matchedGate.gate.name}`
          : store.cart.addressLabel,
        items: nextItems,
        updatedAtIso: new Date().toISOString(),
      };

      const payload = formatCartPayload(store.cart);
      return {
        summary: `Updated batched cart (${payload.totals.totalQuantity} items, ₹${payload.totals.itemTotalINR}).`,
        data: payload,
      };
    }

    case "get_food_cart": {
      const payload = formatCartPayload(store.cart);
      return {
        summary: `Active cart has ${payload.totals.totalQuantity} items (Payable ₹${payload.totals.finalPayableINR}).`,
        data: payload,
      };
    }

    case "flush_food_cart": {
      const cleared = resetSandboxCart();
      return {
        summary: "Flushed Swiggy Food cart to 0 items.",
        data: formatCartPayload(cleared),
      };
    }

    case "fetch_food_coupons": {
      const cartSubtotal =
        typeof args.cartTotalINR === "number"
          ? args.cartTotalINR
          : computeCartTotals(store.cart).itemTotalINR;

      const coupons = CAMPUS_COUPONS.map((rule) => {
        const eligible = cartSubtotal >= rule.minCartINR;
        const estimatedSavingINR = rule.percentOff
          ? Math.min(
              rule.maxDiscountINR ?? rule.discountINR,
              Math.round((cartSubtotal * rule.percentOff) / 100)
            )
          : rule.discountINR;

        return {
          code: rule.code,
          title: rule.title,
          minCartINR: rule.minCartINR,
          estimatedSavingINR: eligible ? estimatedSavingINR : 0,
          eligible,
          studentExclusive: rule.studentExclusive,
          shortfallINR: eligible ? 0 : rule.minCartINR - cartSubtotal,
        };
      });

      return {
        summary: `Fetched ${coupons.filter((c) => c.eligible).length}/${
          coupons.length
        } eligible campus coupons for ₹${cartSubtotal}.`,
        data: {
          cartSubtotalINR: cartSubtotal,
          coupons,
        },
      };
    }

    case "apply_food_coupon": {
      const rawCode =
        typeof args.couponCode === "string"
          ? args.couponCode.trim().toUpperCase()
          : "";
      const rule = CAMPUS_COUPONS.find((c) => c.code === rawCode);
      const totalsBefore = computeCartTotals(store.cart);

      let discount = 0;
      if (rule && totalsBefore.itemTotalINR >= rule.minCartINR) {
        discount = rule.percentOff
          ? Math.min(
              rule.maxDiscountINR ?? rule.discountINR,
              Math.round((totalsBefore.itemTotalINR * rule.percentOff) / 100)
            )
          : rule.discountINR;
      } else if (totalsBefore.itemTotalINR > 0) {
        // Fallback student-tier recognition even for custom promo codes in demo
        discount = Math.min(80, Math.round(totalsBefore.itemTotalINR * 0.15));
      }

      store.cart.couponCode = rawCode;
      store.cart.couponDiscountINR = discount;
      store.cart.updatedAtIso = new Date().toISOString();

      const payload = formatCartPayload(store.cart);
      return {
        summary: `Applied coupon ${rawCode}: saved ₹${payload.offers.coupon_discount} on cart.`,
        data: payload,
      };
    }

    case "get_payment_options": {
      const payable =
        typeof args.cartTotalINR === "number"
          ? args.cartTotalINR
          : computeCartTotals(store.cart).finalPayableINR;

      return {
        summary: `Returned 4 payment rails for ₹${payable} (Squad Split UPI recommended).`,
        data: {
          payableINR: payable,
          recommendedMethod: "SQUAD_SPLIT_UPI",
          methods: [
            {
              id: "SQUAD_SPLIT_UPI",
              label: "Squad Split UPI (Auto-Itemized)",
              description:
                "Generates individual UPI payment links per hostel room.",
              instantCashbackINR: 20,
            },
            {
              id: "UPI_COLLECT",
              label: "Swiggy UPI (GPay / PhonePe / Paytm)",
              description: "Single tap UPI intent by Pool Captain.",
              instantCashbackINR: 15,
            },
            {
              id: "SWIGGY_MONEY",
              label: "Swiggy Money Wallet",
              description: "Instant wallet settlement with Student Rewards.",
              instantCashbackINR: 10,
            },
            {
              id: "COD",
              label: "Pay at Hostel Gate (UPI QR)",
              description: "Scan rider crate QR at drop gate.",
              instantCashbackINR: 0,
            },
          ],
        },
      };
    }

    case "place_food_order": {
      const totals = computeCartTotals(store.cart);
      const orderId = `SWG-POOL-${Math.floor(1000 + Math.random() * 9000)}`;
      const addressId =
        typeof args.addressId === "string"
          ? args.addressId
          : store.cart.addressId;
      const paymentMethod =
        typeof args.paymentMethod === "string"
          ? args.paymentMethod
          : "SQUAD_SPLIT_UPI";

      const newOrder: SandboxPlacedOrder = {
        orderId,
        poolWindowId:
          typeof args.poolWindowId === "string" ? args.poolWindowId : undefined,
        restaurantId: store.cart.restaurantId,
        restaurantName: store.cart.restaurantName,
        addressId,
        addressLabel: store.cart.addressLabel,
        items: [...store.cart.items],
        itemTotalINR: totals.itemTotalINR,
        deliveryFeeSoloINR: totals.soloDeliveryFeeINR,
        deliveryFeeBatchedINR: totals.batchedDeliveryFeeINR,
        couponCode: store.cart.couponCode,
        couponDiscountINR: totals.couponDiscountINR,
        finalPayableINR: totals.finalPayableINR,
        paymentMethod,
        deliveryInstructions:
          typeof args.deliveryInstructions === "string"
            ? args.deliveryInstructions
            : "Drop labeled Squad Crate at Hostel Security Gate",
        status: "CONFIRMED",
        etaMinutes: 22,
        riderName: "Vikram S. (Swiggy Campus Batch Partner)",
        crateTag: `CRATE-${addressId.slice(0, 6).toUpperCase()}`,
        createdAtIso: new Date().toISOString(),
      };

      store.orders[orderId] = newOrder;

      return {
        summary: `Placed batched order ${orderId} (₹${newOrder.finalPayableINR}, saved ₹${
          totals.deliveryFeeSavedINR + totals.couponDiscountINR
        }).`,
        data: {
          order: newOrder,
          totalSquadSavingsINR:
            totals.deliveryFeeSavedINR + totals.couponDiscountINR,
        },
      };
    }

    case "track_food_order": {
      const orderId =
        typeof args.orderId === "string" ? args.orderId : "SWG-POOL-9042";
      const order =
        store.orders[orderId] ?? Object.values(store.orders)[0];

      return {
        summary: `Order ${order.orderId} is ${order.status} (ETA ${order.etaMinutes} mins).`,
        data: {
          orderId: order.orderId,
          status: order.status,
          etaMinutes: order.etaMinutes,
          riderName: order.riderName,
          crateTag: order.crateTag,
          addressLabel: order.addressLabel,
          restaurantName: order.restaurantName,
          finalPayableINR: order.finalPayableINR,
          timeline: [
            { step: "Batch Locked & Sent to Kitchen", completed: true },
            { step: "Squad Crate Packed & Labeled", completed: true },
            {
              step: "Rider En Route to Hostel Gate",
              completed:
                order.status === "OUT_FOR_GATE_DROP" ||
                order.status === "DELIVERED",
            },
            {
              step: "One-Handoff Drop Complete",
              completed: order.status === "DELIVERED",
            },
          ],
        },
      };
    }

    default:
      return null;
  }
}
