import { Request, Response } from "express";
import { createNotFoundError } from "@/errors";

export const routeNotFound = (req: Request, _res: Response) => {
  throw createNotFoundError(`${req.path} does not exist`);
};
