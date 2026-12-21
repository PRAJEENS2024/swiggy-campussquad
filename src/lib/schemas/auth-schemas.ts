import { z } from "zod";
import { isCampusEmail } from "@/lib/security/password";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(160),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password is too long."),
});

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(128, "Password is too long.")
  .regex(/[A-Z]/, "Include at least one uppercase letter.")
  .regex(/[a-z]/, "Include at least one lowercase letter.")
  .regex(/[0-9]/, "Include at least one number.")
  .regex(/[^A-Za-z0-9]/, "Include at least one special character.");

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Enter a valid college email address.")
    .max(160)
    .refine(isCampusEmail, {
      message:
        "Use a verified college email (.edu, .ac.in, .edu.in) or @swiggy.com.",
    }),
  password: strongPasswordSchema,
  campusId: z.string().trim().min(2).max(60).default("sece-coimbatore"),
  hostelBlock: z
    .string()
    .trim()
    .min(2, "Enter your hostel block.")
    .max(60),
  roomNumber: z.string().trim().max(30).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
