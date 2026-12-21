import { AuthRepository } from "./auth-repository.js";
import { normalize } from "../../common/phone/phone-service.js";
import {
  generateOtp,
  hashOtp,
  hashRefreshToken,
  verifyOtp,
} from "../../common/crypto/crypto-service.js";
import { sendOtp } from "../../common/sms/sms-service.js";

import { OTP_CONFIG } from "../../common/constants/auth-constants.js";
import { UserRole } from "../../generated/prisma/enums.js";
import { AppError } from "../../common/errors/app-error.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../common/token/token-service.js";

export const AuthService = {
  normalizeMobileNumber(mobileNumber: string): string {
    return normalize(mobileNumber);
  },

  async checkResendCooldown(mobileNumber: string): Promise<void> {
    const activeOtp = await AuthRepository.findLatestOtp(mobileNumber);

    if (!activeOtp) return;

    const elapsedSeconds = (Date.now() - activeOtp.lastSentAt.getTime()) / 1000;

    if (elapsedSeconds < OTP_CONFIG.RESEND_COOLDOWN_SECONDS) {
      throw new AppError("Please wait before requesting another OTP", 429);
    }
  },

  generateOtp(): { otp: string; otpHash: string } {
    const otp = generateOtp();

    const otpHash = hashOtp(otp);

    return { otp, otpHash };
  },

  getOtpExpiry(): Date {
    return new Date(Date.now() + OTP_CONFIG.EXPIRY_SECONDS * 1000);
  },

  async findActiveOtp(mobileNumber: string) {
    const otp = await AuthRepository.findActiveOtp(mobileNumber);

    if (!otp) {
      throw new AppError("OTP is invalid or expired", 400);
    }

    if (otp.attempts >= OTP_CONFIG.MAX_ATTEMPTS) {
      throw new AppError("Maximum OTP attempts exceeded", 429);
    }

    return otp;
  },

  verifyOtpHash(otp: string, otpHash: string): boolean {
    return verifyOtp(otp, otpHash);
  },

  async handleInvalidOtp(otpId: string): Promise<never> {
    await AuthRepository.updateOtpAttempts(otpId);

    throw new AppError("Invalid OTP", 400);
  },

  async issueTokens(user: { id: string; role: UserRole }) {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user.id);

    await AuthRepository.createRefreshToken({
      userId: user.id,
      tokenHash: refreshToken.tokenHash,
      expiresAt: refreshToken.expiresAt,
    });

    return {
      accessToken,
      refreshToken: refreshToken.token,
    };
  },

  async getOnboardingStatus(userId: string) {
    const user = await AuthRepository.getUserOnboardingStatus(userId);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (user.role === UserRole.CANDIDATE) {
      return {
        completed: !!user.candidateProfile,
        nextStep: user.candidateProfile ? "DASHBOARD" : "CREATE_PROFILE",
      };
    }

    return {
      completed: user.companyMemberships.length > 0,
      nextStep:
        user.companyMemberships.length > 0 ? "DASHBOARD" : "COMPANY_ONBOARDING",
      companies: user.companyMemberships,
    };
  },

  async requestOtp(data: { mobileNumber: string; requestedRole: UserRole }) {
    const mobileNumber = this.normalizeMobileNumber(data.mobileNumber);

    await this.checkResendCooldown(mobileNumber);

    const { otp, otpHash } = this.generateOtp();

    const otpRecord = await AuthRepository.createOtp({
      mobileNumber,
      otpHash,
      expiresAt: this.getOtpExpiry(),
      requestedRole: data.requestedRole,
    });

    try {
      await sendOtp(mobileNumber, otp);
    } catch {
      await AuthRepository.consumeOtp(otpRecord.id);

      throw new AppError("Unable to send OTP. Please try again.", 502);
    }

    return {
      message: "OTP sent successfully",
    };
  },

  async verifyOtp(data: { mobileNumber: string; otp: string }) {
    const mobileNumber = this.normalizeMobileNumber(data.mobileNumber);

    const otpRecord = await this.findActiveOtp(mobileNumber);

    if (!this.verifyOtpHash(data.otp, otpRecord.otpHash)) {
      await this.handleInvalidOtp(otpRecord.id);
    }

    const user = await AuthRepository.findUserByMobileNumber(mobileNumber);

    if (user) {
      if (otpRecord.requestedRole !== user.role) {
        throw new AppError(
          "Selected role does not match your registered account",
          403,
        );
      }

      const consumed = await AuthRepository.consumeOtp(otpRecord.id);

      if (!consumed.consumedAt) {
        throw new AppError("OTP is invalid or expired", 400);
      }

      const tokens = await this.issueTokens(user);

      const onboarding = await this.getOnboardingStatus(user.id);

      return {
        user,
        ...tokens,
        onboarding,
      };
    }

    if (!otpRecord.requestedRole) {
      throw new AppError("Account role is missing", 400);
    }

    const allowedRoles: UserRole[] = [UserRole.CANDIDATE, UserRole.HR];

    if (!allowedRoles.includes(otpRecord.requestedRole)) {
      throw new AppError("Invalid account role", 400);
    }

    const newUser = await AuthRepository.createUserAndConsumeOtp(otpRecord.id, {
      mobileNumber,
      role: otpRecord.requestedRole,
    });

    const tokens = await this.issueTokens(newUser);

    return {
      user: newUser,
      ...tokens,
    };
  },

  async refreshTokens(token: string) {
    const payload = verifyRefreshToken(token);
    const tokenHash = hashRefreshToken(token);

    const storedToken = await AuthRepository.findRefreshToken(tokenHash);

    if (
      !storedToken ||
      storedToken.userId !== payload.sub ||
      storedToken.revokedAt ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const user = await AuthRepository.findUserById(payload.sub);

    if (!user) {
      throw new AppError("User not found", 401);
    }

    const accessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user.id);

    await AuthRepository.rotateRefreshToken(storedToken.id, {
      userId: user.id,
      tokenHash: newRefreshToken.tokenHash,
      expiresAt: newRefreshToken.expiresAt,
    });

    return {
      user,
      accessToken,
      refreshToken: newRefreshToken.token,
    };
  },

  async logout(token: string): Promise<void> {
    const tokenHash = hashRefreshToken(token);

    const storedToken = await AuthRepository.findRefreshToken(tokenHash);

    if (!storedToken || storedToken.revokedAt) return;

    await AuthRepository.revokeRefreshToken(storedToken.id);
  },
};
