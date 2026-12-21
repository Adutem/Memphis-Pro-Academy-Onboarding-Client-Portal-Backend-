import { ClassConstructor, plainToInstance } from "class-transformer";
import { validate, ValidationError } from "class-validator";
import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";

const _flattenErrors = (errors: ValidationError[], parent = ""): Record<string, string> =>
  errors.reduce<Record<string, string>>((acc, error) => {
    const field = parent ? `${parent}.${error.property}` : error.property;
    const [firstMessage] = Object.values(error.constraints ?? {});
    if (firstMessage) acc[field] = firstMessage;
    if (error.children?.length) Object.assign(acc, _flattenErrors(error.children, field));
    return acc;
  }, {});

/**
 * Validates and whitelists `req.body` against a class-validator DTO.
 * On failure responds 400 with `{ errors: { field: "first message" } }`.
 */
export const validateDTO =
  <T extends object>(dto: ClassConstructor<T>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const instance = plainToInstance(dto, req.body ?? {});
    const errors = await validate(instance, { whitelist: true });

    if (errors.length) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        status: StatusCodes.BAD_REQUEST,
        message: "Please correct the highlighted fields",
        errors: _flattenErrors(errors),
      });
    }

    req.body = instance;
    next();
  };

