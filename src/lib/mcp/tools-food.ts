import { z } from "zod";
import type { McpToolDefinition } from "@/types/mcp";

export const FOOD_TOOL_SCHEMAS = {
  get_addresses: z.object({
    campusId: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
  }),
  search_restaurants: z.object({
    query: z.string().optional(),
    addressId: z.string().optional(),
    campusId: z.string().optional(),
    lat: z.number().optional(),
    lng: z.number().optional(),
    openOnly: z.boolean().optional().default(true),
    vegOnly: z.boolean().optional(),
  }),
  search_menu: z.object({
    query: z.string().min(1),
    restaurantId: z.string().optional(),
    vegFilter: z.union([z.literal(0), z.literal(1)]).optional(),
    collection: z.enum(["STORE_99", "BOLT", "STUDENT_DEALS"]).optional(),
  }),
  get_restaurant_menu: z.object({
    restaurantId: z.string().min(1),
    vegOnly: z.boolean().optional(),
  }),
  update_food_cart: z.object({
    restaurantId: z.string().min(1),
    addressId: z.string().optional(),
    items: z
      .array(
        z.object({
          menuItemId: z.string().min(1),
          quantity: z.number().int().min(0).max(25),
          studentName: z.string().optional(),
          hostelBlock: z.string().optional(),
        })
      )
      .min(1),
    mode: z.enum(["merge", "replace"]).optional().default("merge"),
  }),
  get_food_cart: z.object({
    cartId: z.string().optional(),
  }),
  flush_food_cart: z.object({
    cartId: z.string().optional(),
    confirm: z.boolean().optional().default(true),
  }),
  fetch_food_coupons: z.object({
    cartId: z.string().optional(),
    restaurantId: z.string().optional(),
    cartTotalINR: z.number().nonnegative().optional(),
    studentVerified: z.boolean().optional().default(true),
  }),
  apply_food_coupon: z.object({
    couponCode: z.string().min(2),
    cartId: z.string().optional(),
  }),
  get_payment_options: z.object({
    cartTotalINR: z.number().nonnegative().optional(),
    splitMode: z.enum(["single_upi", "squad_upi_split"]).optional(),
  }),
  place_food_order: z.object({
    addressId: z.string().min(1),
    paymentMethod: z
      .enum(["UPI_COLLECT", "SWIGGY_MONEY", "SQUAD_SPLIT_UPI", "COD"])
      .optional()
      .default("SQUAD_SPLIT_UPI"),
    deliveryInstructions: z.string().max(180).optional(),
    poolWindowId: z.string().optional(),
  }),
  track_food_order: z.object({
    orderId: z.string().min(1),
  }),
} as const;

export type FoodToolName = keyof typeof FOOD_TOOL_SCHEMAS;

