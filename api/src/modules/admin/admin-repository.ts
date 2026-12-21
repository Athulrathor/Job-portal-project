import { prisma } from "../../common/database/prisma-service.js";
import {
  AccountStatus,
  JobStatus,
  Prisma,
  PrismaClient,
  ReelStatus,
  ReportStatus,
  VerificationStatus,
} from "../../generated/prisma/client.js";

export const adminRepository = {
  getDashboardStats: async () => {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalCompanies,
      pendingCompanies,
      totalJobs,
      publishedJobs,
      totalReports,
      pendingReports,
      publishedReels,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: { accountStatus: AccountStatus.ACTIVE },
      }),
      prisma.user.count({
        where: { accountStatus: AccountStatus.SUSPENDED },
      }),
      prisma.company.count({
        where: { deletedAt: null },
      }),
      prisma.company.count({
        where: {
          verificationStatus: VerificationStatus.PENDING,
          deletedAt: null,
        },
      }),
      prisma.job.count(),
      prisma.job.count({
        where: { status: JobStatus.PUBLISHED },
      }),
      prisma.report.count(),
      prisma.report.count({
        where: { status: ReportStatus.PENDING },
      }),
      prisma.reel.count({
        where: { status: ReelStatus.PUBLISHED },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalCompanies,
      pendingCompanies,
      totalJobs,
      publishedJobs,
      totalReports,
      pendingReports,
      publishedReels,
    };
  },

  createSkill: (name: string) =>
    prisma.skill.create({
      data: { name },
    }),

  // User management
  getUsers: (params: {
    skip: number;
    take: number;
    where: Prisma.UserWhereInput;
  }) =>
    prisma.user.findMany({
      where: params.where,
      select: {
        id: true,
        mobileNumber: true,
        role: true,
        accountStatus: true,
        mobileVerifiedAt: true,
        lastLoginAt: true,
        createdAt: true,
        candidateProfile: {
          select: {
            fullName: true,
          },
        },
        companyMemberships: {
          select: {
            role: true,
            status: true,
            company: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
    }),

  countUsers: (where: Prisma.UserWhereInput) => prisma.user.count({ where }),

  findUserById: (userId: string) =>
    prisma.user.findUnique({
      where: { id: userId },
    }),

  updateUserRole: (userId: string, role: Prisma.UserUpdateInput["role"]) =>
    prisma.user.update({
      where: { id: userId },
      data: { role },
    }),

  updateUserAccountStatus: (userId: string, accountStatus: AccountStatus) =>
    prisma.user.update({
      where: { id: userId },
      data: { accountStatus },
    }),

  // Report management
  getReports: (params: {
    skip: number;
    take: number;
    where: Prisma.ReportWhereInput;
  }) =>
    prisma.report.findMany({
      where: params.where,
      include: {
        reporter: {
          select: {
            id: true,
            mobileNumber: true,
            role: true,
          },
        },
        reviewer: {
          select: {
            id: true,
            mobileNumber: true,
          },
        },
        moderationActions: true,
      },
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
    }),

  countReports: (where: Prisma.ReportWhereInput) =>
    prisma.report.count({ where }),

  findReportById: (reportId: string) =>
    prisma.report.findUnique({
      where: { id: reportId },
      include: {
        reporter: true,
        reviewer: true,
        moderationActions: true,
      },
    }),

  updateReportStatus: (reportId: string, data: Prisma.ReportUpdateInput) =>
    prisma.report.update({
      where: { id: reportId },
      data,
    }),

  // Moderation
  createModeration: (data: Prisma.ModerationUncheckedCreateInput) =>
    prisma.moderation.create({ data }),

  // Audit logs
  createAuditLog: (data: Prisma.AuditLogUncheckedCreateInput) =>
    prisma.auditLog.create({ data }),

  getAuditLogs: (params: {
    skip: number;
    take: number;
    where: Prisma.AuditLogWhereInput;
  }) =>
    prisma.auditLog.findMany({
      where: params.where,
      include: {
        actor: {
          select: {
            id: true,
            mobileNumber: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
    }),

  countAuditLogs: (where: Prisma.AuditLogWhereInput) =>
    prisma.auditLog.count({ where }),
};
