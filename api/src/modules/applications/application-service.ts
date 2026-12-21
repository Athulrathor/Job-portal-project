import { prisma } from "../../common/database/prisma-service.js";
import { AppError } from "../../common/errors/app-error.js";
import {
  ApplicationStatus,
  CompanyStatus,
  NotificationType,
} from "../../generated/prisma/enums.js";
import { candidateService } from "../candidates/candidate-service.js";
import { jobsService } from "../jobs/job-service.js";
import { notificationService } from "../notifications/notification-service.js";
import { applicationRepository } from "./application-repository.js";
import type { ApplyJobInput } from "./application-validation.js";

const allowedStatusTransitions: Record<ApplicationStatus, ApplicationStatus[]> =
  {
    APPLIED: ["REVIEWING", "REJECTED"],
    REVIEWING: ["SHORTLISTED", "REJECTED"],
    SHORTLISTED: ["INTERVIEW", "REJECTED"],
    INTERVIEW: ["SELECTED", "REJECTED"],
    SELECTED: [],
    REJECTED: [],
    WITHDRAWN: [],
  };

export const applicationService = {
  applyForJobService: async (userId: string, data: ApplyJobInput) => {
    // 1. Get candidate profile
    const profile = await candidateService.getCandidateProfileService(userId);

    // 2. Validate published job
    const job = await jobsService.getJobByIdService(data.jobId);

    // 3. Validate resume if provided
    const resume = data.resumeId
      ? await candidateService.getResumeByIdService(userId, data.resumeId)
      : null;

    // 4. Create application
    const application =
      await applicationRepository.createApplicationWithHistory({
        candidateProfileId: profile.id,
        jobId: job.id,
        resumeId: resume?.id ?? null,
        resumeSnapshot: resume
          ? {
              fileUrl: resume.fileUrl,
              fileName: resume.fileName,
              fileType: resume.fileType,
              mimeType: resume.mimeType,
              sizeBytes: resume.sizeBytes,
            }
          : {},
        coverLetter: data.coverLetter,
        changedById: userId,
        createdById: job.createdById,
      });

    await notificationService.notifyCompanyHrMembersService(job.companyId, {
      type: NotificationType.NEW_APPLICATION,
      title: "New job application",
      message: `${profile.fullName} applied for ${job.title}.`,
      data: { entityType: "APPLICATION", entityId: application.id },
    });

    return application;
  },

  getMyApplicationsService: async (
    userId: string,
    page: number,
    limit: number,
  ) => {
    const profile = await candidateService.getCandidateProfileService(userId);

    const [applications, total] = await Promise.all([
      applicationRepository.findApplicationsByCandidateProfileId(
        profile.id,
        page,
        limit,
      ),
      applicationRepository.countApplicationsByCandidateProfileId(profile.id),
    ]);

    return { applications, total };
  },

  getJobApplicantsService: async (
    userId: string,
    jobId: string,
    page: number,
    limit: number,
    status?: ApplicationStatus,
  ) => {
    const job = await jobsService.getJobByIdService(jobId);

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: job.companyId,
        status: CompanyStatus.ACTIVE,
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to view these applicants",
        403,
      );
    }

    const [applications, total] = await Promise.all([
      applicationRepository.findApplicationsByJobId(jobId, page, limit, status),
      applicationRepository.countApplicationsByJobId(jobId, status),
    ]);

    return { applications, total };
  },

  getApplicationDetailsService: async (
    userId: string,
    applicationId: string,
  ) => {
    const profile = await candidateService.getCandidateProfileService(userId);

    const application = await applicationRepository.findApplicationDetails(
      applicationId,
      profile.id,
    );

    if (!application) {
      throw new AppError("Application not found", 404);
    }

    return application;
  },

  getCandidateApplicationHistoryService: async (
    userId: string,
    applicationId: string,
  ) => {
    const profile = await candidateService.getCandidateProfileService(userId);

    const application = await applicationRepository.findCandidateApplication(
      applicationId,
      profile.id,
    );

    if (!application) {
      throw new AppError("Application not found", 404);
    }

    return applicationRepository.findApplicationStatusHistory(applicationId);
  },

  getHRApplicationHistoryService: async (
    userId: string,
    applicationId: string,
  ) => {
    const application =
      await applicationRepository.findApplicationById(applicationId);

    if (!application) {
      throw new AppError("Application not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: application.job.companyId,
        status: "ACTIVE",
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to view this application history",
        403,
      );
    }

    return applicationRepository.findApplicationStatusHistory(applicationId);
  },

  getApplicationDetailsForHRService: async (
    userId: string,
    applicationId: string,
  ) => {
    const application =
      await applicationRepository.findApplicationById(applicationId);

    if (!application) {
      throw new AppError("Application not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: application.job.companyId,
        status: "ACTIVE",
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to view this application",
        403,
      );
    }

    return applicationRepository.findApplicationDetailsForHR(applicationId);
  },

  updateApplicationStatusService: async (
    userId: string,
    applicationId: string,
    status: ApplicationStatus,
  ) => {
    const application =
      await applicationRepository.findApplicationById(applicationId);

    if (!application) {
      throw new AppError("Application not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: application.job.companyId,
        status: CompanyStatus.ACTIVE,
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to update this application",
        403,
      );
    }

    if (application.status === "WITHDRAWN") {
      throw new AppError("Withdrawn applications cannot be updated", 400);
    }

    const allowedTransitions = allowedStatusTransitions[application.status];

    if (!allowedTransitions.includes(status)) {
      throw new AppError(
        `Cannot change application status from ${application.status} to ${status}`,
        400,
      );
    }

    const applicationStatusChanged = applicationRepository.updateApplicationStatus(
      applicationId,
      status,
      userId,
    );

    const candidateProfile = await prisma.candidateProfile.findUnique({
      where: { id: application.candidateProfileId },
      select: { userId: true },
    });

    if (!candidateProfile) {
      throw new AppError("Candidate profile not found", 404);
    }

    await notificationService.sendNotificationService({
      userId: candidateProfile.userId,
      type: NotificationType.APPLICATION_STATUS_CHANGED,
      title: "Application status updated",
      message: `Your application status is now ${status}.`,
      data: {entityType: "APPLICATION",
      entityId: application.id,}
    });

    return applicationStatusChanged;
  },

  withdrawApplicationService: async (userId: string, applicationId: string) => {
    const profile = await candidateService.getCandidateProfileService(userId);

    const application =
      await applicationRepository.findApplicationById(applicationId);

    if (!application) {
      throw new AppError("Application not found", 404);
    }

    if (application.candidateProfileId !== profile.id) {
      throw new AppError(
        "You are not authorized to withdraw this application",
        403,
      );
    }

    if (
      application.status === "WITHDRAWN" ||
      application.status === "SELECTED" ||
      application.status === "REJECTED"
    ) {
      throw new AppError("This application cannot be withdrawn", 400);
    }

    const applicationWithdrawed = applicationRepository.withdrawApplication(
      applicationId,
      userId,
    );

    await notificationService.notifyCompanyHrMembersService(
      application.job.companyId,
      {
        type: NotificationType.APPLICATION_WITHDRAWN,
        title: "Application withdrawn",
        message: `${profile.fullName} withdrew their application.`,
        data: { entityType: "APPLICATION", entityId: application.id },
      },
    );

    return applicationWithdrawed;
  },
};
