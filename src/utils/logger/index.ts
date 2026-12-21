import { createLogger, format, transports } from "winston";
import chalk from "chalk";

const colorize = format.printf(({ level, message, timestamp }) => {
  const color =
    level === "error" ? "red" : level === "warn" ? "yellow" : level === "info" ? "green" : "cyan";
  return `${timestamp} [${chalk[color](level)}]: ${chalk[color](String(message))}`;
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
