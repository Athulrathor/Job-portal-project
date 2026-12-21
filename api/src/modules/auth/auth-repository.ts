import { prisma } from "../../common/database/prisma-service.js";
import { AppError } from "../../common/errors/app-error.js";
import { UserRole } from "../../generated/prisma/enums.js";

export const AuthRepository = {
  async createOtp(data: {
    mobileNumber: string;
    otpHash: string;
    expiresAt: Date;
    requestedRole: UserRole;
  }) {
    return prisma.otp.create({
      data: {
        mobileNumber: data.mobileNumber,
        otpHash: data.otpHash,
        expiresAt: data.expiresAt,
        requestedRole: data.requestedRole,
        lastSentAt: new Date(),
      },
    });
  },

  async findActiveOtp(mobileNumber: string) {
    return prisma.otp.findFirst({
      where: {
        mobileNumber,
        expiresAt: {
          gt: new Date(),
        },
        consumedAt: null,
        attempts: { lt: 5 },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  },

  async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  async findLatestOtp(mobileNumber: string) {
    return prisma.otp.findFirst({
      where: { mobileNumber },
      orderBy: { createdAt: "desc" },
    });
  },

  async updateOtpAttempts(id: string) {
    return prisma.otp.update({
      where: { id },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });
  },

  async consumeOtp(id: string) {
    return prisma.otp.update({
      where: {
        id,
        expiresAt: { gt: new Date() },
        consumedAt: null,
        attempts: { lt: 5 },
      },
      data: {
        consumedAt: new Date(),
      },
    });
  },

  async deleteExpiredOtps() {
    return prisma.otp.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  },

  async findUserByMobileNumber(mobileNumber: string) {
    return prisma.user.findUnique({
      where: { mobileNumber },
    });
  },

  async createUser(data: { mobileNumber: string; role: UserRole }) {
    return prisma.user.create({
      data: {
        mobileNumber: data.mobileNumber,
        role: data.role,
        lastLoginAt: new Date(),
      },
    });
  },

  async createUserAndConsumeOtp(
    otpId: string,
    data: {
      mobileNumber: string;
      role: UserRole;
    },
  ) {
    return prisma.$transaction(async (tx) => {
      const result = await tx.otp.updateMany({
        where: {
          id: otpId,
          mobileNumber: data.mobileNumber,
          expiresAt: { gt: new Date() },
          consumedAt: null,
          attempts: { lt: 5 },
        },
        data: {
          consumedAt: new Date(),
        },
      });

      if (result.count !== 1) {
        throw new AppError("OTP is invalid or expired", 400);
      }

      return tx.user.create({
        data: {
          mobileNumber: data.mobileNumber,
          role: data.role,
          mobileVerifiedAt: new Date(),
          lastLoginAt: new Date(),
        },
      });
    });
  },

  async createRefreshToken(data: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return prisma.refreshToken.create({
      data: {
        userId: data.userId,
        tokenHash: data.tokenHash,
        expiresAt: data.expiresAt,
      },
    });
  },

  async findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
  },

  async getUserOnboardingStatus(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        candidateProfile: {
          select: { id: true },
        },
        companyMemberships: {
          where: { status: "ACTIVE" },
          select: {
            id: true,
            companyId: true,
            role: true,
            company: {
              select: {
                id: true,
                name: true,
                verificationStatus: true,
              },
            },
          },
        },
      },
    });
  },

  async revokeRefreshToken(id: string) {
    return prisma.refreshToken.updateMany({
      where: {
        id,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      data: {
        revokedAt: new Date(),
      },
    });
  },

  async rotateRefreshToken(
    oldTokenId: string,
    newToken: {
      userId: string;
      tokenHash: string;
      expiresAt: Date;
    },
  ) {
    return prisma.$transaction(async (tx) => {
      const revoked = await tx.refreshToken.updateMany({
        where: {
          id: oldTokenId,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: {
          revokedAt: new Date(),
        },
      });

      if (revoked.count !== 1) {
        throw new Error("Refresh token is invalid or already used");
      }

      const replacement = await tx.refreshToken.create({
        data: newToken,
      });

      await tx.refreshToken.update({
        where: { id: oldTokenId },
        data: { replacedBy: replacement.id },
      });

      return replacement;
    });
  },
};
