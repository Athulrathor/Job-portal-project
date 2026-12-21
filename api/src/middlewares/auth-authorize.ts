import type { Request, RequestHandler } from "express";
import { UserRole } from "../generated/prisma/enums.js";
import { AppError } from "../common/errors/app-error.js";

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    role: UserRole;
  };
};


export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    const user = (req as AuthenticatedRequest).user;

    if (!user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(user.role)) {
      return next(new AppError("You are not authorized", 403));
    }

    next();
  };
};