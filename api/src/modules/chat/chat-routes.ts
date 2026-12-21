import { RequestHandler, Router } from "express";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { conversationController } from "./chat-controller.js";

const chatRouter = Router();

chatRouter.use(authenticate);

chatRouter.get(
  "/",
  conversationController.getMyConversations as unknown as RequestHandler,
);

chatRouter.get(
  "/:conversationId/messages",
  conversationController.getMessages as unknown as RequestHandler,
);

chatRouter.post(
  "/:conversationId/messages",
  conversationController.sendMessage as unknown as RequestHandler,
);

chatRouter.patch(
  "/:conversationId/read",
  conversationController.markAsRead as unknown as RequestHandler,
);

chatRouter.get(
  "/:conversationId/unread-count",
  conversationController.getUnreadCount as unknown as RequestHandler,
);

chatRouter.patch(
  "/:conversationId/messages/:messageId",
  conversationController.editMessage as unknown as RequestHandler,
);

chatRouter.delete(
  "/:conversationId/messages/:messageId",
  conversationController.deleteMessage as unknown as RequestHandler,
);


export default chatRouter;