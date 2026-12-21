
import { z } from "zod";
import {
  AuditAction,
  ModerationAction,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  UserRole,
} from "../../generated/prisma/client.js";

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const getUsersQuerySchema = paginationSchema.extend({
  search: z.string().trim().optional(),
  role: z.enum(UserRole).optional(),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(UserRole),
});

export const getReportsQuerySchema = paginationSchema.extend({
  status: z.enum(ReportStatus).optional(),
  reason: z.enum(ReportReason).optional(),
  targetType: z.enum(ReportTargetType).optional(),
});

export const updateReportStatusSchema = z.object({
  status: z.enum(ReportStatus),
});

export const moderateContentSchema = z.object({
  action: z.enum(ModerationAction),
  reason: z.string().trim().min(1).max(1000),
});

export const getAuditLogsQuerySchema = paginationSchema.extend({
  action: z.enum(AuditAction).optional(),
  adminId: z.string().uuid().optional(),
});

export type PaginationInput = z.infer<typeof paginationSchema>;
export type GetUsersQuery = z.infer<typeof getUsersQuerySchema>;
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type GetReportsQuery = z.infer<typeof getReportsQuerySchema>;
export type UpdateReportStatusInput = z.infer<typeof updateReportStatusSchema>;
export type ModerateContentInput = z.infer<typeof moderateContentSchema>;
export type GetAuditLogsQuery = z.infer<typeof getAuditLogsQuerySchema>;

export const createSkillSchema = z.object({
  name: z.string().trim().min(2).max(50),
});

export type CreateSkillInput = z.infer<typeof createSkillSchema>;
