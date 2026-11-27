import { z } from "zod";

/**
 * Bangladesh phone number regex:
 * Accepts formats:
 * - 013XXXXXXXX, 014XXXXXXXX, 015XXXXXXXX, 016XXXXXXXX, 017XXXXXXXX, 018XXXXXXXX, 019XXXXXXXX
 * - Optional +88 or 88 prefix: +88017XXXXXXXX, 88017XXXXXXXX
 * - Optional hyphens/spaces: 01712-345678, +88 01712 345678
 */
const BD_PHONE_REGEX = /^(?:\+?88\s?)?01[3-9]\d{2}[-\s]?\d{6}$/;

/**
 * Normalizes Bangladesh phone number to clean 11-digit format: 01XXXXXXXXX
 */
export function normalizeBdPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

export const StudentRegistrationSchema = z.object({
  fullName: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters")
    .regex(/^[a-zA-Z\s.'-]+$/, "Full name can only contain letters, spaces, hyphens, and periods"),
  email: z
    .string()
    .min(1, "Email address is required")
    .email("Please provide a valid email address")
    .toLowerCase()
    .trim(),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .refine((val) => BD_PHONE_REGEX.test(val.trim()), {
      message: "Please enter a valid Bangladesh phone number (e.g. 01712345678 or +8801712345678)",
    }),
});

export type StudentRegistrationInput = z.infer<typeof StudentRegistrationSchema>;

export const SpinRequestSchema = z.object({
  participantId: z.string().min(1, "Participant ID is required"),
});

export const AdminLoginSchema = z.object({
  email: z.string().email("Please enter a valid admin email address").toLowerCase().trim(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type AdminLoginInput = z.infer<typeof AdminLoginSchema>;
