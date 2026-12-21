import { NextFunction, Request, Response } from "express";
import { ReasonPhrases } from "http-status-codes";
import { createMethodNotAllowedError } from "@/errors";

const ALLOWED_METHODS = ["GET", "POST", "OPTIONS", "HEAD"];

export const methodChecker = (req: Request, _res: Response, next: NextFunction) => {
  if (!ALLOWED_METHODS.includes(req.method.toUpperCase())) {
    throw createMethodNotAllowedError(ReasonPhrases.METHOD_NOT_ALLOWED);
  }
  next();
};
