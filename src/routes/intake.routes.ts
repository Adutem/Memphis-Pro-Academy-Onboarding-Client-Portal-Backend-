import { IntakeController } from "@/controllers";
import { SubmitIntakeDto } from "@/decorators";
import { TTL } from "@/enums";
import { createRouter } from "@/helpers";
import { rateLimiter, uploadIntakeFiles, validateDTO, validateIntakeFiles } from "@/middlewares";

export const intakeRouter = createRouter();
const intakeController = IntakeController.getInstance();

// Each submission sends an email with attachments, so keep it tight per IP
const submitLimiter = rateLimiter({ limit: 10, ttl: TTL.IN_15_MINUTES * 1000 });

/**
 * POST /intake/submit  (multipart/form-data)
 * Text fields: see SubmitIntakeDto. Files: idDocuments, proofOfAddress, ssnPictures.
 */
intakeRouter.post(
  "/submit",
  submitLimiter,
  uploadIntakeFiles,
  validateDTO(SubmitIntakeDto),
  validateIntakeFiles,
  intakeController.submit,
);
