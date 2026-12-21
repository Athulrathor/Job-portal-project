
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { notFoundMiddleware } from "./middlewares/not-found-middleware.js";
import { errorMiddleware } from "./middlewares/error-middleware.js";
import cookieParser from "cookie-parser";

// Routers
import authRouter from "./modules/auth/auth-routes.js";
import storageRouter from "./common/storage/storage-routes.js";
import candidateRouter from "./modules/candidates/candidate-routes.js";
import companyRouter from "./modules/companies/company-routes.js";
import adminRouter from "./modules/admin/admin-routes.js";
import jobsRouter from "./modules/jobs/job-routes.js";
import applicationRouter from "./modules/applications/application-routes.js";
import interviewRouter from "./modules/interview/interview-routes.js";
import notificationRouter from "./modules/notifications/notification-routes.js";
import chatRouter from "./modules/chat/chat-routes.js";
import reelsRouter from "./modules/reels/reel-routes.js";

// server
const app = express();

// security headers
app.use(helmet());

// cors
app.use(
  cors({
    origin: env.CLIENT_URL?.split(",") ?? [],
    credentials: true,
  }),
);

// Cookie parser
app.use(cookieParser())

// body parser
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/candidate", candidateRouter);
app.use("/api/v1/company", companyRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/job", jobsRouter);
app.use("/api/v1/application", applicationRouter);
app.use("api/v1/interview", interviewRouter);
app.use("api/v1/notification", notificationRouter);
app.use("api/v1/chat", chatRouter);
app.use("api/v1/reel", reelsRouter);

app.use("/api/v1/storage", storageRouter);

// 404 handler
app.use(notFoundMiddleware.handle.bind(notFoundMiddleware));

// Global error handler (must be last)
app.use(errorMiddleware.handle.bind(errorMiddleware));

export default app;
