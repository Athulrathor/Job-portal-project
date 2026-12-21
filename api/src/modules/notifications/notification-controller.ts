import { NextFunction, Request, Response } from "express";
import { notificationService } from "./notification-service.js";
import { getNotificationsQuerySchema } from "./notification-validation.js";

export const notificationController = {
  getMyNotificationsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const { page, limit, isRead, type } = getNotificationsQuerySchema.parse(
        req.query,
      );

      const result = await notificationService.getMyNotificationsService(
        userId,
        page,
        limit,
        isRead,
        type,
      );

      res.status(200).json({
        message: "Notifications fetched successfully",
        data: result.notifications,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  getUnreadNotificationCountController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const count =
        await notificationService.getUnreadNotificationCountService(userId);

      res.status(200).json({
        message: "Unread notification count fetched successfully",
        data: { count },
      });
    } catch (error) {
      next(error);
    }
  },

  getNotificationByIdController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const notificationId = Array.isArray(req.params.notificationId)
        ? req.params.notificationId[0]!
        : req.params.notificationId;

      const notification = await notificationService.getNotificationByIdService(
        notificationId,
        userId,
      );

      res.status(200).json({
        message: "Notification fetched successfully",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  },

  markNotificationAsReadController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const notificationId = Array.isArray(req.params.notificationId)
        ? req.params.notificationId[0]!
        : req.params.notificationId;

      const notification =
        await notificationService.markNotificationAsReadService(
          notificationId,
          userId,
        );

      res.status(200).json({
        message: "Notification marked as read",
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  },

  markAllNotificationsAsReadController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const result =
        await notificationService.markAllNotificationsAsReadService(userId);

      res.status(200).json({
        message: "All notifications marked as read",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  deleteNotificationController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const notificationId = Array.isArray(req.params.notificationId)
        ? req.params.notificationId[0]!
        : req.params.notificationId;

      await notificationService.deleteNotificationService(
        notificationId,
        userId,
      );

      res.status(200).json({
        message: "Notification deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },

  deleteReadNotificationsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const result =
        await notificationService.deleteReadNotificationsService(userId);

      res.status(200).json({
        message: "Read notifications deleted successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};
