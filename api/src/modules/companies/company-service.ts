import z from "zod";
import { AppError } from "../../common/errors/app-error.js";
import { companyRepository } from "./company-repository.js";
import {
  createCompanySchema,
  joinCompanySchema,
  updateCompanySchema,
} from "./company-validation.js";
import {
  confirmUploadedFile,
  createSignedDownloadUrl,
} from "../../common/storage/storage-service.js";
import { generateRefercode } from "../../common/crypto/crypto-service.js";
import {
  CompanyStatus,
  NotificationType,
  VerificationStatus,
} from "../../generated/prisma/enums.js";
import { notificationService } from "../notifications/notification-service.js";

export const companyService = {
  createCompanyService: async (
    userId: string,
    data: z.infer<typeof createCompanySchema>,
  ) => {
    const existingCompany =
      await companyRepository.findCompanyByReferencerId(userId);

    if (existingCompany) {
      throw new AppError("Company already exists", 409);
    }

    const referCode = generateRefercode();

    const company = companyRepository.createCompany(userId, {
      ...data,
      refercode: referCode,
      referencerId: userId,
    });

    await notificationService.notifyAdminsService({
      type: NotificationType.COMPANY_VERIFICATION_REQUESTED,
      title: "New company verification request",
      message: "A company has submitted documents for verification.",
      data: { entityType: "COMPANY", entityId: (await company).id },
    });

    return company;
  },

  joinCompanyService: async (
    userId: string,
    data: z.infer<typeof joinCompanySchema>,
  ) => {
    const company = await companyRepository.findCompanyByRefercode(
      data.refercode,
    );

    if (!company) {
      throw new AppError("Verified company not found", 404);
    }

    const existingMembership = await companyRepository.findCompanyMembership(
      company.id,
      userId,
    );

    if (existingMembership) {
      throw new AppError("You are already a member of this company", 409);
    }

    return companyRepository.createCompanyMembership(company.id, userId);
  },

  getCompanyService: async (userId: string) => {
    const company = await companyRepository.getCompanyByReferencerId(userId);

    if (!company) {
      throw new AppError("Company not found", 404);
    }

    return company;
  },

  getMyCompaniesService: async (userId: string) => {
    const memberships =
      await companyRepository.findActiveMembershipsByUser(userId);

    return memberships.map((membership) => membership.company);
  },

  getPendingCompaniesService: async () => {
    return companyRepository.getPendingCompanies();
  },

  getCompanyVerificationDocumentService: async (companyId: string) => {
    const company =
      await companyRepository.getCompanyVerificationDocument(companyId);

    if (!company || !company.verificationDocumentUrl) {
      throw new AppError("Verification document not found", 404);
    }

    const { signedUrl, expiresIn } = await createSignedDownloadUrl({
      type: "COMPANY_VERIFICATION_DOCUMENT",
      path: company.verificationDocumentUrl,
    });

    return {
      companyId: company.id,
      companyName: company.name,
      verificationStatus: company.verificationStatus,
      signedUrl,
      expiresIn,
    };
  },

  updateCompanyService: async (
    userId: string,
    data: z.infer<typeof updateCompanySchema>,
  ) => {
    const result = await companyRepository.updateCompany(userId, data);

    if (result.count === 0) {
      throw new AppError("Company not found", 404);
    }

    return { message: "Company updated successfully" };
  },

  confirmCompanyLogoService: async (userId: string, path: string) => {
    const uploadedFile = await confirmUploadedFile({
      userId,
      type: "COMPANY_LOGO",
      path,
    });

    const result = await companyRepository.updateCompanyLogo(
      userId,
      uploadedFile.path,
    );

    if (result.count === 0) {
      throw new AppError("Company not found", 404);
    }

    return { message: "Company logo updated successfully" };
  },

  confirmCompanyVerificationDocumentService: async (
    userId: string,
    path: string,
  ) => {
    const uploadedFile = await confirmUploadedFile({
      userId,
      type: "COMPANY_VERIFICATION_DOCUMENT",
      path,
    });

    const result = await companyRepository.updateCompanyVerificationDocument(
      userId,
      uploadedFile.path,
    );

    if (result.count === 0) {
      throw new AppError("Company not found", 404);
    }

    return {
      message: "Verification document submitted successfully",
    };
  },

  updateCompanyVerificationService: async (
    companyId: string,
    status: "VERIFIED" | "REJECTED",
  ) => {
    const result = await companyRepository.updateCompanyVerificationStatus(
      companyId,
      status,
    );

    if (result.count === 0) {
      throw new AppError("Company not found or already reviewed", 404);
    }

    const notificationConfig = {
      [VerificationStatus.VERIFIED]: {
        type: NotificationType.COMPANY_VERIFIED,
        title: "Company verified",
        message: "Your company has been verified successfully.",
      },
      [VerificationStatus.REJECTED]: {
        type: NotificationType.COMPANY_VERIFICATION_REJECTED,
        title: "Company verification rejected",
        message:
          "Your company verification was rejected. Please review and resubmit your documents.",
      },
      [VerificationStatus.SUSPENDED]: {
        type: NotificationType.COMPANY_SUSPENDED,
        title: "Company suspended",
        message: "Your company has been suspended.",
      },
    };

    const notification = notificationConfig[status];

    if (notification) {
      await notificationService.notifyActiveRootHrMembersService(companyId, {
        ...notification,
        data: { entityType: "COMPANY", entityId: companyId },
      });
    }

    return {
      message: `Company ${status.toLowerCase()} successfully`,
    };
  },
};
