import { z } from "zod";

export const outingPromptSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(6, "Describe your squad outing (at least 6 characters)")
    .max(280, "Prompt must be 280 characters or fewer"),
});

export const createOutingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Outing title must be at least 3 characters")
    .max(70),
  campusId: z.string().min(1),
  gateId: z.string().min(1),
  occasion: z
    .enum([
      "Birthday Treat",
      "Club Dinner",
      "Wing Farewell",
      "Post-Exam Party",
      "Midnight Hangout",
    ])
    .optional()
    .default("Birthday Treat"),
  vibe: z
    .enum([
      "post-exam-treat",
      "birthday-bash",
      "budget-chill",
      "late-night-hangout",
      "club-farewell",
    ])
    .optional()
    .default("birthday-bash"),
  rawPrompt: z.string().min(1),
  partySize: z.number().int().min(2).max(24),
  budgetPerHeadINR: z.number().min(150).max(2500),
  vegCount: z.number().int().min(0).max(24),
  nonVegCount: z.number().int().min(0).max(24),
  timePreference: z.string().min(2).default("8:00 PM Tonight"),
  preferredDate: z.string().min(4).default("2026-12-17"),
  shortlistedVenueIds: z
    .array(z.string().min(1))
    .min(1, "Select at least 1 venue for your squad poll")
    .max(4, "Shortlist at most 4 venues for crisp squad voting"),
  creatorId: z.string().optional(),
  creatorName: z.string().optional(),
  creatorHostelBlock: z.string().optional(),
});

export const castSquadVoteSchema = z.object({
  action: z.literal("vote"),
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  hostelBlock: z.string().min(1),
  roomNumber: z.string().optional(),
  dietaryTag: z.enum(["veg", "non-veg"]).default("veg"),
  venueId: z.string().min(1),
  quip: z.string().max(100).optional(),
});

export const simulateVotesSchema = z.object({
  action: z.literal("simulate_votes"),
  count: z.number().int().min(1).max(8).optional().default(4),
});

export const confirmDineoutBookingSchema = z.object({
  action: z.literal("confirm_booking"),
  bookingId: z.string().min(1),
  confirmationCode: z.string().min(2),
  restaurantId: z.string().min(1),
  restaurantName: z.string().min(1),
  slotId: z.string().min(1),
  timeLabel: z.string().min(1),
  partySize: z.number().int().min(1).max(30),
  guestName: z.string().min(2),
  instantDiscountPercent: z.number().min(0).max(80),
  specialRequest: z.string().max(180).optional(),
});

export const flipToPoolSchema = z.object({
  action: z.literal("flip_to_pool"),
  flippedPoolId: z.string().min(1),
});

export const outingPatchActionSchema = z.discriminatedUnion("action", [
  castSquadVoteSchema,
  simulateVotesSchema,
  confirmDineoutBookingSchema,
  flipToPoolSchema,
]);

export type CreateOutingInput = z.infer<typeof createOutingSchema>;
export type OutingPatchActionInput = z.infer<typeof outingPatchActionSchema>;
