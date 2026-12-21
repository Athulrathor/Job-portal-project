import { AppError } from "../../common/errors/app-error.js";
import { NotificationType } from "../../generated/prisma/enums.js";
import { notificationRepository } from "./notification-repository.js";
import { inAppNotificationProvider } from "./providers/in-app-notification-provider.js";
import { NotificationPayload } from "./providers/notification-provider.js";

export const notificationService = {
  sendNotificationService: async (data: NotificationPayload) => {
    await inAppNotificationProvider.send(data);
  },

  getMyNotificationsService: async (
    userId: string,
    page: number,
    limit: number,
    isRead?: boolean,
    type?: NotificationType,
  ) => {
    const [notifications, total] = await Promise.all([
      notificationRepository.findNotificationsByUserId(
        userId,
        page,
        limit,
        isRead,
        type,
      ),
      notificationRepository.countNotificationsByUserId(userId, isRead, type),
    ]);

    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  getUnreadNotificationCountService: async (userId: string) => {
    return notificationRepository.countNotificationsByUserId(userId, false);
  },

  getNotificationByIdService: async (
    notificationId: string,
    userId: string,
  ) => {
    const notification = await notificationRepository.findNotificationById(
      notificationId,
      userId,
    );

    if (!notification) {
      throw new AppError("Notification not found", 404);
    }

    return notification;
  },

  notifyActiveRootHrMembersService: async (
    companyId: string,
    notification: Omit<NotificationPayload, "userId">,
  ) => {
    const members =
      await notificationRepository.findActiveRootHrUserIds(companyId);

    await Promise.all(
      members.map((member) =>
        notificationService.sendNotificationService({
          ...notification,
          userId: member.userId,
        }),
      ),
    );
  },

  notifyCompanyHrMembersService: async (
    companyId: string,
    notification: Omit<NotificationPayload, "userId">,
  ) => {
    const members =
      await notificationRepository.findActiveHrMemberUserIds(companyId);

    await Promise.all(
      members.map((member) =>
        notificationService.sendNotificationService({
          ...notification,
          userId: member.userId,
        }),
      ),
    );
  },

  notifyAdminsService: async (
    notification: Omit<NotificationPayload, "userId">,
  ) => {
    const admins = await notificationRepository.findAdminUserIds();

    await Promise.all(
      admins.map((admin) =>
        notificationService.sendNotificationService({
          ...notification,
          userId: admin.id,
        }),
      ),
    );
  },

  markNotificationAsReadService: async (
    notificationId: string,
    userId: string,
  ) => {
    const notification = await notificationRepository.findNotificationById(
      notificationId,
      userId,
    );

    if (!notification) {
      throw new AppError("Notification not found", 404);
    }

    if (notification.isRead) {
      return notification;
    }

    await notificationRepository.markNotificationAsRead(notificationId, userId);

    return notificationRepository.findNotificationById(notificationId, userId);
  },

  markAllNotificationsAsReadService: async (userId: string) => {
    const result =
      await notificationRepository.markAllNotificationsAsRead(userId);

    return {
      updatedCount: result.count,
    };
  },

  deleteNotificationService: async (notificationId: string, userId: string) => {
    const notification = await notificationRepository.findNotificationById(
      notificationId,
      userId,
    );

    if (!notification) {
      throw new AppError("Notification not found", 404);
    }

    await notificationRepository.deleteNotification(notificationId, userId);
  },

  deleteReadNotificationsService: async (userId: string) => {
    const result = await notificationRepository.deleteReadNotifications(userId);

    return {
      deletedCount: result.count,
    };
  },
};
