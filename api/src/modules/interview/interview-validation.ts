import { z } from "zod";
import { InterviewMode } from "../../generated/prisma/enums.js";

export const scheduleInterviewSchema = z
  .object({
    applicationId: z.uuid(),
    title: z.string().trim().min(2).max(150),
    roundNumber: z.number().int().min(1),
    mode: z.enum(InterviewMode),
    scheduledAt: z.coerce.date(),
    durationMinutes: z.number().int().min(15).max(480),
    meetingUrl: z.url().optional(),
    location: z.string().trim().min(2).max(255).optional(),
  })
  .refine((data) => data.scheduledAt > new Date(), {
    message: "Interview date must be in the future",
    path: ["scheduledAt"],
  })
  .refine(
    (data) => {
      if (data.mode === InterviewMode.ONLINE) {
        return !!data.meetingUrl;
      }

      return !!data.location;
    },
    {
      message:
        "Meeting URL is required for online interviews and location for onsite interviews",
      path: ["mode"],
    },
  );

export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;

export const getCompanyInterviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  companyId: z.uuid(),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export type GetCompanyInterviewsQuery = z.infer<
  typeof getCompanyInterviewsQuerySchema
>;

export const rescheduleInterviewSchema = z.object({
  scheduledAt: z.coerce.date().refine(
    (date) => date > new Date(),
    {
      message: "Interview date must be in the future",
    },
  ),
});

export type RescheduleInterviewInput = z.infer<
  typeof rescheduleInterviewSchema
>;

export const completeInterviewSchema = z.object({
  feedback: z.string().trim().min(2).max(5000),
});

export type CompleteInterviewInput = z.infer<
  typeof completeInterviewSchema
>;
