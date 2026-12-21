import type { NextFunction, Request, Response } from "express";

import {
  createReelSchema,
  updateReelSchema,
  getReelsQuerySchema,
  createReelCommentSchema,
  updateReelCommentSchema,
} from "./reel-validation.js";
import { reelsService } from "./reel-service.js";

const getUserId = (req: Request & { user: { id: string } }) => req.user.id;

const getParam = (req: Request, key: string) => String(req.params[key]);
const getPagination = (req: Request) => ({
  page: Number(req.query.page) || 1,
  limit: Number(req.query.limit) || 10,
});

export const reelsController = {
  createReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = createReelSchema.parse(req.body);

      const reel = await reelsService.createReelService(getUserId(req), data);

      res.status(201).json({
        success: true,
        message: "Reel created successfully",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // UPDATE REEL
  updateReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = updateReelSchema.parse(req.body);

      const reel = await reelsService.updateReelService(
        getUserId(req),
        getParam(req, "reelId"),
        data,
      );

      res.status(200).json({
        success: true,
        message: "Reel updated successfully",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // PUBLISH REEL
  publishReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const reel = await reelsService.publishReelService(
        getUserId(req),
        getParam(req, "reelId"),
      );

      res.status(200).json({
        success: true,
        message: "Reel published successfully",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // HIDE REEL
  hideReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const reel = await reelsService.hideReelService(
        getUserId(req),
        getParam(req, "reelId"),
      );

      res.status(200).json({
        success: true,
        message: "Reel hidden successfully",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // UNHIDE REEL
  unhideReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const reel = await reelsService.unhideReelService(
        getUserId(req),
        getParam(req, "reelId"),
      );

      res.status(200).json({
        success: true,
        message: "Reel restored successfully",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE REEL
  deleteReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const reel = await reelsService.deleteReelService(
        getUserId(req),
        getParam(req, "reelId"),
      );

      res.status(200).json({
        success: true,
        message: "Reel deleted successfully",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // GET PUBLIC REELS
  getReels: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const query = getReelsQuerySchema.parse(req.query);

      const result = await reelsService.getReelsService(query);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  // INCREMENT VIEW COUNT
  viewReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const reel = await reelsService.viewReelService(getParam(req, "reelId"));

      res.status(200).json({
        success: true,
        message: "Reel view recorded",
        data: reel,
      });
    } catch (error) {
      next(error);
    }
  },

  // LIKE REEL
  likeReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await reelsService.likeReelService(
        getUserId(req),
        getParam(req, "reelId"),
      );

      res.status(201).json({
        success: true,
        message: "Reel liked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  // UNLIKE REEL
  unlikeReel: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await reelsService.unlikeReelService(
        getUserId(req),
        getParam(req, "reelId"),
      );

      res.status(200).json({
        success: true,
        message: "Reel unliked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  // CREATE COMMENT OR REPLY
  createComment: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = createReelCommentSchema.parse(req.body);

      const comment = await reelsService.createReelCommentService(
        getUserId(req),
        getParam(req, "reelId"),
        data,
      );

      res.status(201).json({
        success: true,
        message: "Comment created successfully",
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  },

  // GET COMMENTS
  getComments: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { page, limit } = getPagination(req);

      const comments = await reelsService.getReelCommentsService(
        getParam(req, "reelId"),
        getUserId(req),
        page,
        limit,
      );

      res.status(200).json({
        success: true,
        data: comments,
      });
    } catch (error) {
      next(error);
    }
  },

  // GET COMMENT REPLIES
  getReplies: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { page, limit } = getPagination(req);

      const replies = await reelsService.getCommentRepliesService(
        getParam(req, "commentId"),
        getUserId(req),
        page,
        limit,
      );

      res.status(200).json({
        success: true,
        data: replies,
      });
    } catch (error) {
      next(error);
    }
  },

  likeComment: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await reelsService.likeCommentService(
        getUserId(req),
        getParam(req, "commentId"),
      );

      res.status(201).json({
        success: true,
        message: "Comment liked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  // UNLIKE REEL
  unlikeComment: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await reelsService.unlikeCommentService(
        getUserId(req),
        getParam(req, "commentId"),
      );

      res.status(200).json({
        success: true,
        message: "Comment unliked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  // UPDATE COMMENT
  updateComment: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = updateReelCommentSchema.parse(req.body);

      const comment = await reelsService.updateReelCommentService(
        getUserId(req),
        getParam(req, "commentId"),
        data,
      );

      res.status(200).json({
        success: true,
        message: "Comment updated successfully",
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  },

  // DELETE COMMENT
  deleteComment: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const comment = await reelsService.deleteReelCommentService(
        getUserId(req),
        getParam(req, "commentId"),
      );

      res.status(200).json({
        success: true,
        message: "Comment deleted successfully",
        data: comment,
      });
    } catch (error) {
      next(error);
    }
  },
};
