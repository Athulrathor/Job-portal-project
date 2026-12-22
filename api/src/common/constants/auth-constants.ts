export const OTP_CONFIG = {
  LENGTH: 6,
  EXPIRY_SECONDS: 300,
  RESEND_COOLDOWN_SECONDS: 30,
  MAX_ATTEMPTS: 5,
} as const;

export const REFRESH_COOKIE_NAME = "refreshToken";

export const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "none" as const,
  path: "/api/v1/auth",
  maxAge: 30 * 24 * 60 * 60 * 1000,
};

// export const ACCESS_COOKIE_NAME = "refreshToken";

// export const ACCESS_COOKIE_OPTIONS = {
//   httpOnly: true,
//   secure: process.env.NODE_ENV === "production",
//   sameSite: "lax" as const,
//   path: "/api/v1/auth",
//   maxAge:  15 * 60 * 1000,
// };