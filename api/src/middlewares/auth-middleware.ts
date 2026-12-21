
import type { Request, RequestHandler } from "express";

import { verifyAccessToken } from "../common/token/token-service.js";
import { AppError } from "../common/errors/app-error.js"

type AuthenticatedRequest = Request & {
  user: {
    id: string;
    role: string;
  };
};

export const authenticate: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new AppError("Access token is required", 401));
  }

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return next(new AppError("Invalid authorization header", 401));
  }

  const payload = verifyAccessToken(match[1]);

  (req as AuthenticatedRequest).user = {
    id: payload.sub,
    role: payload.role,
  };

  next();
};
