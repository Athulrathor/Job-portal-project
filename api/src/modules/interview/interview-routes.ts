import { RequestHandler, Router } from "express";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { authorize } from "../../middlewares/auth-authorize.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { interviewController } from "./interview-controller.js";


const interviewRouter = Router();

interviewRouter.post(
  "/",
  authenticate,
  authorize(UserRole.HR),
  interviewController.scheduleInterviewController as unknown as RequestHandler,
);

interviewRouter.get(
  "/company",
  authenticate,
  authorize(UserRole.HR),
  interviewController.getCompanyInterviewsController as unknown as RequestHandler,
);

interviewRouter.get(
  "/my",
  authenticate,
  authorize(UserRole.CANDIDATE),
  interviewController.getMyInterviewsController as unknown as RequestHandler,
);

interviewRouter.patch(
  "/:interviewId/reschedule",
  authenticate,
  authorize(UserRole.HR),
  interviewController.rescheduleInterviewController as unknown as RequestHandler,
);

interviewRouter.patch(
  "/:interviewId/cancel",
  authenticate,
  authorize(UserRole.HR),
  interviewController.cancelInterviewController as unknown as RequestHandler,
);

interviewRouter.patch(
  "/:interviewId/no-show",
  authenticate,
  authorize(UserRole.HR),
  interviewController.markInterviewNoShowController as unknown as RequestHandler,
);


export default interviewRouter;