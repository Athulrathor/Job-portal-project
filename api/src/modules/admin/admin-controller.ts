import type { NextFunction, Request, RequestHandler, Response } from "express";
import {
  getUsersQuerySchema,
  updateUserRoleSchema,
  getReportsQuerySchema,
  updateReportStatusSchema,
  getAuditLogsQuerySchema,
  createSkillSchema,
} from "./admin-validation.js";
import { AdminServices } from "./admin-service.js";

export const AdminControllers = {
  getAdminId: (req: Request & { user: { id: string } }) => req.user.id,

  getDashboardStats: async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await AdminServices.getDashboardStatsService();
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  createSkill: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = createSkillSchema.parse(req.body);
      const result = await AdminServices.createSkillService(name);

      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  getUsers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = getUsersQuerySchema.parse(req.query);
      const result = await AdminServices.getUsersService(query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  updateUserRole: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = updateUserRoleSchema.parse(req.body);
      const result = await AdminServices.updateUserRoleService(
        AdminControllers.getAdminId(req),
        req.params.userId as string,
        data,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  suspendUser: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await AdminServices.suspendUserService(
        AdminControllers.getAdminId(req),
        req.params.userId as string,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  restoreUser: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await AdminServices.restoreUserService(
        AdminControllers.getAdminId(req),
        req.params.userId as string,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  getReports: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = getReportsQuerySchema.parse(req.query);
      const result = await AdminServices.getReportsService(query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  updateReportStatus: async (
    req: Request & { user: { id: string } },
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = updateReportStatusSchema.parse(req.body);
      const result = await AdminServices.updateReportStatusService(
        AdminControllers.getAdminId(req),
        req.params.reportId as string,
        data,
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  getAuditLogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = getAuditLogsQuerySchema.parse(req.query);
      const result = await AdminServices.getAuditLogsService(query);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },
};
