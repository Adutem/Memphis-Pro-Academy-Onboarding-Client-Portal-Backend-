export class CustomError extends Error {
  // Machine-readable code, returned as `code` in the error envelope
  code?: string;

  constructor(message: string, code?: string) {
    super(message);
    this.code = code;
  }
}

export default CustomError;
