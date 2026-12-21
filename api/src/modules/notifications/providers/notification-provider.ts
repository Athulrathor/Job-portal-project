import { type Prisma } from "../../../generated/prisma/client.js";
import { NotificationType } from "../../../generated/prisma/enums.js";

export interface NotificationPayload {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  data: Prisma.InputJsonValue;
}

export interface NotificationProvider {
  send(notification: NotificationPayload): Promise<void>;
}