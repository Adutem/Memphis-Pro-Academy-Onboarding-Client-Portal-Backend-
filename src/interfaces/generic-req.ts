import { Request } from "express";

/** Express request whose body has been validated and transformed into `T` by `validateDTO`. */
export type GenericReq<T = unknown> = Request<Record<string, string>, any, T>;
