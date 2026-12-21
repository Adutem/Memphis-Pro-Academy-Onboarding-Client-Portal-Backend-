import { NextFunction, Request, Response } from "express";
import { AppLogger } from "@/utils";

/** Logs method, path, status and duration only. Bodies and query strings can hold personal data. */
export const consoleRequestLogger = () => (req: Request, res: Response, next: NextFunction) => {
  const startedAt = Date.now();
  res.on("finish", () => {
    AppLogger.info(`${req.method} ${req.originalUrl.split("?")[0]} ${res.statusCode} ${Date.now() - startedAt}ms`);
  });
  next();
};
