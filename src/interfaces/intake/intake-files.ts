import { IntakeFileField } from "@/constants";

/** `req.files` after multer's `.fields([...])` */
export type IntakeFiles = Record<IntakeFileField, Express.Multer.File[]>;
