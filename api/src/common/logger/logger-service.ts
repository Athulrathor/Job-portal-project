
// export class LoggerService {
  const colors = {
    reset: "\x1b[0m",
    gray: "\x1b[90m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    red: "\x1b[31m",
    cyan: "\x1b[36m",
    bold: "\x1b[1m",
  };

  export function log(message: string, context?: string): void {
    console.log(format("INFO", message, context, colors.green));
  }

  export function warn(message: string, context?: string): void {
    console.warn(format("WARN", message, context, colors.yellow));
  }

  export function error(message: string, error?: unknown, context?: string): void {
    console.error(
      format("ERROR", message, context, colors.red),
      error instanceof Error ? error.stack : error ?? "",
    );
  }

  export function debug(message: string, context?: string): void {
    if (process.env.NODE_ENV === "development") {
      console.debug(format("DEBUG", message, context, colors.cyan));
    }
  }

  const format =(
    level: string,
    message: string,
    context?: string,
    color: string = colors.gray,
  ): string => {
    const timestamp = new Date().toISOString();

    return `${colors.gray}${timestamp}${colors.reset} ${color}${colors.bold}[${level}]${colors.reset} ${colors.gray}${context ? `[${context}]` : ""}${colors.reset} ${message}`;
  }

