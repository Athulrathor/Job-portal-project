import { NextFunction, Request, RequestHandler, Response } from "express";
import { chatService } from "./chat-service.js";
import {
  getConversationMessagesQuerySchema,
  sendMessageSchema,
  editMessageSchema } from "./chat-validation.js";


export const conversationController = {
  getMyConversations: (async (req:  Request & {user: {id: string}}, res: Response, next: NextFunction) => {
    try {
      const conversations =
        await chatService.getMyConversationsService(req.user.id);

      res.status(200).json({
        success: true,
        data: conversations,
      });
    } catch (error) {
      next(error);
    }
  }),

  getMessages: (async (req: Request & {user: {id: string}} , res: Response, next: NextFunction) => {
    try {
      const { limit, cursor } = getConversationMessagesQuerySchema.parse(
        req.query,
      );

      const messages =
        await chatService.getConversationMessagesService(
          req.params.conversationId as string,
          req.user.id,
          limit,
          cursor,
        );

      res.status(200).json({
        success: true,
        data: messages,
      });
    } catch (error) {
      next(error);
    }
  }),

  sendMessage: (async (req: Request & {user: {id: string}}, res: Response, next: NextFunction) => {
    try {
      const data = sendMessageSchema.parse(req.body);

      const message = await chatService.sendMessageService(
        req.params.conversationId as string,
        req.user.id,
        data,
      );

      res.status(201).json({
        success: true,
        data: message,
      });
    } catch (error) {
      next(error);
    }
  }),

  markAsRead: (async (req: Request & {user: {id: string}},  res: Response, next: NextFunction) => {
    try {
      await chatService.markConversationAsReadService(
        req.params.conversationId as string,
        req.user.id,
      );

      res.status(200).json({
        success: true,
        message: "Conversation marked as read",
      });
    } catch (error) {
      next(error);
    }
  }),

  getUnreadCount: (async (req: Request & {user: {id: string}}, res: Response, next: NextFunction) => {
    try {
      const count =
        await chatService.getUnreadMessageCountService(
          req.params.conversationId as string,
          req.user.id,
        );

      res.status(200).json({
        success: true,
        data: { count },
      });
    } catch (error) {
      next(error);
    }
  }),

  editMessage: (async (req: Request & {user: {id: string}}, res: Response, next: NextFunction) => {
    try {
      const { content } = editMessageSchema.parse(req.body);

      const result = await chatService.editMessageService(
        req.params.messageId as string,
        req.params.conversationId as string,
        req.user.id,
        content,
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }),

  deleteMessage: (async (req: Request & {user: {id: string}}, res: Response, next: NextFunction) => {
    try {
      await chatService.deleteMessageService(
        req.params.messageId as string,
        req.params.conversationId as string,
        req.user.id,
      );

      res.status(200).json({
        success: true,
        message: "Message deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }),
};
