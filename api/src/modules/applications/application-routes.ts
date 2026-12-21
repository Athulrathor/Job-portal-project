import { RequestHandler, Router } from "express";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { authorize } from "../../middlewares/auth-authorize.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { applicationController } from "./application-controller.js";


const applicationRouter = Router();

applicationRouter.post(
  "/",
  authenticate,
  authorize(UserRole.CANDIDATE),
  applicationController.applyForJobController as unknown as RequestHandler,
);

applicationRouter.get(
  "/",
  authenticate,
  authorize(UserRole.CANDIDATE),
  applicationController.getMyApplicationsController as unknown as RequestHandler,
);

applicationRouter.get(
  "/jobs/:jobId/applicants",
  authenticate,
  authorize(UserRole.HR),
  applicationController.getJobApplicantsController as unknown as RequestHandler,
);

applicationRouter.get(
  "/:applicationId",
  authenticate,
  authorize(UserRole.CANDIDATE),
  applicationController.getApplicationDetailsController as unknown as RequestHandler,
);

applicationRouter.get(
  "/:applicationId/history",
  authenticate,
  authorize(UserRole.CANDIDATE),
  applicationController.getCandidateApplicationHistoryController as unknown as RequestHandler,
);

applicationRouter.get(
  "/:applicationId/hr/history",
  authenticate,
  authorize(UserRole.HR),
  applicationController.getHRApplicationHistoryController as unknown as RequestHandler,
);

applicationRouter.get(
  "/:applicationId/hr",
  authenticate,
  authorize(UserRole.HR),
  applicationController.getApplicationDetailsForHRController as unknown as RequestHandler,
);

applicationRouter.patch(
  "/:applicationId/status",
  authenticate,
  authorize(UserRole.HR),
  applicationController.updateApplicationStatusController as unknown as RequestHandler,
);

applicationRouter.patch(
  "/:applicationId/withdraw",
  authenticate,
  authorize(UserRole.CANDIDATE),
  applicationController.withdrawApplicationController as unknown as RequestHandler,
);

export default applicationRouter;