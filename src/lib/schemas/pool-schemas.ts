import { z } from "zod";

export const createPoolSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Pool title must be at least 3 characters")
    .max(60, "Pool title must be 60 characters or fewer"),
  subtitle: z
    .string()
    .trim()
    .max(120, "Subtitle must be 120 characters or fewer")
    .optional(),
  vibeTag: z
    .enum([
      "Late-Night Study",
      "Post-Lab Snack",
      "Mess-Skip Dinner",
      "Weekend Craving",
    ])
    .optional()
    .default("Late-Night Study"),
  campusId: z.string().min(1, "Campus is required"),
  gateId: z.string().min(1, "Hostel gate is required"),
  restaurantId: z.string().min(1, "Restaurant selection is required"),
  durationMinutes: z
    .number()
    .int()
    .min(5, "Minimum drop window is 5 minutes")
    .max(45, "Maximum drop window is 45 minutes"),
  targetParticipants: z
    .number()
    .int()
    .min(2, "At least 2 squad members required")
    .max(20, "Maximum 20 students per drop")
    .optional()
    .default(6),
  captainId: z.string().optional(),
  captainName: z.string().optional(),
  captainHostelBlock: z.string().optional(),
});

export const mutatePoolItemSchema = z.object({
  action: z.literal("upsert_item"),
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  hostelBlock: z.string().min(1),
  roomNumber: z.string().optional(),
  menuItemId: z.string().min(1),
  quantityDelta: z.number().int().min(-10).max(10),
});

export const simulateJoinSchema = z.object({
  action: z.literal("simulate_join"),
});

export const applyPoolCouponSchema = z.object({
  action: z.literal("apply_coupon"),
  couponCode: z.string().min(2),
  discountINR: z.number().nonnegative(),
});

export const toggleUpiStatusSchema = z.object({
  action: z.literal("toggle_upi"),
  studentId: z.string().min(1),
});

export const toggleCollectedSchema = z.object({
  action: z.literal("toggle_collected"),
  studentId: z.string().min(1),
});

export const checkoutPoolSchema = z.object({
  action: z.literal("checkout"),
  orderId: z.string().min(1),
  paymentMethod: z.string().min(1),
  riderName: z.string().optional(),
  etaMinutes: z.number().int().positive().optional(),
});

export const poolPatchActionSchema = z.discriminatedUnion("action", [
  mutatePoolItemSchema,
  simulateJoinSchema,
  applyPoolCouponSchema,
  toggleUpiStatusSchema,
  toggleCollectedSchema,
  checkoutPoolSchema,
]);

export type CreatePoolInput = z.infer<typeof createPoolSchema>;
export type PoolPatchActionInput = z.infer<typeof poolPatchActionSchema>;
