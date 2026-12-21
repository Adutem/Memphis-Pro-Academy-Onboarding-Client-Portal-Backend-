import { StatusCodes } from "http-status-codes";
import { CustomErrorInterface } from "./interfaces/Error";
import CustomError from "./CustomError";

export default class PayloadTooLargeError extends CustomError implements CustomErrorInterface {
  statusCode: number;

  constructor(message: string, code?: string) {
    super(message, code);
    this.statusCode = StatusCodes.REQUEST_TOO_LONG;
  }
}

export const createPayloadTooLargeError = (message: string, code?: string) => new PayloadTooLargeError(message, code);
