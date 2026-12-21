import type { NextFunction, Request, Response } from "express";
import { User } from "../../generated/prisma/client.js";
import { applicationService } from "./application-service.js";
import {
  applyJobSchema,
  getJobApplicantsQuerySchema,
  getMyApplicationsQuerySchema,
  updateApplicationStatusSchema,
} from "./application-validation.js";

export const applicationController = {
  applyForJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const data = applyJobSchema.parse(req.body);

      const application = await applicationService.applyForJobService(
        userId,
        data,
      );

      res.status(201).json({
        message: "Job application submitted successfully",
        data: application,
      });
    } catch (error) {
      next(error);
    }
  },

  getMyApplicationsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;

      const { page, limit } = getMyApplicationsQuerySchema.parse(req.query);

      const { applications, total } =
        await applicationService.getMyApplicationsService(userId, page, limit);

      res.status(200).json({
        message: "Applications fetched successfully",
        data: applications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  },

  getJobApplicantsController: async (
    req: Request<{ jobId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { jobId } = req.params;

      const { page, limit, status } = getJobApplicantsQuerySchema.parse(
        req.query,
      );

      const { applications, total } =
        await applicationService.getJobApplicantsService(
          userId,
          jobId,
          page,
          limit,
          status,
        );

      res.status(200).json({
        message: "Job applicants fetched successfully",
        data: applications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      next(error);
    }
  },

  getApplicationDetailsController: async (
    req: Request<{ applicationId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { applicationId } = req.params;

      const application = await applicationService.getApplicationDetailsService(
        userId,
        applicationId,
      );

      res.status(200).json({
        message: "Application details fetched successfully",
        data: application,
      });
    } catch (error) {
      next(error);
    }
  },

  getCandidateApplicationHistoryController: async (
    req: Request<{ applicationId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { applicationId } = req.params;

      const history =
        await applicationService.getCandidateApplicationHistoryService(
          userId,
          applicationId,
        );

      res.status(200).json({
        message: "Application status history fetched successfully",
        data: history,
      });
    } catch (error) {
      next(error);
    }
  },

  getApplicationDetailsForHRController: async (
    req: Request<{ applicationId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { applicationId } = req.params;

      const application =
        await applicationService.getApplicationDetailsForHRService(
          userId,
          applicationId,
        );

      res.status(200).json({
        message: "Applicant details fetched successfully",
        data: application,
      });
    } catch (error) {
      next(error);
    }
  },

  getHRApplicationHistoryController: async (
    req: Request<{ applicationId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const { applicationId } = req.params;

      const history = await applicationService.getHRApplicationHistoryService(
        userId,
        applicationId,
      );

      res.status(200).json({
        message: "Application status history fetched successfully",
        data: history,
      });
    } catch (error) {
      next(error);
    }
  },

  updateApplicationStatusController: async (
    req: Request<{ applicationId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const applicationIdParam = req.params.applicationId;
      const applicationId = Array.isArray(applicationIdParam)
        ? (applicationIdParam[0] ?? "")
        : applicationIdParam;

      const { status } = updateApplicationStatusSchema.parse(req.body);

      const application =
        await applicationService.updateApplicationStatusService(
          userId,
          applicationId,
          status,
        );

      res.status(200).json({
        message: "Application status updated successfully",
        data: application,
      });
    } catch (error) {
      next(error);
    }
  },

  withdrawApplicationController: async (
    req: Request<{ applicationId: string }> & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id: userId } = req.user;
      const applicationIdParam = req.params.applicationId;
      const applicationId = Array.isArray(applicationIdParam)
        ? (applicationIdParam[0] ?? "")
        : applicationIdParam;

      const application = await applicationService.withdrawApplicationService(
        userId,
        applicationId,
      );

      res.status(200).json({
        message: "Application withdrawn successfully",
        data: application,
      });
    } catch (error) {
      next(error);
    }
  },
};
