import { z } from "zod";
import { UserRole } from "../../generated/prisma/enums.js";
import { createCompanySchema } from "../companies/company-validation.js";

export const requestOtpSchema = z.object({
  mobileNumber: z
    .string()
    .trim()
    .regex(/^(?:\+91)?[6-9]\d{9}$/, "Enter a valid Indian mobile number"),
  requestedRole: z.enum([UserRole.CANDIDATE, UserRole.HR]),
});

export type requestOtpInput = z.infer<typeof requestOtpSchema>;

export const verifyOtpSchema = z.object({
  mobileNumber: z.string().min(1, "Mobile number is required"),
  otp: z.string().length(6, "OTP must be 6 digits").regex(/^\d+$/),
});

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

// export const hrOnboardingSchema = z.discriminatedUnion("action", [
//   z.object({
//     action: z.literal("JOIN"),
//     refercode: z.string().trim().min(4).max(30),
//   }),

//   z.object({
//     action: z.literal("CREATE"),
//     ...createCompanySchema.shape,
//   }),
// ]);
