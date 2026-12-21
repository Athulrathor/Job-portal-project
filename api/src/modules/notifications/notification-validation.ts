import { z } from "zod";
import { NotificationType } from "../../generated/prisma/enums.js";

export const getNotificationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  isRead: z.enum(["true", "false"]).transform(
    (value) => value === "true",
  ).optional(),
  type: z.enum(NotificationType).optional(),
});

export type GetNotificationsQuery = z.infer<
  typeof getNotificationsQuerySchema
>;