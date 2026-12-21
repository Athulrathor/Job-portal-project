import { z } from "zod";
import { CompanyType } from "../../generated/prisma/enums.js";

export const createCompanySchema = z.object({
  name: z.string().trim().min(2).max(150),
  companyType: z.enum(CompanyType),
  contactPerson: z.string().trim().min(2).max(100).optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().trim().min(10).max(15).optional(),
  address: z.string().trim().min(5).max(500),
  // refercode: z.string().trim().min(4).max(30).optional(),
});

export const updateCompanySchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    companyType: z.nativeEnum(CompanyType).optional(),
    contactPerson: z.string().trim().min(2).max(100).optional(),
    contactEmail: z.string().email().optional(),
    contactPhone: z.string().trim().min(10).max(15).optional(),
    address: z.string().trim().min(5).max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const updateCompanyVerificationSchema = z.object({
  status: z.enum(["VERIFIED", "REJECTED"]),
});

export const joinCompanySchema = z.object({
  refercode: z.string().trim().min(4).max(30),
});
