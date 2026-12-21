import { ReasonPhrases } from "http-status-codes";
import {
  createBadRequestError,
  createMethodNotAllowedError,
  createNotFoundError,
  createPayloadTooLargeError,
  createUnprocessableEntityError,
  CustomError,
} from "@/errors";

export const throwBadRequestError = (message: string, code?: string) => {
  throw createBadRequestError(message, code);
};

export const throwMethodNotAllowedError = (message: string, code?: string) => {
  throw createMethodNotAllowedError(message, code);
};

export const throwNotFoundError = (message: string, code?: string) => {
  throw createNotFoundError(message, code);
};

export const throwPayloadTooLargeError = (message: string, code?: string) => {
  throw createPayloadTooLargeError(message, code);
};

export const throwUnprocessableEntityError = (message: string, code?: string) => {
  throw createUnprocessableEntityError(message, code);
};

export const throwServerError = (message?: string) => {
  throw new CustomError(message || ReasonPhrases.INTERNAL_SERVER_ERROR);
};
