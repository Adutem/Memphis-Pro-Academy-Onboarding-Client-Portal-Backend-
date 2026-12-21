import multer from "multer";
import path from "path";
import {
  INTAKE_FILE_FIELDS,
  INTAKE_FILE_MIME_TYPES,
  IntakeFileField,
  MAX_FILE_SIZE_BYTES,
} from "@/constants";
import { createUnprocessableEntityError } from "@/errors";

const ALLOWED_EXTENSIONS = [".png", ".jpg", ".jpeg", ".pdf"];
const totalFiles = Object.values(INTAKE_FILE_FIELDS).reduce((sum, { maxCount }) => sum + maxCount, 0);

/**
 * Parses the multipart request. Files stay in memory (nothing is written to disk)
 * because they are only attached to the email and then dropped.
 */
export const uploadIntakeFiles = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES, files: totalFiles },
  fileFilter: (_req, file, cb) => {
    const extensionOk = ALLOWED_EXTENSIONS.includes(path.extname(file.originalname).toLowerCase());
    const mimeOk = (INTAKE_FILE_MIME_TYPES as readonly string[]).includes(file.mimetype);
    if (!extensionOk || !mimeOk) {
      return cb(createUnprocessableEntityError(`${file.originalname}: only PNG, JPEG, JPG or PDF files are accepted`));
    }
    cb(null, true);
  },
}).fields(
  (Object.keys(INTAKE_FILE_FIELDS) as IntakeFileField[]).map((name) => ({
    name,
    maxCount: INTAKE_FILE_FIELDS[name].maxCount,
  })),
);
