
import type { Request, Response } from "express";

import {
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_OPTIONS,
} from "../../common/constants/auth-constants.js";
import { AppError } from "../../common/errors/app-error.js";
import { requestOtpSchema, verifyOtpSchema } from "./auth-validation.js";
import { AuthService } from "./auth-service.js";

export const AuthController = {
  requestOtp: async (req: Request, res: Response) => {
    const data = requestOtpSchema.parse(req.body);

    const result = await AuthService.requestOtp(data);

    return res.status(200).json(result);
  },

  verify: async (req: Request, res: Response) => {
    const data = verifyOtpSchema.parse(req.body);

    const result = await AuthService.verifyOtp(data);

    res.cookie(
      REFRESH_COOKIE_NAME,
      result.refreshToken,
      REFRESH_COOKIE_OPTIONS,
    );

    return res.status(200).json({
      user: result.user,
      accessToken: result.accessToken,
      ...("onboarding" in result ? { onboarding: result.onboarding } : {}),
    });
  },

  refresh: async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!refreshToken) {
      throw new AppError("Refresh token is required", 401);
    }

    const tokens = await AuthService.refreshTokens(refreshToken);

    res.cookie(
      REFRESH_COOKIE_NAME,
      tokens.refreshToken,
      REFRESH_COOKIE_OPTIONS,
    );

    return res.status(200).json({
      user: tokens.user,
      accessToken: tokens.accessToken,
    });
  },

  logout: async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (refreshToken) {
      await AuthService.logout(refreshToken);
    }

    res.clearCookie(REFRESH_COOKIE_NAME, {
      ...REFRESH_COOKIE_OPTIONS,
      maxAge: undefined,
    });

    return res.status(200).json({
      message: "Logged out successfully",
    });
  },
};
