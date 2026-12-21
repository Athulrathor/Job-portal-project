import { prisma } from "../../common/database/prisma-service.js";
import { AppError } from "../../common/errors/app-error.js";
import {
  ApplicationStatus,
  InterviewMode,
  InterviewStatus,
} from "../../generated/prisma/enums.js";

export const interviewRepository = {
  createInterview: (data: {
    applicationId: string;
    createdById: string;
    title: string;
    roundNumber: number;
    mode: InterviewMode;
    scheduledAt: Date;
    durationMinutes: number;
    meetingUrl?: string;
    location?: string;
  }) => {
    return prisma.interview.create({
      data,
    });
  },

  findInterviewById: (interviewId: string) => {
    return prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        application: {
          select: {
            id: true,
            job: {
              select: {
                companyId: true,
              },
            },
          },
        },
      },
    });
  },

  findApplicationForInterview: (applicationId: string) => {
    return prisma.application.findUnique({
      where: { id: applicationId },
      select: {
        id: true,
        status: true,
        job: {
          select: {
            id: true,
            companyId: true,
          },
        },
      },
    });
  },

  findInterviewByApplicationAndRound: (
    applicationId: string,
    roundNumber: number,
  ) => {
    return prisma.interview.findFirst({
      where: {
        applicationId,
        roundNumber,
      },
    });
  },

  findInterviewsByCompanyId: (
    companyId: string,
    page: number,
    limit: number,
  ) => {
    return prisma.interview.findMany({
      where: {
        application: {
          job: {
            companyId,
          },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        scheduledAt: "desc",
      },
      include: {
        application: {
          include: {
            candidateProfile: {
              select: {
                id: true,
                fullName: true,
                profileImageUrl: true,
              },
            },
            job: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });
  },

  countInterviewsByCompanyId: (companyId: string) => {
    return prisma.interview.count({
      where: {
        application: {
          job: {
            companyId,
          },
        },
      },
    });
  },

  findInterviewsByCandidateProfileId: (
    candidateProfileId: string,
    page: number,
    limit: number,
  ) => {
    return prisma.interview.findMany({
      where: {
        application: {
          candidateProfileId,
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        scheduledAt: "desc",
      },
      include: {
        application: {
          include: {
            job: {
              select: {
                id: true,
                title: true,
                company: {
                  select: {
                    id: true,
                    name: true,
                    logoUrl: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  },

  countInterviewsByCandidateProfileId: (candidateProfileId: string) => {
    return prisma.interview.count({
      where: {
        application: {
          candidateProfileId,
        },
      },
    });
  },

  rescheduleInterview: (interviewId: string, scheduledAt: Date) => {
    return prisma.interview.update({
      where: { id: interviewId },
      data: {
        scheduledAt,
        status: InterviewStatus.RESCHEDULED,
      },
    });
  },

  scheduleInterviewWithApplicationUpdate: (data: {
    applicationId: string;
    createdById: string;
    title: string;
    roundNumber: number;
    mode: InterviewMode;
    scheduledAt: Date;
    durationMinutes: number;
    meetingUrl?: string;
    location?: string;
  }) => {
    return prisma.$transaction(async (tx) => {
      const application = await tx.application.findUniqueOrThrow({
        where: { id: data.applicationId },
        select: { status: true },
      });

      if (
        application.status !== ApplicationStatus.SHORTLISTED &&
        application.status !== ApplicationStatus.INTERVIEW
      ) {
        throw new AppError(
          "Application status has changed. Please refresh and try again.",
          409,
        );
      }

      const interview = await tx.interview.create({
        data: {
          applicationId: data.applicationId,
          createdById: data.createdById,
          title: data.title,
          roundNumber: data.roundNumber,
          mode: data.mode,
          scheduledAt: data.scheduledAt,
          durationMinutes: data.durationMinutes,
          meetingUrl: data.meetingUrl,
          location: data.location,
        },
      });

      if (application.status === ApplicationStatus.SHORTLISTED) {
        await tx.application.update({
          where: { id: data.applicationId },
          data: {
            status: ApplicationStatus.INTERVIEW,
            statusUpdatedAt: new Date(),
          },
        });

        await tx.applicationStatusHistory.create({
          data: {
            applicationId: data.applicationId,
            oldStatus: ApplicationStatus.SHORTLISTED,
            newStatus: ApplicationStatus.INTERVIEW,
            changedById: data.createdById,
          },
        });
      }

      return interview;
    });
  },

  cancelInterview: (interviewId: string) => {
    return prisma.interview.update({
      where: { id: interviewId },
      data: {
        status: InterviewStatus.CANCELLED,
      },
    });
  },

  completeInterview: (interviewId: string, feedback: string) => {
    return prisma.interview.update({
      where: { id: interviewId },
      data: {
        status: InterviewStatus.COMPLETED,
        feedback,
      },
    });
  },

  markInterviewNoShow: (interviewId: string) => {
    return prisma.interview.update({
      where: { id: interviewId },
      data: {
        status: InterviewStatus.NO_SHOW,
      },
    });
  },
};
