import { RequestHandler, Router } from "express";
import { UserRole } from "../../generated/prisma/enums.js";
import { authorize } from "../../middlewares/auth-authorize.js";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { jobsController } from "./job-controller.js";

const jobsRouter = Router();

jobsRouter.post(
  "/",
  authenticate,
  authorize(UserRole.HR),
  jobsController.createJobController as unknown as RequestHandler,
);

jobsRouter.get(
  "/:jobId",
  jobsController.getJobByIdController as unknown as RequestHandler,
);

jobsRouter.get(
  "/",
  jobsController.getPublishedJobsController as unknown as RequestHandler,
);

jobsRouter.get(
  "/company/:companyId",
  authenticate,
  authorize(UserRole.HR),
  jobsController.getCompanyPublishedJobsController as unknown as RequestHandler,
);

jobsRouter.post(
  "/:jobId/save",
  authenticate,
  authorize(UserRole.CANDIDATE),
  jobsController.saveJobController as unknown as RequestHandler,
);

jobsRouter.patch(
  "/:jobId",
  authenticate,
  authorize(UserRole.HR),
  jobsController.updateJobController as unknown as RequestHandler,
);

jobsRouter.patch(
  "/:jobId/publish",
  authenticate,
  authorize(UserRole.HR),
  jobsController.publishJobController as unknown as RequestHandler,
);

jobsRouter.patch(
  "/:jobId/close",
  authenticate,
  authorize(UserRole.HR),
  jobsController.closeJobController as unknown as RequestHandler,
);

jobsRouter.delete(
  "/:jobId/save",
  authenticate,
  authorize(UserRole.CANDIDATE),
  jobsController.unsaveJobController as unknown as RequestHandler,
);

jobsRouter.delete(
  "/:jobId",
  authenticate,
  authorize(UserRole.HR),
  jobsController.deleteJobController as unknown as RequestHandler,
);


export default jobsRouter;