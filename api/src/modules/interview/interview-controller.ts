import { NextFunction, Request, Response } from "express";
import {
  completeInterviewSchema,
  getCompanyInterviewsQuerySchema,
  rescheduleInterviewSchema,
  scheduleInterviewSchema,
} from "./interview-validation.js";
import { interviewService } from "./interview-service.js";

export const interviewController = {
  scheduleInterviewController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const data = scheduleInterviewSchema.parse(req.body);

      const interview = await interviewService.scheduleInterviewService(
        userId,
        data,
      );

      res.status(201).json({
        message: "Interview scheduled successfully",
        data: interview,
      });
    } catch (error) {
      next(error);
    }
  },

  getCompanyInterviewsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const { page, limit, companyId } = getCompanyInterviewsQuerySchema.parse(
        req.query,
      );

      const result = await interviewService.getCompanyInterviewsService(
        userId,
        companyId,
        page,
        limit,
      );

      res.status(200).json({
        message: "Company interviews fetched successfully",
        data: result.interviews,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  getMyInterviewsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const { page, limit } = getCompanyInterviewsQuerySchema
        .omit({ companyId: true })
        .parse(req.query);

      const result = await interviewService.getMyInterviewsService(
        userId,
        page,
        limit,
      );

      res.status(200).json({
        message: "Your interviews fetched successfully",
        data: result.interviews,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  rescheduleInterviewController: async (
    req: Request<{ interviewId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { interviewId } = req.params;

      const { scheduledAt } = rescheduleInterviewSchema.parse(req.body);

      const interview = await interviewService.rescheduleInterviewService(
        userId,
        interviewId,
        scheduledAt,
      );

      res.status(200).json({
        message: "Interview rescheduled successfully",
        data: interview,
      });
    } catch (error) {
      next(error);
    }
  },

  cancelInterviewController: async (
    req: Request<{ interviewId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { interviewId } = req.params;

      const interview = await interviewService.cancelInterviewService(
        userId,
        interviewId,
      );

      res.status(200).json({
        message: "Interview cancelled successfully",
        data: interview,
      });
    } catch (error) {
      next(error);
    }
  },

  completeInterviewController: async (
    req: Request<{ interviewId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { interviewId } = req.params;

      const { feedback } = completeInterviewSchema.parse(req.body);

      const interview = await interviewService.completeInterviewService(
        userId,
        interviewId,
        feedback,
      );

      res.status(200).json({
        message: "Interview completed successfully",
        data: interview,
      });
    } catch (error) {
      next(error);
    }
  },

  markInterviewNoShowController: async (
    req: Request<{ interviewId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { interviewId } = req.params;

      const interview = await interviewService.markInterviewNoShowService(
        userId,
        interviewId,
      );

      res.status(200).json({
        message: "Interview marked as no-show",
        data: interview,
      });
    } catch (error) {
      next(error);
    }
  },
};
