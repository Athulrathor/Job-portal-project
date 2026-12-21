import { prisma } from "../../common/database/prisma-service.js";
import { JobStatus, VerificationStatus } from "../../generated/prisma/enums.js";
import { z } from "zod";
import {
  CreateJobInput,
  getPublishedJobsQuerySchema,
  UpdateJobInput,
} from "./job-validation.js";
import type { Prisma } from "../../generated/prisma/client.js";

type GetPublishedJobsQuery = z.infer<typeof getPublishedJobsQuerySchema>;

export const jobsRepository = {
  createJob: (companyId: string, createdById: string, data: CreateJobInput) => {
    const { skills, ...jobData } = data;

    return prisma.job.create({
      data: {
        ...jobData,
        companyId,
        createdById,
        skills: {
          create: skills.map((name) => ({
            name,
          })),
        },
      },
      include: {
        skills: true,
      },
    });
  },

  findJobById: (jobId: string) => {
    return prisma.job.findUnique({
      where: {
        id: jobId,
        status: JobStatus.PUBLISHED,
        company: {
          verificationStatus: VerificationStatus.VERIFIED,
          deletedAt: null,
        },
        include: {
          skills: true,
          company: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
            },
          },
        },
      },
    });
  },

  findPublishedJobs: (query: GetPublishedJobsQuery) => {
    const {
      page,
      limit,
      search,
      company,
      skills,
      minSalary,
      maxSalary,
      experienceMin,
      experienceMax,
      educationLevel,
      fieldOfStudy,
      employmentType,
      workplaceType,
      location,
      city,
      district,
      state,
    } = query;

    const where: Prisma.JobWhereInput = {
      status: "PUBLISHED",
      company: {
        verificationStatus: "VERIFIED",
        deletedAt: null,
        ...(company && {
          name: {
            contains: company,
            mode: "insensitive",
          },
        }),
      },

      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),

      ...(skills && {
        skills: {
          some: {
            name: {
              contains: skills,
              mode: "insensitive",
            },
          },
        },
      }),

      ...(employmentType && { employmentType }),
      ...(workplaceType && { workplaceType }),

      ...(location && {
        location: { contains: location, mode: "insensitive" },
      }),
      ...(city && { city: { contains: city, mode: "insensitive" } }),
      ...(district && {
        district: { contains: district, mode: "insensitive" },
      }),
      ...(state && { state: { contains: state, mode: "insensitive" } }),

      ...(minSalary !== undefined && {
        maxSalary: { gte: minSalary },
      }),
      ...(maxSalary !== undefined && {
        minSalary: { lte: maxSalary },
      }),

      ...(experienceMin !== undefined && {
        experienceMax: { gte: experienceMin },
      }),
      ...(experienceMax !== undefined && {
        experienceMin: { lte: experienceMax },
      }),

      ...(educationLevel && { educationLevel }),
      ...(fieldOfStudy && {
        fieldOfStudy: { contains: fieldOfStudy, mode: "insensitive" },
      }),
    };

    return prisma.job.findMany({
      where,
      include: {
        skills: true,
        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },
      },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    });
  },

  findPublishedJobsByCompany: (companyId: string) => {
    return prisma.job.findMany({
      where: {
        companyId,
        status: JobStatus.PUBLISHED,
        company: {
          verificationStatus: VerificationStatus.VERIFIED,
          deletedAt: null,
        },
      },
      select: {
        id: true,
        title: true,
        employmentType: true,
        workplaceType: true,
        location: true,
        minSalary: true,
        maxSalary: true,
        currency: true,
      },
      orderBy: {
        publishedAt: "desc",
      },
    });
  },

  updateJob: (jobId: string, data: UpdateJobInput) => {
    const { skills, ...jobData } = data;

    return prisma.$transaction(async (tx) => {
      if (skills !== undefined) {
        await tx.jobSkill.deleteMany({
          where: { jobId },
        });
      }

      return tx.job.update({
        where: { id: jobId },
        data: {
          ...jobData,
          ...(skills !== undefined && {
            skills: {
              create: skills.map((name) => ({ name })),
            },
          }),
        },
        include: {
          skills: true,
        },
      });
    });
  },

  publishJob: (jobId: string) => {
    return prisma.job.update({
      where: { id: jobId },
      data: {
        status: JobStatus.PUBLISHED,
        publishedAt: new Date(),
        closedAt: null,
      },
    });
  },

  saveJob: (candidateProfileId: string, jobId: string) => {
    return prisma.savedJob.create({
      data: {
        candidateProfileId,
        jobId,
      },
    });
  },

  closeJob: (jobId: string) => {
    return prisma.job.update({
      where: { id: jobId },
      data: {
        status: JobStatus.CLOSED,
        closedAt: new Date(),
      },
    });
  },
  countPublishedJobs: () => {
    return prisma.job.count({
      where: {
        status: JobStatus.PUBLISHED,
        company: {
          verificationStatus: VerificationStatus.VERIFIED,
          deletedAt: null,
        },
      },
    });
  },
  unsaveJob: (candidateProfileId: string, jobId: string) => {
    return prisma.savedJob.delete({
      where: {
        candidateProfileId_jobId: {
          candidateProfileId,
          jobId,
        },
      },
    });
  },
  deleteJob: (jobId: string) => {
    return prisma.job.delete({
      where: { id: jobId },
    });
  },
};
