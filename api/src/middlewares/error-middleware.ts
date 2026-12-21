import { Request, Response, NextFunction } from "express";
import { AppError } from "../common/errors/app-error.js";
import { error as loggerError } from "../common/logger/logger-service.js";
import { env } from "../config/env.js";
import { ZodError } from "zod";

export class ErrorMiddleware {
  handle(
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
  ): void {
    const isOperational = error instanceof AppError;

    const statusCode = isOperational ? error.statusCode : 500;
    const code = isOperational ? error.code : "INTERNAL_SERVER_ERROR";

    const message = isOperational ? error.message : "Something went wrong";

    if (!isOperational) {
      loggerError("Unexpected application error", error, "ErrorMiddleware");
    }

    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request data",
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
      });
      return;
    }

    res.status(statusCode).json({
      success: false,
      error: {
        code,
        message,
        ...(env.NODE_ENV === "development" && error instanceof Error
          ? { stack: error.stack }
          : {}),
      },
    });
  }
}

export const errorMiddleware = new ErrorMiddleware();
