import { RequestHandler, Router } from "express";
import { notificationController } from "./notification-controller.js";
import { authenticate } from "../../middlewares/auth-middleware.js";

const notificationRouter = Router();

notificationRouter.get(
  "/",
  authenticate,
  notificationController.getMyNotificationsController as unknown as RequestHandler,
);

notificationRouter.get(
  "/unread",
  authenticate,
  notificationController.getUnreadNotificationCountController as unknown as RequestHandler,
);

notificationRouter.get(
  "/:notificationId",
  authenticate,
  notificationController.getNotificationByIdController as unknown as RequestHandler,
);

notificationRouter.patch(
  "/:notificationId/read",
  authenticate,
  notificationController.markNotificationAsReadController as unknown as RequestHandler,
);

notificationRouter.patch(
  "/read-all",
  authenticate,
  notificationController.markAllNotificationsAsReadController as unknown as RequestHandler,
);

notificationRouter.delete(
  "/:notificationId",
  authenticate,
  notificationController.deleteNotificationController as unknown as RequestHandler,
);

notificationRouter.delete(
  "/read",
  authenticate,
  notificationController.deleteReadNotificationsController as unknown as RequestHandler,
);

export default notificationRouter;
