import { z } from "zod";
import type { McpToolDefinition } from "@/types/mcp";

export const DINEOUT_TOOL_SCHEMAS = {
  search_restaurants_dineout: z.object({
    campusId: z.string().optional(),
    partySize: z.number().int().min(1).max(30).optional().default(6),
    budgetPerHeadINR: z.number().positive().optional(),
    vegPreference: z.enum(["all", "veg-heavy", "mixed"]).optional().default("mixed"),
    vibe: z.string().optional(),
    query: z.string().optional(),
  }),
  get_restaurant_details: z.object({
    restaurantId: z.string().min(1),
  }),
  get_available_slots: z.object({
    restaurantId: z.string().min(1),
    partySize: z.number().int().min(1).max(30).optional().default(6),
    date: z.string().optional(),
  }),
  book_table: z.object({
    restaurantId: z.string().min(1),
    slotId: z.string().min(1),
    partySize: z.number().int().min(1).max(30),
    guestName: z.string().min(2),
    guestPhone: z.string().optional(),
    specialRequest: z.string().max(180).optional(),
  }),
  get_booking_status: z.object({
    bookingId: z.string().min(1),
  }),
} as const;

export type DineoutToolName = keyof typeof DINEOUT_TOOL_SCHEMAS;

export const DINEOUT_MCP_TOOLS: McpToolDefinition[] = [
  {
    server: "dineout",
    name: "search_restaurants_dineout",
    title: "Search Dineout Group Venues",
    description:
      "Finds Swiggy Dineout partner restaurants near campus supporting squad seating and instant bill discounts.",
    stage: "discover",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      campusId: "string (optional) — campus ID",
      partySize: "number (1–30, default 6) — squad headcount",
      budgetPerHeadINR: "number (optional) — max budget per student",
      vegPreference: "'all' | 'veg-heavy' | 'mixed' (default 'mixed')",
      vibe: "string (optional) — e.g., post-exam-treat, birthday-bash",
      query: "string (optional)",
    },
    samplePresets: [
      {
        label: "Squad of 8 Post-Exam Outing",
        description: "Find group venues under ₹450/head for mixed veg/non-veg squad",
        arguments: {
          campusId: "sece-coimbatore",
          partySize: 8,
          budgetPerHeadINR: 450,
          vegPreference: "mixed",
          vibe: "post-exam-treat",
        },
      },
    ],
  },
  {
    server: "dineout",
    name: "get_restaurant_details",
    title: "Get Dineout Venue Details",
    description:
      "Fetches seating capacity, veg/non-veg dish mix, Student Rewards stacking, and Dineout offers.",
    stage: "discover",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      restaurantId: "string (required) — Dineout venue ID",
    },
    samplePresets: [
      {
        label: "Campus Courtyard Bistro Details",
        description: "Inspect 24-seat capacity and 35% off Dineout terms",
        arguments: { restaurantId: "rest-social-table" },
      },
    ],
  },
  {
    server: "dineout",
    name: "get_available_slots",
    title: "Get Live Dineout Table Slots",
    description:
      "Returns real-time evening/weekend reservation slots and instant Dineout % off deals.",
    stage: "reserve",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      restaurantId: "string (required)",
      partySize: "number (1–30, default 6)",
      date: "string (optional) — YYYY-MM-DD",
    },
    samplePresets: [
      {
        label: "Squad Dineout Slots for 8",
        description: "Check tonight's 7:30 PM – 9:30 PM group table slots",
        arguments: {
          restaurantId: "rest-social-table",
          partySize: 8,
          date: "2026-12-16",
        },
      },
    ],
  },
  {
    server: "dineout",
    name: "book_table",
    title: "Book Dineout Squad Table",
    description:
      "Confirms a Swiggy Dineout table reservation with pre-applied percentage discount.",
    stage: "reserve",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      restaurantId: "string (required)",
      slotId: "string (required)",
      partySize: "number (required)",
      guestName: "string (required)",
      specialRequest: "string (optional)",
    },
    samplePresets: [
      {
        label: "Confirm Table for 8",
        description: "Reserve 8-seater booth at Campus Courtyard Bistro",
        arguments: {
          restaurantId: "rest-social-table",
          slotId: "slot-2000",
          partySize: 8,
          guestName: "Arjun Sharma",
          specialRequest: "Mixed Veg & Non-Veg section, Student Rewards applied",
        },
      },
    ],
  },
  {
    server: "dineout",
    name: "get_booking_status",
    title: "Get Dineout Booking Status",
    description:
      "Retrieves confirmation code, table status, and applied Dineout offer for a booking ID.",
    stage: "track",
    requiresAuthInLive: true,
    inputSchemaSummary: {
      bookingId: "string (required)",
    },
    samplePresets: [
      {
        label: "Check Latest Booking",
        description: "Verify confirmed Swiggy Dineout squad booking",
        arguments: { bookingId: "DINE-SQD-4410" },
      },
    ],
  },
];
