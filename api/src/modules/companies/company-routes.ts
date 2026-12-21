import { RequestHandler,Router } from "express";
import { companyController } from "./company-controller.js";
import { authorize } from "../../middlewares/auth-authorize.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { authenticate } from "../../middlewares/auth-middleware.js";

const companyRouter = Router();

companyRouter.post(
  "/",
  authenticate,
  authorize(UserRole.HR),
  companyController.createCompanyController as unknown as RequestHandler,
);

companyRouter.post(
  "/join",
  authenticate,
  authorize(UserRole.HR),
  companyController.joinCompanyController as unknown as RequestHandler,
);

companyRouter.get(
  "/",
  authenticate,
  authorize(UserRole.HR),
  companyController.getCompanyController as unknown as RequestHandler,
);

companyRouter.get(
  "/my-companies",
  authenticate,
  authorize(UserRole.HR),
  companyController.getMyCompaniesController as unknown as RequestHandler,
);

companyRouter.patch(
  "/",
  authenticate,
  authorize(UserRole.HR),
  companyController.updateCompanyController as unknown as RequestHandler,
);

companyRouter.post(
  "/logo/confirm",
  authenticate,
  authorize(UserRole.HR),
  companyController.confirmCompanyLogoController as unknown as RequestHandler,
);

companyRouter.post(
  "/verification-document/confirm",
  authenticate,
  authorize(UserRole.HR),
  companyController.confirmCompanyVerificationDocumentController as unknown as RequestHandler,
);

export default companyRouter;