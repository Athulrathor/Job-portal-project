import { prisma } from "../../common/database/prisma-service.js";
import { ApplicationStatus, Prisma } from "../../generated/prisma/client.js";

export const applicationRepository = {
  createApplication: (data: {
    candidateProfileId: string;
    jobId: string;
    resumeId: string | null;
    resumeSnapshot: Prisma.InputJsonValue;
    coverLetter?: string;
  }) => {
    return prisma.application.create({
      data: {
        candidateProfileId: data.candidateProfileId,
        jobId: data.jobId,
        resumeId: data.resumeId,
        resumeSnapshot: data.resumeSnapshot,
        coverLetter: data.coverLetter,
      },
    });
  },

  createApplicationStatusHistory: async (
    tx: Prisma.TransactionClient,
    data: {
      applicationId: string;
      oldStatus: ApplicationStatus | null;
      newStatus: ApplicationStatus;
      changedById: string;
      createdById: string;
    },
  ) => {
    const applicationStatusHistory = await tx.applicationStatusHistory.create({
      data,
    });

    await tx.conversation.create({
      data: {
        applicationId: data.applicationId,
        participants: {
          create: [
            { userId: data.changedById }, // Candidate
            { userId: data.createdById }, // Job creator HR
          ],
        },
      },
    });

    return applicationStatusHistory;
  },

  createApplicationWithHistory: (data: {
    candidateProfileId: string;
    jobId: string;
    resumeId: string | null;
    resumeSnapshot: Prisma.InputJsonValue;
    coverLetter?: string;
    changedById: string;
    createdById: string;
  }) => {
    return prisma.$transaction(async (tx) => {
      const application = await tx.application.create({
        data: {
          candidateProfileId: data.candidateProfileId,
          jobId: data.jobId,
          resumeId: data.resumeId,
          resumeSnapshot: data.resumeSnapshot,
          coverLetter: data.coverLetter,
        },
      });

      await applicationRepository.createApplicationStatusHistory(tx, {
        applicationId: application.id,
        oldStatus: null,
        newStatus: ApplicationStatus.APPLIED,
        changedById: data.changedById,
        createdById: data.createdById,
      });

      return application;
    });
  },

  findCandidateProfileByUserId: (userId: string) => {
    return prisma.candidateProfile.findUnique({
      where: { userId },
      select: {
        id: true,
      },
    });
  },

  findApplicationsByCandidateProfileId: (
    candidateProfileId: string,
    page: number,
    limit: number,
  ) => {
    return prisma.application.findMany({
      where: { candidateProfileId },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { appliedAt: "desc" },
      include: {
        job: {
          id: true,
          title: true,
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
          },
        },
        candidateProfile: true,
      },
    });
  },

  findCandidateApplication: (
    applicationId: string,
    candidateProfileId: string,
  ) => {
    return prisma.application.findFirst({
      where: {
        id: applicationId,
        candidateProfileId,
      },
      select: {
        id: true,
      },
    });
  },

  findApplicationStatusHistory: (applicationId: string) => {
    return prisma.applicationStatusHistory.findMany({
      where: { applicationId },
      orderBy: { createdAt: "asc" },
      include: {
        changedBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  countApplicationsByCandidateProfileId: (candidateProfileId: string) => {
    return prisma.application.count({
      where: { candidateProfileId },
    });
  },

  countApplicationsByJobId: (jobId: string, status?: ApplicationStatus) => {
    return prisma.application.count({
      where: {
        jobId,
        ...(status && { status }),
      },
    });
  },

  findApplicationsByJobId: (
    jobId: string,
    page: number,
    limit: number,
    status?: ApplicationStatus,
  ) => {
    return prisma.application.findMany({
      where: {
        jobId,
        ...(status && { status }),
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { appliedAt: "desc" },
      include: {
        candidateProfile: {
          select: {
            id: true,
            fullName: true,
            headline: true,
            bio: true,
            location: true,
            profileImageUrl: true,
            experienceYears: true,
            expectedSalary: true,
            education: true,
            candidateSkills: {
              include: {
                skill: true,
              },
            },
          },
        },
      },
    });
  },

  findApplicationById: (applicationId: string) => {
    return prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        job: {
          select: {
            id: true,
            companyId: true,
          },
        },
      },
    });
  },

  findApplicationDetails: (
    applicationId: string,
    candidateProfileId: string,
  ) => {
    return prisma.application.findFirst({
      where: {
        id: applicationId,
        candidateProfileId,
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
            skills: true,
          },
        },
      },
    });
  },

  findApplicationDetailsForHR: (applicationId: string) => {
    return prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        candidateProfile: {
          include: {
            education: true,
            candidateSkills: {
              include: {
                skill: true,
              },
            },
          },
        },
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                logoUrl: true,
              },
            },
            skills: true,
          },
        },
      },
    });
  },

  updateApplicationStatus: (
    applicationId: string,
    status: ApplicationStatus,
    changedById: string,
  ) => {
    return prisma.$transaction(async (tx) => {
      const application = await tx.application.findUniqueOrThrow({
        where: { id: applicationId },
        select: { status: true },
      });

      const updatedApplication = await tx.application.update({
        where: { id: applicationId },
        data: {
          status,
          statusUpdatedAt: new Date(),
        },
      });

      await tx.applicationStatusHistory.create({
        data: {
          applicationId,
          oldStatus: application.status,
          newStatus: status,
          changedById,
        },
      });

      return updatedApplication;
    });
  },

  withdrawApplication: (applicationId: string, changedById: string) => {
    return prisma.$transaction(async (tx) => {
      const application = await tx.application.findUniqueOrThrow({
        where: { id: applicationId },
        select: { status: true },
      });

      const updatedApplication = await tx.application.update({
        where: { id: applicationId },
        data: {
          status: ApplicationStatus.WITHDRAWN,
          statusUpdatedAt: new Date(),
        },
      });

      await tx.applicationStatusHistory.create({
        data: {
          applicationId,
          oldStatus: application.status,
          newStatus: ApplicationStatus.WITHDRAWN,
          changedById,
        },
      });

      return updatedApplication;
    });
  },
};
