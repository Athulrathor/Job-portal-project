
import { Request, Response, NextFunction } from "express";
import { log } from "../common/logger/logger-service.js";

export class RequestLoggerMiddleware {
  handle(
    req: Request,
    res: Response,
    next: NextFunction,
  ): void {
    const startTime = Date.now();

    res.on("finish", () => {
      const duration = Date.now() - startTime;

      log(
        `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`,
        "HTTP",
      );
    });

    next();
  }
}

export const requestLoggerMiddleware = new RequestLoggerMiddleware();
