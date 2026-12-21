
import { Request, Response, NextFunction } from "express";
import { AppError } from "../common/errors/app-error.js";

export class NotFoundMiddleware {
  handle(
    req: Request,
    _res: Response,
    next: NextFunction,
  ): void {
    next(
      new AppError(
        `Route ${req.method} ${req.originalUrl} not found`,
        404,
        "ROUTE_NOT_FOUND",
      ),
    );
  }
}

export const notFoundMiddleware = new NotFoundMiddleware();
