import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase,disconnectDatabase } from "./common/database/prisma-service.js";
import { log,error as loggerError,warn } from "./common/logger/logger-service.js";

const startServer = async (): Promise<void> => {
  try {
    await connectDatabase();

    const server = app.listen(env.PORT,"0.0.0.0", () => {
      log(`Server running on port ${env.PORT}`, "Server");
    });

    const shutdown = async (signal: string): Promise<void> => {
      warn(`${signal} received. Shutting down...`, "Server");

      server.close(async () => {
        await disconnectDatabase();
        log("Database disconnected", "Database");
        process.exit(0);
      });
    };

    process.on("SIGINT", () => void shutdown("SIGINT"));
    process.on("SIGTERM", () => void shutdown("SIGTERM"));
  } catch (error) {
    loggerError("Application startup failed", error, "Server");
    await disconnectDatabase();
    process.exit(1);
  }
};

void startServer();