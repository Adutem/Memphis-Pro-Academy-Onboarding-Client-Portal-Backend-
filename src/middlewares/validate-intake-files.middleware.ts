import { NextFunction, Request, Response } from "express";
import { config } from "@/config";
import { INTAKE_FILE_FIELDS, IntakeFileField } from "@/constants";
import { throwBadRequestError, throwPayloadTooLargeError } from "@/helpers";

/** Every document field needs at least one file, and the email must stay under the mailbox size limit. */
export const validateIntakeFiles = (req: Request, _res: Response, next: NextFunction) => {
  const files = (req.files ?? {}) as Partial<Record<IntakeFileField, Express.Multer.File[]>>;
  let totalBytes = 0;

  for (const field of Object.keys(INTAKE_FILE_FIELDS) as IntakeFileField[]) {
    const uploaded = files[field] ?? [];
    if (!uploaded.length) throwBadRequestError(`Please upload your ${INTAKE_FILE_FIELDS[field].label}`);
    totalBytes += uploaded.reduce((sum, file) => sum + file.size, 0);
  }

  const maxTotalMb = config.intake.maxTotalUploadMb;
  if (totalBytes > maxTotalMb * 1024 * 1024) {
    throwPayloadTooLargeError(
      `Your files are too large. Keep the total under ${maxTotalMb} MB.`,
    );
  }

  next();
};
