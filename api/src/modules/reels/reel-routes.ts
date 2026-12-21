import { RequestHandler, Router } from "express";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { reelsController } from "./reel-controller.js";

const reelsRouter = Router();

reelsRouter.get("/", reelsController.getReels as unknown as RequestHandler);
reelsRouter.get(
  "/:reelId/comments",
  reelsController.getComments as unknown as RequestHandler,
);
reelsRouter.get(
  "/comments/:commentId/replies",
  reelsController.getReplies as unknown as RequestHandler,
);
reelsRouter.post(
  "/:reelId/view",
  reelsController.viewReel as unknown as RequestHandler,
);

// Authenticated reel routes
reelsRouter.post(
  "/",
  authenticate,
  reelsController.createReel as unknown as RequestHandler,
);

reelsRouter.patch(
  "/:reelId",
  authenticate,
  reelsController.updateReel as unknown as RequestHandler,
);

reelsRouter.patch(
  "/:reelId/publish",
  authenticate,
  reelsController.publishReel as unknown as RequestHandler,
);

reelsRouter.patch(
  "/:reelId/hide",
  reelsController.hideReel as unknown as RequestHandler,
);

reelsRouter.patch(
  "/:reelId/unhide",
  authenticate,
  reelsController.unhideReel as unknown as RequestHandler,
);

reelsRouter.delete(
  "/:reelId",
  authenticate,
  reelsController.deleteReel as unknown as RequestHandler,
);

// Reels Likes 
reelsRouter.post(
  "/:reelId/like",
  authenticate,
  reelsController.likeReel as unknown as RequestHandler,
);

reelsRouter.delete(
  "/:reelId/like",
  authenticate,
  reelsController.unlikeReel as unknown as RequestHandler,
);

// Comments
reelsRouter.post(
  "/:reelId/comments",
  authenticate,
  reelsController.createComment as unknown as RequestHandler,
);

// Comments Likes
reelsRouter.post(
  "/:commentId/like",
  authenticate,
  reelsController.likeComment as unknown as RequestHandler,
);

reelsRouter.delete(
  "/:commentId/like",
  authenticate,
  reelsController.unlikeComment as unknown as RequestHandler,
);

reelsRouter.patch(
  "/comments/:commentId",
  authenticate,
  reelsController.updateComment as unknown as RequestHandler,
);

reelsRouter.delete(
  "/comments/:commentId",
  authenticate,
  reelsController.deleteComment as unknown as RequestHandler,
);

export default reelsRouter;
