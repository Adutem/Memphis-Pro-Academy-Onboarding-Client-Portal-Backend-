import { StatusCodes } from "http-status-codes";
import { CustomErrorInterface } from "./interfaces/Error";
import CustomError from "./CustomError";

export default class BadRequestError extends CustomError implements CustomErrorInterface {
  statusCode: number;

  constructor(message: string, code?: string) {
    super(message, code);
    this.statusCode = StatusCodes.BAD_REQUEST;
  }
}

export const createBadRequestError = (message: string, code?: string) => new BadRequestError(message, code);
