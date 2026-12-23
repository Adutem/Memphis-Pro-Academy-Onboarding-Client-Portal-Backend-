import { createLogger, format, transports } from "winston";

// ANSI colors, written by hand: chalk 6 is ESM-only and cannot be require()d on older Node runtimes (Vercel)
const COLORS = { red: 31, green: 32, yellow: 33, cyan: 36 } as const;
const paint = (color: keyof typeof COLORS, text: string) => `\u001b[${COLORS[color]}m${text}\u001b[39m`;

const colorize = format.printf(({ level, message, timestamp }) => {
  const color = level === "error" ? "red" : level === "warn" ? "yellow" : level === "info" ? "green" : "cyan";
  return `${timestamp} [${paint(color, level)}]: ${paint(color, String(message))}`;
});

const logger = createLogger({
  level: "debug",
  format: format.combine(format.timestamp(), format.simple()),
  transports: [new transports.Console({ format: format.combine(format.timestamp(), colorize) })],
});

/**
 * Never pass request bodies to the logger: intake submissions contain SSNs and credit monitoring logins.
 */
export abstract class AppLogger {
  private static joinLogs = (...args: any[]) =>
    args.map((arg) => (typeof arg === "string" ? arg : JSON.stringify(arg, null, 2))).join(" ");

  public static error(...args: any[]) {
    logger.error(this.joinLogs(...args));
  }

  public static warn(...args: any[]) {
    logger.warn(this.joinLogs(...args));
  }

  public static info(...args: any[]) {
    logger.info(this.joinLogs(...args));
  }

  public static debug(...args: any[]) {
    logger.debug(this.joinLogs(...args));
  }
}
