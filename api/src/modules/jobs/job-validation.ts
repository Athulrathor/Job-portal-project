import { z } from "zod";
import {
  EducationLevel,
  EmploymentType,
  WorkplaceType,
} from "../../generated/prisma/enums.js";

export const createJobSchema = z
  .object({
    title: z.string().trim().min(3).max(150),
    description: z.string().trim().min(50).max(10000),
    employmentType: z.enum(EmploymentType),
    workplaceType: z.enum(WorkplaceType),
    location: z.string().trim().min(2).max(150).optional(),
    minSalary: z.number().positive().optional(),
    maxSalary: z.number().positive().optional(),
    currency: z.string().length(3).default("INR"),
    experienceMin: z.number().int().min(0).optional(),
    experienceMax: z.number().int().min(0).optional(),
    openings: z.number().int().min(1).default(1),
    skills: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
    educationLevel: z.enum(EducationLevel).optional(),
    fieldOfStudy: z.string().trim().max(100).optional(),
    passingYear: z.number().int().min(1950).max(2100).optional(),

    city: z.string().trim().min(2).max(100).optional(),
    district: z.string().trim().min(2).max(100).optional(),
    state: z.string().trim().min(2).max(100).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  })
  .refine(
    (data) =>
      data.minSalary === undefined ||
      data.maxSalary === undefined ||
      data.minSalary <= data.maxSalary,
    {
      message: "Minimum salary cannot exceed maximum salary",
      path: ["maxSalary"],
    },
  )
  .refine(
    (data) =>
      data.experienceMin === undefined ||
      data.experienceMax === undefined ||
      data.experienceMin <= data.experienceMax,
    {
      message: "Minimum experience cannot exceed maximum experience",
      path: ["experienceMax"],
    },
  );

export type CreateJobInput = z.infer<typeof createJobSchema>;

export const updateJobSchema = z
  .object({
    title: z.string().trim().min(3).max(150).optional(),
    description: z.string().trim().min(50).max(10000).optional(),
    employmentType: z.nativeEnum(EmploymentType).optional(),
    workplaceType: z.nativeEnum(WorkplaceType).optional(),
    location: z.string().trim().min(2).max(150).nullable().optional(),
    minSalary: z.number().positive().nullable().optional(),
    maxSalary: z.number().positive().nullable().optional(),
    currency: z.string().length(3).optional(),
    experienceMin: z.number().int().min(0).nullable().optional(),
    experienceMax: z.number().int().min(0).nullable().optional(),
    openings: z.number().int().min(1).optional(),
    skills: z.array(z.string().trim().min(1).max(50)).max(30).optional(),

    educationLevel: z.enum(EducationLevel).nullable().optional(),
    fieldOfStudy: z.string().trim().max(100).nullable().optional(),
    passingYear: z.number().int().min(1950).max(2100).nullable().optional(),

    city: z.string().trim().min(2).max(100).nullable().optional(),
    district: z.string().trim().min(2).max(100).nullable().optional(),
    state: z.string().trim().min(2).max(100).nullable().optional(),

    latitude: z.number().min(-90).max(90).nullable().optional(),
    longitude: z.number().min(-180).max(180).nullable().optional(),
  })
  .refine(
    (data) =>
      data.minSalary === undefined ||
      data.maxSalary === undefined ||
      data.minSalary === null ||
      data.maxSalary === null ||
      data.minSalary <= data.maxSalary,
    {
      message: "Minimum salary cannot exceed maximum salary",
      path: ["maxSalary"],
    },
  )
  .refine(
    (data) =>
      data.experienceMin === undefined ||
      data.experienceMax === undefined ||
      data.experienceMin === null ||
      data.experienceMax === null ||
      data.experienceMin <= data.experienceMax,
    {
      message: "Minimum experience cannot exceed maximum experience",
      path: ["experienceMax"],
    },
  );

export type UpdateJobInput = z.infer<typeof updateJobSchema>;

export const getPublishedJobsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().min(1).optional(),
  employmentType: z.nativeEnum(EmploymentType).optional(),
  workplaceType: z.nativeEnum(WorkplaceType).optional(),
  location: z.string().trim().min(2).optional(),

  company: z.string().trim().min(1).optional(),
  skills: z.string().trim().min(1).optional(),

  minSalary: z.coerce.number().min(0).optional(),
  maxSalary: z.coerce.number().min(0).optional(),

  experienceMin: z.coerce.number().int().min(0).optional(),
  experienceMax: z.coerce.number().int().min(0).optional(),

  educationLevel: z.nativeEnum(EducationLevel).optional(),
  fieldOfStudy: z.string().trim().min(1).optional(),

  city: z.string().trim().min(1).optional(),
  district: z.string().trim().min(1).optional(),
  state: z.string().trim().min(1).optional(),

  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(200).optional(),
}).refine(
  (data) =>
    data.minSalary === undefined ||
    data.maxSalary === undefined ||
    data.minSalary <= data.maxSalary,
  {
    message: "Minimum salary cannot exceed maximum salary",
    path: ["maxSalary"],
  },
)
.refine(
  (data) =>
    data.experienceMin === undefined ||
    data.experienceMax === undefined ||
    data.experienceMin <= data.experienceMax,
  {
    message: "Minimum experience cannot exceed maximum experience",
    path: ["experienceMax"],
  },
)
.refine(
  (data) =>
    (data.latitude === undefined && data.longitude === undefined) ||
    (data.latitude !== undefined && data.longitude !== undefined),
  {
    message: "Latitude and longitude must be provided together",
    path: ["latitude"],
  },
)
.refine(
  (data) =>
    data.radiusKm === undefined ||
    (data.latitude !== undefined && data.longitude !== undefined),
  {
    message: "Coordinates are required for nearby search",
    path: ["radiusKm"],
  },
);

export type GetPublishedJobsQuery = z.infer<
  typeof getPublishedJobsQuerySchema
>;
