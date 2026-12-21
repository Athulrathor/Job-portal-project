import { z } from "zod";
import { ReelType } from "../../generated/prisma/client.js";

export const createReelSchema = z
  .object({
    type: z.enum(ReelType),

    title: z.string().trim().max(120).optional(),
    description: z.string().trim().optional(),
    caption: z.string().trim().max(2000).optional(),

    companyId: z.string().uuid().optional(),
    jobId: z.string().uuid().optional(),

    videoUrl: z.string().url(),
    thumbnailUrl: z.string().url().optional(),

    durationSeconds: z.number().int().min(1).max(180),
  })
  .refine(
    (data) => {
      const candidateTypes: ReelType[] = [
        ReelType.SKILL,
        ReelType.INTRODUCTION,
        ReelType.PROJECT,
        ReelType.CAREER_JOURNEY,
      ];

      const companyTypes: ReelType[] = [
        ReelType.JOB,
        ReelType.COMPANY,
        ReelType.CULTURE,
        ReelType.ACHIEVEMENT,
      ];

      if (candidateTypes.includes(data.type)) {
        return !data.companyId && !data.jobId;
      }

      if (companyTypes.includes(data.type)) {
        return (
          !!data.companyId &&
          (data.type === ReelType.JOB ? !!data.jobId : true)
        );
      }

      return false;
    },
    {
      message: "Invalid companyId or jobId for the selected reel type",
      path: ["companyId"],
    },
  );

export const updateReelSchema = z.object({
  title: z.string().trim().max(120).nullable().optional(),
  description: z.string().trim().nullable().optional(),
  caption: z.string().trim().max(2000).nullable().optional(),
  thumbnailUrl: z.string().url().nullable().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field is required",
});

export const getReelsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  type: z.enum(ReelType).optional(),
  userId: z.string(),
});

export const createReelCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
  parentId: z.string().uuid().optional(),
});

export const updateReelCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
});

export type CreateReelInput = z.infer<typeof createReelSchema>;
export type UpdateReelInput = z.infer<typeof updateReelSchema>;
export type GetReelsQuery = z.infer<typeof getReelsQuerySchema>;
export type CreateReelCommentInput = z.infer<typeof createReelCommentSchema>;
export type UpdateReelCommentInput = z.infer<typeof updateReelCommentSchema>;
