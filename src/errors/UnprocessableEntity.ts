import { StatusCodes } from "http-status-codes";
import { CustomErrorInterface } from "./interfaces/Error";
import CustomError from "./CustomError";

export default class UnprocessableEntityError extends CustomError implements CustomErrorInterface {
  statusCode: number;

  constructor(message: string, code?: string) {
    super(message, code);
    this.statusCode = StatusCodes.UNPROCESSABLE_ENTITY;
  }
}

export const createUnprocessableEntityError = (message: string, code?: string) => new UnprocessableEntityError(message, code);
