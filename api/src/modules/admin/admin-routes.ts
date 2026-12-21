import { RequestHandler, Router } from "express";
import { UserRole } from "../../generated/prisma/enums.js";
import { authorize } from "../../middlewares/auth-authorize.js";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { companyController } from "../companies/company-controller.js";
import { AdminControllers } from "./admin-controller.js";

const adminRouter = Router();

adminRouter.get(
  "/companies/pending",
  authenticate,
  authorize(UserRole.ADMIN),
  companyController.getPendingCompaniesController as unknown as RequestHandler,
);

adminRouter.get(
  "/companies/:companyId/verification-document",
  authenticate,
  authorize(UserRole.ADMIN),
  companyController.getCompanyVerificationDocumentController as unknown as RequestHandler,
);

adminRouter.patch(
  "/companies/:companyId/verification",
  authenticate,
  authorize(UserRole.ADMIN),
  companyController.updateCompanyVerificationController as unknown as RequestHandler,
);

// Protect every admin endpoint
  adminRouter.use(authenticate, authorize(UserRole.ADMIN));

  // Dashboard
  adminRouter.get("/dashboard", AdminControllers.getDashboardStats as unknown as RequestHandler);

  // User management
  adminRouter.get("/users", AdminControllers.getUsers as unknown as RequestHandler);
  adminRouter.patch("/users/:userId/role", AdminControllers.updateUserRole as unknown as RequestHandler);
  adminRouter.patch("/users/:userId/suspend", AdminControllers.suspendUser as unknown as RequestHandler);
  adminRouter.patch("/users/:userId/restore", AdminControllers.restoreUser as unknown as RequestHandler);

  // Reports
  adminRouter.get("/reports", AdminControllers.getReports as unknown as RequestHandler);
  adminRouter.patch(
    "/reports/:reportId/status",
    AdminControllers.updateReportStatus as unknown as RequestHandler,
  );

  // Audit logs
  adminRouter.get("/audit-logs", AdminControllers.getAuditLogs as unknown as RequestHandler);

  adminRouter.post("/skills", AdminControllers.createSkill as unknown as RequestHandler);

export default adminRouter;