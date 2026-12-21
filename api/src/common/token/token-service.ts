import jwt, { type SignOptions } from "jsonwebtoken";
import { randomUUID, createHash } from "node:crypto";

import { UserRole } from "../../generated/prisma/enums.js";
import { env } from "../../config/env.js";
import { AppError } from "../errors/app-error.js";

export interface AccessTokenPayload {
  sub: string;
  role: UserRole;
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: "refresh";
}

const accessSecret = env.ACCESS_TOKEN_SECRET;
const accessExpiresIn = env.ACCESS_TOKEN_EXPIRY as SignOptions["expiresIn"];

const refreshSecret = env.REFRESH_TOKEN_SECRET;
const refreshExpiresIn = env.REFRESH_TOKEN_EXPIRY as SignOptions["expiresIn"];

if (!accessSecret || !accessExpiresIn) {
  throw new AppError("JWT configuration is missing",401);
}

if (!refreshSecret || !refreshExpiresIn) {
  throw new AppError("JWT refresh configuration is missing",401);
}

export const generateAccessToken = (user: {
  id: string;
  role: UserRole;
}): string => {
  const payload: AccessTokenPayload = {
    sub: user.id,
    role: user.role,
  };

  return jwt.sign(payload, accessSecret, {
    expiresIn: accessExpiresIn,
    algorithm: "HS256",
  });
};

export const verifyAccessToken = (
  token: string,
): AccessTokenPayload => {
  try {
    const payload = jwt.verify(token, accessSecret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !Object.values(UserRole).includes(payload.role as UserRole)
    ) {
      throw new AppError("Invalid token payload",401);
    }

    return {
      sub: payload.sub,
      role: payload.role as UserRole,
    };
  } catch {
    throw new AppError("Invalid or expired access token", 401);
  }
};

export const generateRefreshToken = (userId: string) => {
  const jti = randomUUID();

  const token = jwt.sign(
    {
      sub: userId,
      jti,
      type: "refresh",
    },
    refreshSecret,
    {
      expiresIn: refreshExpiresIn,
      algorithm: "HS256",
    },
  );

  const decoded = jwt.decode(token);

  if (!decoded || typeof decoded === "string" || !decoded.exp) {
    throw new AppError("Unable to generate refresh token", 500);
  }

  return {
    token,
    tokenHash: hashRefreshToken(token),
    jti,
    expiresAt: new Date(decoded.exp * 1000),
  };
};

export const verifyRefreshToken = (
  token: string,
): RefreshTokenPayload => {
  try {
    const payload = jwt.verify(token, refreshSecret, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      typeof payload.jti !== "string" ||
      payload.type !== "refresh"
    ) {
      throw new AppError("Invalid refresh token payload",401);
    }

    return {
      sub: payload.sub,
      jti: payload.jti,
      type: "refresh",
    };
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }
};

export const hashRefreshToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};