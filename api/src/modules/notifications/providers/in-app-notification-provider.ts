import { notificationRepository } from "../notification-repository.js";
import {
  NotificationPayload,
  NotificationProvider,
} from "./notification-provider.js";

export const inAppNotificationProvider: NotificationProvider = {
  send: async (notification: NotificationPayload) => {
    await notificationRepository.createNotification(notification);
  },
};