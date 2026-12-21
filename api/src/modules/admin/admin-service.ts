import {
  AccountStatus,
  AuditAction,
  ReportStatus,
  type Prisma,
} from "../../generated/prisma/client.js";
import { AppError } from "../../common/errors/app-error.js";
import { adminRepository } from "./admin-repository.js";
import {
  type GetAuditLogsQuery,
  type GetReportsQuery,
  type GetUsersQuery,
  type UpdateReportStatusInput,
  type UpdateUserRoleInput,
} from "./admin-validation.js";

export const AdminServices = {
  createAuditLog: (
    actorId: string,
    action: AuditAction,
    targetType: string,
    targetId: string,
    description: string,
  ) =>
    adminRepository.createAuditLog({
      actorId,
      action,
      targetType,
      targetId,
      description,
    }),

  // Dashboard
  getDashboardStatsService: () => adminRepository.getDashboardStats(),

  // Users
  getUsersService: async (query: GetUsersQuery) => {
    const { page, limit, search, role } = query;

    const where: Prisma.UserWhereInput = {
      ...(role && { role }),
      ...(search && {
        OR: [
          { mobileNumber: { contains: search, mode: "insensitive" } },
          {
            candidateProfile: {
              is: {
                fullName: { contains: search, mode: "insensitive" },
              },
            },
          },
        ],
      }),
    };

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      adminRepository.getUsers({ where, skip, take: limit }),
      adminRepository.countUsers(where),
    ]);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  createSkillService: async (name: string) => {
    const normalizedName = name.trim();

    if (!normalizedName) {
      throw new AppError("Skill name is required", 400);
    }

    return adminRepository.createSkill(normalizedName);
  },

  updateUserRoleService: async (
    adminId: string,
    userId: string,
    data: UpdateUserRoleInput,
  ) => {
    const user = await adminRepository.findUserById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.role === data.role) {
      throw new AppError("User already has this role", 400);
    }

    const updatedUser = await adminRepository.updateUserRole(userId, data.role);

    await AdminServices.createAuditLog(
      adminId,
      AuditAction.USER_ROLE_CHANGED,
      "USER",
      userId,
      `User role changed from ${user.role} to ${data.role}`,
    );

    return updatedUser;
  },

  suspendUserService: async (adminId: string, userId: string) => {
    const user = await adminRepository.findUserById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.accountStatus === AccountStatus.SUSPENDED) {
      throw new AppError("User is already suspended", 400);
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new AppError("Only active users can be suspended", 400);
    }

    const updatedUser = await adminRepository.updateUserAccountStatus(
      userId,
      AccountStatus.SUSPENDED,
    );

    await AdminServices.createAuditLog(
      adminId,
      AuditAction.USER_SUSPENDED,
      "USER",
      userId,
      "User account suspended by admin",
    );

    return updatedUser;
  },

  restoreUserService: async (adminId: string, userId: string) => {
    const user = await adminRepository.findUserById(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.accountStatus !== AccountStatus.SUSPENDED) {
      throw new AppError("Only suspended users can be restored", 400);
    }

    const updatedUser = await adminRepository.updateUserAccountStatus(
      userId,
      AccountStatus.ACTIVE,
    );

    await AdminServices.createAuditLog(
      adminId,
      AuditAction.USER_RESTORED,
      "USER",
      userId,
      "User account restored by admin",
    );

    return updatedUser;
  },

  // Reports
  getReportsService: async (query: GetReportsQuery) => {
    const { page, limit, status, reason, targetType } = query;

    const where: Prisma.ReportWhereInput = {
      ...(status && { status }),
      ...(reason && { reason }),
      ...(targetType && { targetType }),
    };

    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      adminRepository.getReports({ where, skip, take: limit }),
      adminRepository.countReports(where),
    ]);

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  updateReportStatusService: async (
    _adminId: string,
    reportId: string,
    data: UpdateReportStatusInput,
  ) => {
    const report = await adminRepository.findReportById(reportId);

    if (!report) {
      throw new AppError("Report not found", 404);
    }

    if (
      report.status === ReportStatus.RESOLVED ||
      report.status === ReportStatus.DISMISSED
    ) {
      throw new AppError("Report has already been closed", 400);
    }

    const updatedReport = await adminRepository.updateReportStatus(reportId, {
      status: data.status,
      reviewedAt:
        data.status === ReportStatus.RESOLVED ||
        data.status === ReportStatus.DISMISSED
          ? new Date()
          : null,
    });

    return updatedReport;
  },

  // Audit logs
  getAuditLogsService: async (query: GetAuditLogsQuery) => {
    const { page, limit, action, adminId } = query;

    const where: Prisma.AuditLogWhereInput = {
      ...(action && { action }),
      ...(adminId && { actorId: adminId }),
    };

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      adminRepository.getAuditLogs({ where, skip, take: limit }),
      adminRepository.countAuditLogs(where),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },
};
