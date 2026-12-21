import { prisma } from "../../common/database/prisma-service.js";
import {
  CompanyRole,
  CompanyStatus,
  NotificationType,
  UserRole,
} from "../../generated/prisma/enums.js";
import { NotificationPayload } from "./providers/notification-provider.js";

export const notificationRepository = {
  createNotification: (notification: NotificationPayload) => {
    return prisma.notification.create({
      data: {
        userId: notification.userId,
        type: notification.type,
        title: notification.title,
        message: notification.message,
        // entityType: notification.entityType,
        // entityId: notification.entityId,
        data: notification.data,
      },
    });
  },

  findNotificationsByUserId: (
    userId: string,
    page: number,
    limit: number,
    isRead?: boolean,
    type?: NotificationType,
  ) => {
    return prisma.notification.findMany({
      where: {
        userId,
        ...(isRead !== undefined && { isRead }),
        ...(type && { type }),
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });
  },

  findNotificationById: (notificationId: string, userId: string) => {
    return prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });
  },

  findActiveRootHrUserIds: (companyId: string) => {
    return prisma.companyMember.findMany({
      where: {
        companyId,
        role: CompanyRole.ROOT_HR,
        status: CompanyStatus.ACTIVE,
      },
      select: {
        userId: true,
      },
    });
  },

  countNotificationsByUserId: (
    userId: string,
    isRead?: boolean,
    type?: NotificationType,
  ) => {
    return prisma.notification.count({
      where: {
        userId,
        ...(isRead !== undefined && { isRead }),
        ...(type && { type }),
      },
    });
  },

  findActiveHrMemberUserIds: (companyId: string) => {
    return prisma.companyMember.findMany({
      where: {
        companyId,
        status: CompanyStatus.ACTIVE,
      },
      select: {
        userId: true,
      },
    });
  },

  findAdminUserIds: () => {
    return prisma.user.findMany({
      where: {
        role: UserRole.ADMIN,
      },
      select: {
        id: true,
      },
    });
  },

  markNotificationAsRead: (notificationId: string, userId: string) => {
    return prisma.notification.updateMany({
      where: {
        id: notificationId,
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  },

  markAllNotificationsAsRead: (userId: string) => {
    return prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  },

  deleteNotification: (notificationId: string, userId: string) => {
    return prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId,
      },
    });
  },

  deleteReadNotifications: (userId: string) => {
    return prisma.notification.deleteMany({
      where: {
        userId,
        isRead: true,
      },
    });
  },
};
