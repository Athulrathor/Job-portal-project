import * as z  from "zod";
import { ApplicationStatus } from "../../generated/prisma/enums.js";

export const applyJobSchema = z.object({
  jobId: z.uuid(),
  resumeId: z.uuid().optional(),
  coverLetter: z.string().trim().max(5000).optional(),
});

export type ApplyJobInput = z.infer<typeof applyJobSchema>;

export const getMyApplicationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const getJobApplicantsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.nativeEnum(ApplicationStatus).optional(),
});

export const updateApplicationStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus),
});

export type UpdateApplicationStatusInput = z.infer<
  typeof updateApplicationStatusSchema
>;