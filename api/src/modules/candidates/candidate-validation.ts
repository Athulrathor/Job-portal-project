import { z } from "zod";
import { IntitutionStatus, UserGender } from "../../generated/prisma/enums.js";

export const createCandidateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  dateOfBirth: z.coerce.date().optional(),
  gender: z.enum(UserGender).optional(),
  headline: z.string().trim().max(150).optional(),
  bio: z.string().trim().max(1000).optional(),
  location: z.string().trim().max(150).optional(),
  experienceYears: z.number().int().min(0).default(0),
  expectedSalary: z.number().int().positive().optional(),
});

export const updateCandidateProfileSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100).optional(),
    dateOfBirth: z.coerce.date().optional(),
    gender: z.enum(UserGender).optional(),
    headline: z.string().trim().max(150).optional(),
    bio: z.string().trim().max(1000).optional(),
    location: z.string().trim().max(150).optional(),
    experienceYears: z.number().int().min(0).optional(),
    expectedSalary: z.number().int().positive().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const createEducationSchema = z
  .object({
    institution: z.enum(IntitutionStatus),
    qualification: z.string().trim().min(2).max(100),
    specialization: z.string().trim().min(2).max(100),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    grade: z.string().trim().min(1).max(20),
  })
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    message: "End date cannot be before start date",
    path: ["endDate"],
  });

export const updateEducationSchema = z
  .object({
    institution: z.nativeEnum(IntitutionStatus).optional(),
    qualification: z.string().trim().min(2).max(100).optional(),
    specialization: z.string().trim().min(2).max(100).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    grade: z.string().trim().min(1).max(20).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  })
  .refine(
    (data) =>
      !data.startDate || !data.endDate || data.endDate >= data.startDate,
    {
      message: "End date cannot be before start date",
      path: ["endDate"],
    },
  );

export const addCandidateSkillsSchema = z.object({
  skillIds: z.array(z.string()).min(1).max(30),
});
