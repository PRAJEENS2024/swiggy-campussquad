import { z } from "zod";
import { HOSTEL_BLOCKS } from "@/types/campus";

const ACADEMIC_EMAIL_REGEX =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(edu|ac\.in|edu\.in)$/i;

export const hostelTypeSchema = z.enum(["boys", "girls"]);
export const hostelBlockSchema = z.enum(HOSTEL_BLOCKS);

export const studentVerificationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name (at least 2 characters)")
    .max(60, "Name must be 60 characters or fewer"),
  collegeEmail: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .regex(
      ACADEMIC_EMAIL_REGEX,
      "Use a verified Sri Eshwar College of Engineering email (@sece.ac.in)"
    ),
  rollNumber: z
    .string()
    .trim()
    .min(4, "Enter a valid college roll / registration number")
    .max(24, "Roll number is too long"),
  campusId: z.string().min(1, "Campus is required"),
  hostelType: hostelTypeSchema.default("boys"),
  blockCode: hostelBlockSchema.default("A"),
  gateId: z.string().min(1, "Select Boys Hostel or Girls Hostel"),
  hostelBlock: z
    .string()
    .trim()
    .min(2, "Select your hostel block (A–F)")
    .max(40, "Hostel block name is too long"),
});

export const createPoolWindowSchema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Give your pool drop a clear title (min 4 chars)")
    .max(50, "Title must be 50 characters or fewer"),
  campusId: z.string().min(1, "Campus is required"),
  gateId: z.string().min(1, "Hostel selection is required"),
  restaurantId: z.string().min(1, "Select a restaurant for this drop"),
  durationMinutes: z
    .number()
    .int()
    .min(10, "Drop window must be at least 10 minutes")
    .max(45, "Drop window cannot exceed 45 minutes"),
  minBatchValueINR: z
    .number()
    .min(299, "Minimum batch threshold is ₹299")
    .max(5000, "Maximum batch threshold is ₹5,000"),
  targetParticipants: z
    .number()
    .int()
    .min(2, "At least 2 squad members required")
    .max(20, "Max 20 squad members per crate"),
});

export const joinPoolItemSchema = z.object({
  poolId: z.string().min(1),
  menuItemId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
  note: z.string().max(80).optional(),
});

export type StudentVerificationInput = z.infer<typeof studentVerificationSchema>;
export type CreatePoolWindowInput = z.infer<typeof createPoolWindowSchema>;
export type JoinPoolItemInput = z.infer<typeof joinPoolItemSchema>;
