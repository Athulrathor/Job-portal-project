import { prisma } from "../../common/database/prisma-service.js";
import { AppError } from "../../common/errors/app-error.js";
import {
  CompanyRole,
  CompanyStatus,
  VerificationStatus,
} from "../../generated/prisma/enums.js";
import { jobsRepository } from "./job-repository.js";
import {
  CreateJobInput,
  GetPublishedJobsQuery,
  UpdateJobInput,
} from "./job-validation.js";

export const jobsService = {
  createJobService: async (userId: string, data: CreateJobInput) => {
    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        status: CompanyStatus.ACTIVE,
        company: {
          verificationStatus: VerificationStatus.VERIFIED,
          deletedAt: null,
        },
      },
      select: {
        companyId: true,
      },
    });

    if (!membership) {
      throw new AppError(
        "You must belong to a verified company to create jobs",
        403,
      );
    }

    return jobsRepository.createJob(membership.companyId, userId, data);
  },

  getPublishedJobsService: async (query: GetPublishedJobsQuery) => {
    const [jobs, total] = await Promise.all([
      jobsRepository.findPublishedJobs(query),
      jobsRepository.countPublishedJobs(),
    ]);

    return {
      jobs,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
        hasNextPage: query.page * query.limit < total,
        hasPreviousPage: query.page > 1,
      },
    };
  },

  getJobByIdService: async (jobId: string) => {
    const job = await jobsRepository.findJobById(jobId);

    const company = job
      ? await prisma.company.findUnique({
          where: { id: job.companyId },
          select: { verificationStatus: true, deletedAt: true },
        })
      : null;

    if (
      !job ||
      job.status !== "PUBLISHED" ||
      !company ||
      company.verificationStatus !== VerificationStatus.VERIFIED ||
      company.deletedAt !== null
    ) {
      throw new AppError("Published job not found", 404);
    }

    return job;
  },

  getCompanyPublishedJobsService: async (userId: string, companyId: string) => {
    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId,
        status: CompanyStatus.ACTIVE,
        company: {
          verificationStatus: VerificationStatus.VERIFIED,
          deletedAt: null,
        },
      },
      select: {
        id: true,
      },
    });

    if (!membership) {
      throw new AppError("You are not an active member of this company", 403);
    }

    return jobsRepository.findPublishedJobsByCompany(companyId);
  },

  saveJobService: async (userId: string, jobId: string) => {
    const profile = await prisma.candidateProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const job = await jobsRepository.findJobById(jobId);

    if (!job || job.status !== "PUBLISHED") {
      throw new AppError("Published job not found", 404);
    }

    return jobsRepository.saveJob(profile.id, jobId);
  },

  updateJobService: async (
    userId: string,
    jobId: string,
    data: UpdateJobInput,
  ) => {
    const job = await jobsRepository.findJobById(jobId);

    if (!job) {
      throw new AppError("Job not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: job.companyId,
        status: CompanyStatus.ACTIVE,
        role: {
          in: ["ROOT_HR", "HR_EXECUTIVE"],
        },
      },
    });

    if (!membership) {
      throw new AppError("You are not authorized to update this job", 403);
    }

    if (job.status !== "DRAFT") {
      throw new AppError("Only draft jobs can be updated", 400);
    }

    return jobsRepository.updateJob(jobId, data);
  },

  publishJobService: async (userId: string, jobId: string) => {
    const job = await jobsRepository.findJobById(jobId);

    if (!job) {
      throw new AppError("Job not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: job.companyId,
        status: CompanyStatus.ACTIVE,
        role: {
          in: ["ROOT_HR", "HR_EXECUTIVE"],
        },
      },
    });

    if (!membership) {
      throw new AppError("You are not authorized to publish this job", 403);
    }

    if (job.status !== "DRAFT") {
      throw new AppError("Only draft jobs can be published", 400);
    }

    return jobsRepository.publishJob(jobId);
  },

  closeJobService: async (userId: string, jobId: string) => {
    const job = await jobsRepository.findJobById(jobId);

    if (!job) {
      throw new AppError("Job not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: job.companyId,
        status: CompanyStatus.ACTIVE,
        role: {
          in: ["ROOT_HR", "HR_EXECUTIVE"],
        },
      },
    });

    if (!membership) {
      throw new AppError("You are not authorized to close this job", 403);
    }

    if (job.status !== "PUBLISHED") {
      throw new AppError("Only published jobs can be closed", 400);
    }

    return jobsRepository.closeJob(jobId);
  },

  unsaveJobService: async (userId: string, jobId: string) => {
    const profile = await prisma.candidateProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!profile) {
      throw new AppError("Candidate profile not found", 404);
    }

    const savedJob = await prisma.savedJob.findUnique({
      where: {
        candidateProfileId_jobId: {
          candidateProfileId: profile.id,
          jobId,
        },
      },
    });

    if (!savedJob) {
      throw new AppError("Saved job not found", 404);
    }

    return jobsRepository.unsaveJob(profile.id, jobId);
  },

  deleteJobService: async (userId: string, jobId: string) => {
    const job = await jobsRepository.findJobById(jobId);

    if (!job) {
      throw new AppError("Job not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: job.companyId,
        status: CompanyStatus.ACTIVE,
        role: CompanyRole.ROOT_HR,
      },
    });

    if (!membership) {
      throw new AppError("Only the root HR can delete this job", 403);
    }

    if (job.status !== "DRAFT") {
      throw new AppError("Only draft jobs can be deleted", 400);
    }

    return jobsRepository.deleteJob(jobId);
  },
};
