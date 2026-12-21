import { NextFunction, Request, Response } from "express";
import { createJobSchema, updateJobSchema } from "./job-validation.js";
import { jobsService } from "./job-service.js";

export const jobsController = {
  createJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = createJobSchema.parse(req.body);

      const result = await jobsService.createJobService(req.user.id, data);

      res.status(201).json({
        success: true,
        message: "Job created successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
  getJobByIdController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;

      const result = await jobsService.getJobByIdService(jobId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  getPublishedJobsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

      const result = await jobsService.getPublishedJobsService({ page, limit });

      res.status(200).json({
        success: true,
        data: result.jobs,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  },

  getCompanyPublishedJobsController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const companyId = Array.isArray(req.params.companyId)
        ? req.params.companyId[0]
        : req.params.companyId;

      const result = await jobsService.getCompanyPublishedJobsService(
        req.user.id,
        companyId,
      );

      res.status(200).json({
        success: true,
        message: "Company jobs fetched successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  saveJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;

      const result = await jobsService.saveJobService(req.user.id, jobId);

      res.status(201).json({
        success: true,
        message: "Job saved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  updateJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;
      const data = updateJobSchema.parse(req.body);

      const result = await jobsService.updateJobService(
        req.user.id,
        jobId,
        data,
      );

      res.status(200).json({
        success: true,
        message: "Job updated successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  unsaveJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;

      await jobsService.unsaveJobService(req.user.id, jobId);

      res.status(200).json({
        success: true,
        message: "Job removed from saved jobs",
      });
    } catch (error) {
      next(error);
    }
  },

  publishJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;

      const result = await jobsService.publishJobService(req.user.id, jobId);

      res.status(200).json({
        success: true,
        message: "Job published successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  closeJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;

      const result = await jobsService.closeJobService(req.user.id, jobId);

      res.status(200).json({
        success: true,
        message: "Job closed successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  deleteJobController: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const jobId = Array.isArray(req.params.jobId)
        ? req.params.jobId[0]
        : req.params.jobId;

      await jobsService.deleteJobService(req.user.id, jobId);

      res.status(200).json({
        success: true,
        message: "Job deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },
};
