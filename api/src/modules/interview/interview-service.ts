import { AppError } from "../../common/errors/app-error.js";
import { prisma } from "../../common/database/prisma-service.js";
import {
  ApplicationStatus,
  CompanyStatus,
  InterviewStatus,
  NotificationType,
} from "../../generated/prisma/enums.js";
import { interviewRepository } from "./interview-repository.js";
import { ScheduleInterviewInput } from "./interview-validation.js";
import { Prisma } from "../../generated/prisma/client.js";
import { candidateService } from "../candidates/candidate-service.js";
import { notificationService } from "../notifications/notification-service.js";

export const interviewService = {
  scheduleInterviewService: async (
    userId: string,
    data: ScheduleInterviewInput,
  ) => {
    const application = await interviewRepository.findApplicationForInterview(
      data.applicationId,
    );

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
        "You are not authorized to schedule this interview",
        403,
      );
    }

    if (application.status !== ApplicationStatus.SHORTLISTED) {
      throw new AppError(
        "Only shortlisted candidates can be scheduled for an interview",
        400,
      );
    }

    const existingInterview =
      await interviewRepository.findInterviewByApplicationAndRound(
        data.applicationId,
        data.roundNumber,
      );

    if (existingInterview) {
      throw new AppError("This interview round already exists", 409);
    }

    try {
      const scheduled =
        await interviewRepository.scheduleInterviewWithApplicationUpdate({
          applicationId: data.applicationId,
          createdById: userId,
          title: data.title,
          roundNumber: data.roundNumber,
          mode: data.mode,
          scheduledAt: data.scheduledAt,
          durationMinutes: data.durationMinutes,
          meetingUrl: data.meetingUrl,
          location: data.location,
        });

      const applicationRecipient = await prisma.application.findUnique({
        where: { id: data.applicationId },
        select: { candidateProfile: { select: { userId: true } } },
      });

      if (applicationRecipient?.candidateProfile) {
        await notificationService.sendNotificationService({
          userId: applicationRecipient.candidateProfile.userId,
          type: NotificationType.INTERVIEW_SCHEDULED,
          title: "Interview scheduled",
          message: "An interview has been scheduled.",
          data: { entityType: "INTERVIEW", entityId: scheduled.id },
        });
      }

      return scheduled;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new AppError("This interview round already exists", 409);
      }

      throw error;
    }
  },

  getCompanyInterviewsService: async (
    userId: string,
    companyId: string,
    page: number,
    limit: number,
  ) => {
    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId,
        status: CompanyStatus.ACTIVE,
      },
      select: {
        companyId: true,
      },
    });

    if (!membership) {
      throw new AppError("Active company membership not found", 404);
    }

    const [interviews, total] = await Promise.all([
      interviewRepository.findInterviewsByCompanyId(
        membership.companyId,
        page,
        limit,
      ),
      interviewRepository.countInterviewsByCompanyId(membership.companyId),
    ]);

    return {
      interviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  getMyInterviewsService: async (
    userId: string,
    page: number,
    limit: number,
  ) => {
    const profile = await candidateService.getCandidateProfileService(userId);

    const [interviews, total] = await Promise.all([
      interviewRepository.findInterviewsByCandidateProfileId(
        profile.id,
        page,
        limit,
      ),
      interviewRepository.countInterviewsByCandidateProfileId(profile.id),
    ]);

    return {
      interviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  rescheduleInterviewService: async (
    userId: string,
    interviewId: string,
    scheduledAt: Date,
  ) => {
    const interview = await interviewRepository.findInterviewById(interviewId);

    if (!interview) {
      throw new AppError("Interview not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: interview.application.job.companyId,
        status: CompanyStatus.ACTIVE,
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to manage this interview",
        403,
      );
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new AppError("Only scheduled interviews can be rescheduled", 400);
    }

    const rescheduled = await interviewRepository.rescheduleInterview(
      interviewId,
      scheduledAt,
    );

    const applicationRecipient = await prisma.application.findUnique({
      where: { id: interview.application.id },
      select: {
        candidateProfile: { select: { userId: true } },
        job: { select: { title: true } },
      },
    });

    if (applicationRecipient?.candidateProfile) {
      await notificationService.sendNotificationService({
        userId: applicationRecipient.candidateProfile.userId,
        type: NotificationType.INTERVIEW_RESCHEDULED,
        title: "Interview rescheduled",
        message: `Your interview for ${applicationRecipient.job.title} has been rescheduled.`,
        data: { entityType: "INTERVIEW", entityId: interview.id },
      });
    }

    return rescheduled;
  },

  cancelInterviewService: async (userId: string, interviewId: string) => {
    const interview = await interviewRepository.findInterviewById(interviewId);

    if (!interview) {
      throw new AppError("Interview not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: interview.application.job.companyId,
        status: CompanyStatus.ACTIVE,
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to manage this interview",
        403,
      );
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new AppError("Only scheduled interviews can be cancelled", 400);
    }

    const cancelled = interviewRepository.cancelInterview(interviewId);
    const application = await prisma.application.findUnique({
      where: { id: interview.application.id },
      select: {
        candidateProfile: { select: { userId: true } },
        job: { select: { title: true } },
      },
    });

    if (application?.candidateProfile) {
      await notificationService.sendNotificationService({
        userId: application.candidateProfile.userId,
        type: NotificationType.INTERVIEW_CANCELLED,
        title: "Interview cancelled",
        message: `Your interview for ${application.job.title} has been cancelled.`,
        data: { entityType: "INTERVIEW", entityId: interview.id },
      });
    }

    return cancelled;
  },

  completeInterviewService: async (
    userId: string,
    interviewId: string,
    feedback: string,
  ) => {
    const interview = await interviewRepository.findInterviewById(interviewId);

    if (!interview) {
      throw new AppError("Interview not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: interview.application.job.companyId,
        status: CompanyStatus.ACTIVE,
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to manage this interview",
        403,
      );
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new AppError("Only scheduled interviews can be cancelled", 400);
    }

    const applicationRecipient = await prisma.application.findUnique({
      where: { id: interview.application.id },
      select: {
        candidateProfile: { select: { userId: true } },
        job: { select: { title: true } },
      },
    });

    const completed = interviewRepository.completeInterview(
      interviewId,
      feedback,
    );
    if (applicationRecipient?.candidateProfile) {
      await notificationService.sendNotificationService({
        userId: applicationRecipient.candidateProfile.userId,
        type: NotificationType.INTERVIEW_COMPLETED,
        title: "Interview completed",
        message: `Your interview for ${applicationRecipient.job.title} has been completed.`,
        data: { entityType: "INTERVIEW", entityId: interview.id },
      });
    }

    return completed;
  },

  markInterviewNoShowService: async (userId: string, interviewId: string) => {
    const interview = await interviewRepository.findInterviewById(interviewId);

    if (!interview) {
      throw new AppError("Interview not found", 404);
    }

    const membership = await prisma.companyMember.findFirst({
      where: {
        userId,
        companyId: interview.application.job.companyId,
        status: CompanyStatus.ACTIVE,
      },
    });

    if (!membership) {
      throw new AppError(
        "You are not authorized to manage this interview",
        403,
      );
    }

    if (
      interview.status !== InterviewStatus.SCHEDULED &&
      interview.status !== InterviewStatus.RESCHEDULED
    ) {
      throw new AppError("Only scheduled interviews can be cancelled", 400);
    }

    const markedInterview =
      await interviewRepository.markInterviewNoShow(interviewId);

    const applicationRecipient = await prisma.application.findUnique({
      where: { id: interview.application.id },
      select: {
        candidateProfile: { select: { userId: true } },
        job: { select: { title: true } },
      },
    });

    if (applicationRecipient?.candidateProfile) {
      await notificationService.sendNotificationService({
        userId: applicationRecipient.candidateProfile.userId,
        type: NotificationType.INTERVIEW_NO_SHOW,
        title: "Interview marked as no-show",
        message: `Your interview for ${applicationRecipient.job.title} was marked as no-show.`,
        data: { entityType: "INTERVIEW", entityId: interview.id },
      });
    }

    return markedInterview;
  },
};
