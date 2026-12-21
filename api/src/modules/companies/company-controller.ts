import { AppError } from "../../common/errors/app-error.js";
import { confirmUploadSchema } from "../../common/storage/storage-validation.js";
import { companyService } from "./company-service.js";
import {
  createCompanySchema,
  joinCompanySchema,
  updateCompanySchema,
  updateCompanyVerificationSchema,
} from "./company-validation.js";
import type { Request, Response } from "express";

type AuthenticatedRequest = Request & {
  user: { id: string };
};

export const companyController = {
  createCompanyController: async (req: AuthenticatedRequest, res: Response) => {
    const data = createCompanySchema.parse(req.body);

    const company = await companyService.createCompanyService(
      req.user.id,
      data,
    );

    return res.status(201).json({
      message: "Company created successfully",
      data: company,
    });
  },

  joinCompanyController: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { refercode } = joinCompanySchema.parse(req.body);

      const result = await companyService.joinCompanyService(req.user!.id, {
        refercode,
      });

      res.status(201).json({
        success: true,
        message: "Successfully joined the company",
        data: result,
      });
    } catch (error) {
      throw new AppError("something went wrong!", 400);
    }
  },

  getCompanyController: async (req: AuthenticatedRequest, res: Response) => {
    const company = await companyService.getCompanyService(req.user.id);

    return res.status(200).json({
      message: "Company fetched successfully",
      data: company,
    });
  },

  getMyCompaniesController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const companies = await companyService.getMyCompaniesService(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Companies fetched successfully",
      data: companies,
    });
  },

  getPendingCompaniesController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const companies = await companyService.getPendingCompaniesService();

    return res.status(200).json({
      message: "Pending companies fetched successfully",
      data: companies,
    });
  },

  getCompanyVerificationDocumentController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { companyId } = req.params;
    if (typeof companyId !== "string") {
      throw new AppError("Invalid company ID", 400);
    }

    const document =
      await companyService.getCompanyVerificationDocumentService(companyId);

    return res.status(200).json({
      message: "Verification document URL generated successfully",
      data: document,
    });
  },

  updateCompanyController: async (req: AuthenticatedRequest, res: Response) => {
    const data = updateCompanySchema.parse(req.body);

    const result = await companyService.updateCompanyService(req.user.id, data);

    return res.status(200).json({
      message: result.message,
    });
  },

  confirmCompanyLogoController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { type, path } = confirmUploadSchema.parse(req.body);

    if (type !== "COMPANY_LOGO") {
      throw new AppError("Invalid upload type", 400);
    }

    const result = await companyService.confirmCompanyLogoService(
      req.user.id,
      path,
    );

    return res.status(200).json(result);
  },

  confirmCompanyVerificationDocumentController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { type, path } = confirmUploadSchema.parse(req.body);

    if (type !== "COMPANY_VERIFICATION_DOCUMENT") {
      throw new AppError("Invalid upload type", 400);
    }

    const result =
      await companyService.confirmCompanyVerificationDocumentService(
        req.user.id,
        path,
      );

    return res.status(200).json(result);
  },

  updateCompanyVerificationController: async (
    req: AuthenticatedRequest,
    res: Response,
  ) => {
    const { companyId } = req.params;
    if (typeof companyId !== "string") {
      throw new AppError("Invalid company ID", 400);
    }
    const { status } = updateCompanyVerificationSchema.parse(req.body);

    const result = await companyService.updateCompanyVerificationService(
      companyId,
      status,
    );

    return res.status(200).json(result);
  },
};
