/** Services a client can ask about. Must match the frontend options. */
export const INTAKE_INTERESTS = ["House", "Funding", "Credit Rebuilt", "Car"] as const;

export const INTAKE_FILE_MIME_TYPES = ["image/png", "image/jpeg", "application/pdf"] as const;

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB per file
export const MAX_TOTAL_UPLOAD_BYTES = 20 * 1024 * 1024; // stays under Gmail's 25 MB message limit

/** Multipart field name -> label + how many files are allowed. */
export const INTAKE_FILE_FIELDS = {
  idDocuments: { label: "ID", maxCount: 5 },
  proofOfAddress: { label: "Proof of Address", maxCount: 3 },
  ssnPictures: { label: "Picture of SSN", maxCount: 4 },
} as const;

export type IntakeFileField = keyof typeof INTAKE_FILE_FIELDS;
