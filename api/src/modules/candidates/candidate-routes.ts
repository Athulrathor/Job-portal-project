import { Router, type RequestHandler } from "express";
import { authenticate } from "../../middlewares/auth-middleware.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { authorize } from "../../middlewares/auth-authorize.js";
import { candidateController } from "./candidate-controller.js";


const candidateRouter = Router();

candidateRouter.post(
  "/profile",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.createCandidateProfile as unknown as RequestHandler,
);

candidateRouter.post(
  "/education",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.createEducationController as unknown as RequestHandler,
);

candidateRouter.post(
  "/skills",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.addCandidateSkillsController as unknown as RequestHandler,
);


candidateRouter.post(
  "/resumes",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.createResumeController as unknown as RequestHandler,
);

candidateRouter.get(
  "/profile",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.getCandidateProfile as unknown as RequestHandler,
);

candidateRouter.get(
  "/education",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.getEducationController as unknown as RequestHandler,
);

candidateRouter.get(
  "/skills",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.getAllSkillsController as unknown as RequestHandler,
);

candidateRouter.get(
  "/resumes",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.getResumesController as unknown as RequestHandler,
);

candidateRouter.post(
  "/profile/photo/confirm",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.confirmProfilePhotoController as unknown as RequestHandler,
);

candidateRouter.patch(
  "/profile",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.updateCandidateProfile as unknown as RequestHandler,
);

candidateRouter.patch(
  "/resumes/:resumeId/default",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.setDefaultResumeController as unknown as RequestHandler,
);

candidateRouter.patch(
  "/education/:educationId",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.updateEducationController as unknown as RequestHandler,
);

candidateRouter.delete(
  "/education/:educationId",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.deleteEducationController as unknown as RequestHandler,
);

candidateRouter.delete(
  "/skills",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.removeCandidateSkillsController as unknown as RequestHandler,
);

candidateRouter.delete(
  "/resumes/:resumeId",
  authenticate,
  authorize(UserRole.CANDIDATE),
  candidateController.deleteResumeController as unknown as RequestHandler,
);

export default candidateRouter;