import { NextFunction, Request, Response } from "express";
import { ReasonPhrases, StatusCodes } from "http-status-codes";
import { CustomError, CustomErrorInterface } from "@/errors";
import { AppLogger } from "@/utils";
import { INTAKE_FILE_FIELDS, IntakeFileField, MAX_FILE_SIZE_BYTES } from "@/constants";

interface ErrorObject {
  status?: number;
  message?: string;
  code?: string;
}

const hasStatusCode = (error: any): error is CustomErrorInterface =>
  typeof error === "object" && error !== null && "statusCode" in error;

export const errorHandler = (
  err: CustomErrorInterface | any,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const errorObject: ErrorObject = {};

  if (err instanceof CustomError) {
    // Errors without a status code (see `throwServerError`) are 500s whose message is safe to show
    errorObject.status = hasStatusCode(err) ? err.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
    errorObject.message = err.message;
    errorObject.code = err.code;
  }
  if (err?.name === "MulterError") {
    errorObject.status = StatusCodes.UNPROCESSABLE_ENTITY;
    errorObject.message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Each file must be ${MAX_FILE_SIZE_BYTES / 1024 / 1024} MB or smaller`
        : err.code === "LIMIT_UNEXPECTED_FILE" || err.code === "LIMIT_FILE_COUNT"
          ? `You uploaded too many files for ${INTAKE_FILE_FIELDS[err.field as IntakeFileField]?.label ?? "one of the fields"}`
          : err.message;
  }
  if (err?.type === "entity.parse.failed" || err?.name === "SyntaxError") {
    errorObject.status = StatusCodes.BAD_REQUEST;
    errorObject.message = "Invalid request body";
  }
  if (err?.type === "entity.too.large") {
    errorObject.status = StatusCodes.REQUEST_TOO_LONG;
    errorObject.message = "Request body is too large";
  }

  const status = errorObject.status || StatusCodes.INTERNAL_SERVER_ERROR;
  // Only the stack: never log `req.body`, it holds personal data
  if (status >= 500) AppLogger.error(`[HTTP] ${req.method} ${req.originalUrl} :: `, err?.stack ?? err);

  return res.status(status).json({
    success: false,
    status,
    message: errorObject.message || ReasonPhrases.INTERNAL_SERVER_ERROR,
    ...(errorObject.code && { code: errorObject.code }),
  });
};