export const FOOD_MCP_TOOLS: McpToolDefinition[] = [
  {
    server: "food",
    name: "get_addresses",
    title: "Get Verified Delivery Addresses",
    description:
      "Fetches saved delivery addresses and verified campus hostel gate drop points.",
    stage: "discover",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      campusId: "string (optional) — campus ID (sece-coimbatore)",
      lat: "number (optional) — latitude",
      lng: "number (optional) — longitude",
    },
    samplePresets: [
      {
        label: "SECE Hostel Drop Points",
        description: "Resolve verified Boys & Girls Hostel (Blocks A–F) drop points",
        arguments: { campusId: "sece-coimbatore" },
      },
      {
        label: "All Campus Drop Coordinates",
        description: "Fetch Sri Eshwar College of Engineering drop coordinates",
        arguments: { campusId: "sece-coimbatore" },
      },
    ],
  },
  {
    server: "food",
    name: "search_restaurants",
    title: "Search Campus Restaurants",
    description:
      "Searches OPEN Swiggy Food partner restaurants near the selected campus gate.",
    stage: "discover",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      query: "string (optional) — cuisine or restaurant query",
      campusId: "string (optional) — campus identifier",
      openOnly: "boolean (default true) — filter OPEN kitchens",
      vegOnly: "boolean (optional) — pure veg filter",
    },
    samplePresets: [
      {
        label: "Late-Night Biryani Search",
        description: "Find OPEN biryani & kebab kitchens near SECE Coimbatore",
        arguments: { query: "biryani", campusId: "sece-coimbatore", openOnly: true },
      },
      {
        label: "Veg Hostel Cravings",
        description: "Filter veg-friendly campus spots",
        arguments: { campusId: "sece-coimbatore", openOnly: true, vegOnly: true },
      },
    ],
  },
  {
    server: "food",
    name: "search_menu",
    title: "Search Menu Items & Collections",
    description:
      "Searches dishes across nearby kitchens supporting vegFilter=1 and STORE_99/BOLT collections.",
    stage: "discover",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      query: "string (required) — dish keyword (e.g., maggi, momos, biryani)",
      restaurantId: "string (optional)",
      vegFilter: "0 | 1 (optional) — 1 for strictly vegetarian",
      collection: "'STORE_99' | 'BOLT' | 'STUDENT_DEALS' (optional)",
    },
    samplePresets: [
      {
        label: "Midnight Veg Maggi (BOLT)",
        description: "Fast 15-min delivery vegetarian Maggi search",
        arguments: { query: "maggi", vegFilter: 1, collection: "BOLT" },
      },
      {
        label: "Momos Student Deals",
        description: "Search momo combos eligible for batching",
        arguments: { query: "momo", collection: "STUDENT_DEALS" },
      },
    ],
  },
  {
    server: "food",
    name: "get_restaurant_menu",
    title: "Get Restaurant Menu",
    description:
      "Retrieves categorized dishes, prices, prep times, and dietary tags for a restaurant.",
    stage: "discover",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      restaurantId: "string (required) — restaurant ID",
      vegOnly: "boolean (optional)",
    },
    samplePresets: [
      {
        label: "Behrouz Biryani Menu",
        description: "Load student biryani bowls & kebab platters",
        arguments: { restaurantId: "rest-behrouz-royal" },
      },
      {
        label: "Chaayos & Midnight Maggi Menu",
        description: "Load chai, Maggi, and Jain toasties",
        arguments: { restaurantId: "rest-chai-maggi-hub" },
      },
    ],
  },
  {
    server: "food",
    name: "update_food_cart",
    title: "Update Batched Food Cart",
    description:
      "Adds or updates items in the stateful Swiggy Food cart anchored to a hostel gate.",
    stage: "cart",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      restaurantId: "string (required)",
      addressId: "string (optional) — hostel gate address ID",
      items: "Array<{ menuItemId, quantity, studentName?, hostelBlock? }>",
      mode: "'merge' | 'replace' (default 'merge')",
    },
    samplePresets: [
      {
        label: "Batch 4 Biryani Bowls",
        description: "Simulate 4 hostel students adding bowls into one pool cart",
        arguments: {
          restaurantId: "rest-behrouz-royal",
          addressId: "sece-boys-hostel",
          mode: "replace",
          items: [
            { menuItemId: "m-beh-1", quantity: 2, studentName: "Arjun S.", hostelBlock: "Boys Hostel · Block A" },
            { menuItemId: "m-beh-2", quantity: 2, studentName: "Riya K.", hostelBlock: "Girls Hostel · Block C" },
          ],
        },
      },
    ],
  },
  {
    server: "food",
    name: "get_food_cart",
    title: "Inspect Current Food Cart",
    description:
      "Reads current batched cart items, subtotal, delivery fee waiver, and applied coupons.",
    stage: "cart",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      cartId: "string (optional)",
    },
    samplePresets: [
      {
        label: "Read Active Cart",
        description: "Inspect the current stateful Swiggy Food cart",
        arguments: {},
      },
    ],
  },
  {
    server: "food",
    name: "flush_food_cart",
    title: "Flush Food Cart",
    description:
      "Clears the active Swiggy Food cart before starting a fresh hostel drop.",
    stage: "cart",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      cartId: "string (optional)",
      confirm: "boolean (default true)",
    },
    samplePresets: [
      {
        label: "Reset Sandbox Cart",
        description: "Flush all items and coupons from the active cart",
        arguments: { confirm: true },
      },
    ],
  },
  {
    server: "food",
    name: "fetch_food_coupons",
    title: "Fetch Eligible Food Coupons",
    description:
      "Fetches Swiggy Student Rewards and high-AOV pool coupons based on cart value.",
    stage: "cart",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      restaurantId: "string (optional)",
      cartTotalINR: "number (optional)",
      studentVerified: "boolean (default true)",
    },
    samplePresets: [
      {
        label: "Fetch High-AOV Pool Coupons",
        description: "Check bulk batch coupons for ₹950+ hostel squad cart",
        arguments: {
          restaurantId: "rest-behrouz-royal",
          cartTotalINR: 1076,
          studentVerified: true,
        },
      },
    ],
  },
  {
    server: "food",
    name: "apply_food_coupon",
    title: "Apply Food Coupon",
    description:
      "Applies a coupon code to the active cart and computes offers.coupon_discount.",
    stage: "cart",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      couponCode: "string (required) — e.g., POOLPARTY150, SWIGGYSTUDENT, CAMPUSFLAT120",
      cartId: "string (optional)",
    },
    samplePresets: [
      {
        label: "Apply POOLPARTY150",
        description: "Apply ₹150 bulk hostel pool coupon to active cart",
        arguments: { couponCode: "POOLPARTY150" },
      },
      {
        label: "Apply SWIGGYSTUDENT",
        description: "Apply verified student discount coupon",
        arguments: { couponCode: "SWIGGYSTUDENT" },
      },
    ],
  },
  {
    server: "food",
    name: "get_payment_options",
    title: "Get Payment & UPI Split Options",
    description:
      "Returns supported Swiggy UPI, Swiggy Money, and Squad Split UPI payment rails.",
    stage: "payment",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      cartTotalINR: "number (optional)",
      splitMode: "'single_upi' | 'squad_upi_split' (optional)",
    },
    samplePresets: [
      {
        label: "Squad Split UPI Rails",
        description: "Fetch instant UPI split options for batched cart",
        arguments: { splitMode: "squad_upi_split" },
      },
    ],
  },
  {
    server: "food",
    name: "place_food_order",
    title: "Place Batched Food Order",
    description:
      "Submits the batched hostel pool cart as a single consolidated Swiggy Food order.",
    stage: "payment",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      addressId: "string (required) — verified hostel gate ID",
      paymentMethod: "'UPI_COLLECT' | 'SWIGGY_MONEY' | 'SQUAD_SPLIT_UPI' | 'COD'",
      deliveryInstructions: "string (optional)",
      poolWindowId: "string (optional)",
    },
    samplePresets: [
      {
        label: "Dispatch Hostel Gate Crate",
        description: "Place consolidated batch order to Boys Hostel · Block A",
        arguments: {
          addressId: "sece-boys-hostel",
          paymentMethod: "SQUAD_SPLIT_UPI",
          deliveryInstructions: "Drop labeled Squad Crate at Boys Hostel · Block A",
        },
      },
    ],
  },
  {
    server: "food",
    name: "track_food_order",
    title: "Track Live Batched Order",
    description:
      "Tracks preparation, rider assignment, and hostel-gate ETA for a placed order.",
    stage: "track",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      orderId: "string (required) — Swiggy order ID",
    },
    samplePresets: [
      {
        label: "Track Latest Pool Order",
        description: "Inspect live kitchen & rider ETA telemetry",
        arguments: { orderId: "SWG-POOL-9042" },
      },
    ],
  },
];
